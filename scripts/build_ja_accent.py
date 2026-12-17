"""Build the Tokyo pitch-accent table the Japanese lookup page loads on demand.

Input: UniDic 2.1.2 as shipped in the PyPI package `unidic-lite`
(© The UniDic Consortium; used under the BSD 3-clause option of its
GPL/LGPL/BSD triple license, see public/data/ja-accent.LICENSE.txt). Usage:

    pip install unidic-lite
    python3 scripts/build_ja_accent.py            # finds unidic_lite's dicdir itself
    python3 -I scripts/build_ja_accent.py <dicdir> public/data

The script reads MeCab's compiled dictionary (sys.dic) directly, no MeCab
needed. Layout (all integers little-endian):

    header   10 × uint32: magic, version, type, lexsize, lsize, rsize,
             dsize, tsize, fsize, dummy; then a 32-byte charset name
    dsize    bytes of double-array (surface → token index; not needed here)
    tsize    bytes of tokens, 16 bytes each: lcAttr u16, rcAttr u16,
             posid u16, wcost i16, feature offset u32, compound u32
    fsize    bytes of features: NUL-terminated CSV lines (fields in dicrc)

Every token is one surface form (食べ, 食べる, たべる…) with its features.
We keep dictionary forms of content words (and well-known place names) that
have a numeric accent type (aType) and a reading the site's engine splits into
the same number of morae, and merge the spelling variants of one lemma.

UniDic has no word frequencies. wcost is the closest thing, but part of it
depends on the word's context class, so words are ranked by wcost minus the
class's most common cost (see build()); the MAX_WORDS best are kept, plus all
words of one or two morae, whose costs are high whatever their frequency.
UniDic uses short units: compounds such as 図書館 (図書＋館) are not entries.

Output: ja-accent.tsv, one word per line, sorted by reading then estimated
frequency (place names last):

    reading (hiragana, spelled out: とうきょう) \t spellings (most common first, | between) \t accent(s) \t 詞性
    はし	箸	1	名詞
    おいしい	おいしい|美味しい	0,3	形容詞

The accent number is the mora after which the pitch falls (0 = no fall).
"""
import csv
import re
import struct
import sys
from collections import Counter, defaultdict
from pathlib import Path

MAX_WORDS = 36_000
#: Words this short (in morae) are always kept, see build().
SHORT_MORAE = 2
#: Place names are kept by raw wcost (the score used for other words is unreliable for them):
#: Japanese ones when their 漢字 spelling costs less than PLACE_MAX_COST (東京 2816, 沖縄 8145),
#: foreign ones when their katakana spelling costs less than PLACE_MAX_KANA (アメリカ 2850,
#: ドイツ 3688, ロンドン 3781).
PLACE_MAX_COST = 8_500
PLACE_MAX_KANA = 4_000
#: Words UniDic files under a 漢字 lemma but that are normally written in kana.
KANA_FIRST = {'為る', '有る', '居る', '成る', '出来る', '無い', '致す', '下さる', '頂く', '貰う', '仕舞う', '御座る', '此の', '其の', '彼の', '何故', '如何'}
#: An extra 漢字 spelling is listed when its score is at most this much worse than the best one.
ALT_MARGIN = 1_500
#: A kana spelling goes first when its score beats the lemma's own spelling by this much.
KANA_MARGIN = 1_000
#: Spellings kept per word (written column, separated by |, most common first).
MAX_SPELLINGS = 3

# UniDic feature fields (dicrc).
F = {name: k for k, name in enumerate(
    'pos1 pos2 pos3 pos4 cType cForm lForm lemma orth pron orthBase pronBase goshu iType iForm '
    'fType fForm kana kanaBase form formBase iConType fConType aType aConType aModType'.split())}

POS_LABEL = {
    '名詞': '名詞',
    '代名詞': '代名詞',
    '動詞': '動詞',
    '形容詞': '形容詞',
    '形状詞': 'な形容詞',
    '副詞': '副詞',
    '感動詞': '感嘆詞',
    '連体詞': '連體詞',
}


def kata_to_hira(s: str) -> str:
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)


def is_reading(s: str) -> bool:
    return bool(s) and all('ぁ' <= c <= 'ゖ' or c == 'ー' for c in s)


# Mora splitting as src/languages/ja/pronounce.ts does it: small ゃゅょ join a kana of the
# い row (and デュ テュ フュ ヴュ), small vowels join the kana of ファ ティ ウィ シェ….
PALATAL = set('きぎしじちぢにひびぴみり')
EXT_PALATAL = set('てでふゔ')
EXT_ONSET = set('ふてでとどうゔしじちついくぐ')
PLAIN = set('あいうえおかきくけこがぎぐげごさしすせそざじずぜぞたちつてとだぢづでどなにぬねの'
            'はひふへほばびぶべぼぱぴぷぺぽまみむめもやゆよらりるれろわをんっーゔ')


def morae(s: str) -> list[str] | None:
    """Morae of a reading, or None if the engine would not read it the way UniDic counts it
    (ゐ, or a small vowel that does not join: めぇ, おっかぁ)."""
    out: list[str] = []
    for c in s:
        prev = out[-1] if out else ''
        if c in 'ゃゅょ' and (prev in PALATAL or (c == 'ゅ' and prev in EXT_PALATAL)):
            out[-1] += c
        elif c in 'ぁぃぅぇぉ' and prev in EXT_ONSET:
            out[-1] += c
        elif c in PLAIN:
            out.append(c)
        else:
            return None
    return out


def tokens(dic: Path):
    """Yield (left context id, right context id, wcost, features) for every token in sys.dic."""
    data = dic.read_bytes()
    magic, version, _type, lexsize, _l, _r, dsize, tsize, fsize, _d = struct.unpack_from('<10I', data, 0)
    charset = data[40:72].split(b'\0')[0].decode()
    if charset.lower() not in ('utf8', 'utf-8') or tsize != lexsize * 16 or 72 + dsize + tsize + fsize != len(data):
        raise SystemExit(f'unexpected sys.dic layout (version {version}, charset {charset})')
    toff = 72 + dsize
    foff = toff + tsize
    for k in range(lexsize):
        lc, rc, _pos, wcost, fo, _comp = struct.unpack_from('<HHHhII', data, toff + 16 * k)
        end = data.index(b'\0', foff + fo)
        line = data[foff + fo:end].decode('utf-8')
        yield lc, rc, wcost, next(csv.reader([line]))


def lexicalized_ids(dicdir: Path) -> set[int]:
    """Left context ids that belong to one word (いる, する, 来る…): MeCab only does that for very common words."""
    out = set()
    path = dicdir / 'left-id.def'
    if path.exists():
        for line in path.read_text(encoding='utf-8').splitlines():
            ident, _, feat = line.partition(' ')
            f = feat.split(',')
            if len(f) > 7 and (f[6] != '*' or f[7] != '*') and f[0] != 'BOS/EOS':
                out.add(int(ident))
    return out


def label(f: list[str]) -> str | None:
    pos1, pos2, pos3 = f[F['pos1']], f[F['pos2']], f[F['pos3']]
    if pos1 not in POS_LABEL:
        return None
    if pos1 == '名詞':
        if pos2 in ('数詞', '助動詞語幹'):
            return None
        if pos2 == '固有名詞':
            # Person and company names are left out: their accents are not what learners look up.
            return '地名' if pos3 == '地名' else None
    return POS_LABEL[pos1]


#: Characters a written form may contain: kana, 漢字, 々 ヶ ー.
WRITTEN = re.compile(r'^[ぁ-ゖァ-ヺー々〆ヶ\u3400-\u9fff\uf900-\ufaff]+$')
KATAKANA = re.compile(r'[ァ-ヺ]')
HAN = re.compile(r'[々\u3400-\u9fff\uf900-\ufaff]')


def build(dicdir: Path) -> list[tuple[str, str, str, str, int]]:
    """Rows (reading, written forms, accent, 詞性, score), most common first within a reading."""
    lex = lexicalized_ids(dicdir)
    toks = list(tokens(dicdir / 'sys.dic'))

    # How common a word is. wcost alone is not comparable across words: it includes a part
    # that depends on the context class (nouns cost less than verbs, and unseen words get the
    # class's default cost). So score = wcost − the class's most common cost (≈ its default);
    # the lower, the more often the word was seen. Lexicalized words are the most common of all.
    by_class: dict[tuple[int, int], Counter] = defaultdict(Counter)
    for lc, rc, wcost, _f in toks:
        by_class[(lc, rc)][wcost] += 1
    default = {c: (cnt.most_common(1)[0][0] if sum(cnt.values()) >= 30 else max(cnt)) for c, cnt in by_class.items()}

    # Per lemma: its best score over every form and spelling, and its dictionary-form spellings.
    score: dict[tuple[str, str, str], int] = {}
    spellings: dict[tuple[str, str, str], dict[tuple[str, str, str], int]] = defaultdict(dict)
    for lc, rc, wcost, f in toks:
        if len(f) < len(F):
            continue
        lab = label(f)
        if not lab:
            continue
        lemma = (f[F['lemma']], f[F['lForm']], lab)
        s = -20_000 if lc in lex else wcost - default[(lc, rc)]
        if s < score.get(lemma, 1 << 30):
            score[lemma] = s
        orth, orth_base = f[F['orth']], f[F['orthBase']]
        c_form = f[F['cForm']]
        # Dictionary forms only: uninflected words, or the plain 終止形 of verbs/adjectives.
        # A kana spelling must be read the way the lemma is read (not ありがと for ありがとう);
        # a 漢字 one may have its own reading (日本 is filed under ニッポン but also read ニホン).
        if orth != orth_base or c_form not in ('*', '終止形-一般'):
            continue
        if f[F['kanaBase']] != f[F['lForm']] and not HAN.search(orth_base):
            continue
        parts = f[F['aType']].split(',')
        if not all(p.isdigit() for p in parts):
            continue
        reading = kata_to_hira(f[F['kanaBase']])
        if not is_reading(reading) or not WRITTEN.match(orth_base):
            continue
        # Katakana spellings of native words (ナガい, オイシイ) and of place names that have
        # a 漢字 spelling (トウキョウ) are not what a learner should see.
        goshu = f[F['goshu']]
        loan = goshu in ('外', '固') or KATAKANA.search(f[F['lemma']].split('-')[0])
        if KATAKANA.search(orth_base) and not loan:
            continue
        ms = morae(reading)
        if ms is None:
            continue
        n = len(ms)
        accent = ','.join(p for p in dict.fromkeys(parts) if int(p) <= n)
        if not accent:
            continue
        key = (reading, accent, orth_base)
        s2 = -20_000 if lc in lex else wcost - default[(lc, rc)]
        if key not in spellings[lemma] or s2 < spellings[lemma][key][0]:
            spellings[lemma][key] = (s2, wcost)

    rows = []
    for lemma, forms in spellings.items():
        s = score[lemma]
        canon = lemma[0].split('-')[0]
        by_reading: dict[tuple[str, str], list[tuple[int, int, str]]] = defaultdict(list)
        for (reading, accent, written), (s2, raw) in forms.items():
            by_reading[(reading, accent)].append((s2, raw, written))
        for (reading, accent), ws in by_reading.items():
            ws.sort()
            if lemma[2] == '地名':
                # Japanese names in 漢字 (東京, not トウキョウ); foreign ones, filed under their
                # Latin name (フランス-France), in katakana unless that spelling is missing.
                foreign = '-' in lemma[0]
                pick = [w for w in ws if bool(HAN.search(w[2])) != foreign] or ws
                if foreign or not any(HAN.search(w[2]) for w in pick):
                    keep = any(raw < PLACE_MAX_KANA for _, raw, w in pick if not HAN.search(w))
                else:
                    keep = any(raw < PLACE_MAX_COST for _, raw, _ in pick)
                if not keep:
                    continue
                ws = pick
            best = ws[0][0]
            # The lemma's own spelling (UniDic files 上げる・挙げる・揚げる under 上げる, and 絵
            # under 絵 even though 画 scores better), unless a kana spelling is clearly more
            # common (ありがとう for 有り難う, おいしい for 美味しい) or the word is normally
            # written in kana (する for 為る).
            own = next((w2 for w2, _, w in ws if w == canon), None)
            kana = next(((w2, w) for w2, _, w in ws if not HAN.search(w)), None)
            if own is None:
                first = ws[0][2]
            elif kana and (canon in KANA_FIRST or kana[0] <= own - KANA_MARGIN):
                first = kana[1]
            else:
                first = canon
            # Other 漢字 spellings that are reasonably common (綺麗 next to 奇麗), for lookup by 漢字.
            alts = [w for w2, _, w in ws if w != first and HAN.search(w) and (w == canon or w2 <= best + ALT_MARGIN)]
            alts.sort(key=lambda w: w != canon)
            rows.append((reading, '|'.join([first, *alts][:MAX_SPELLINGS]), accent, lemma[2], s))

    # Keep the MAX_WORDS most common words, plus every short one; one row per (written form,
    # reading, accent). Place names that passed their own filter above are all kept.
    rows.sort(key=lambda r: (r[3] != '地名', r[4]))
    seen = set()
    kept = []
    for r in rows:
        k = (r[1].split('|')[0], r[0], r[2])
        if k in seen:
            continue
        seen.add(k)
        # Short words get high costs whatever their frequency (MeCab must not split text
        # into 手 and 目 everywhere), so their score says little: keep them all.
        if len(kept) < MAX_WORDS or (len(morae(r[0]) or []) <= SHORT_MORAE and r[3] != '地名'):
            kept.append(r)
    # Within a reading: everyday words first, place names last, then by how common.
    kept.sort(key=lambda r: (r[0], r[3] == '地名', r[4], r[1]))
    return kept


def main(dicdir: Path, outdir: Path) -> None:
    rows = build(dicdir)
    outdir.mkdir(parents=True, exist_ok=True)
    tsv = outdir / 'ja-accent.tsv'
    tsv.write_text(''.join(f'{r}\t{w}\t{a}\t{l}\n' for r, w, a, l, _ in rows), encoding='utf-8')
    lic = (dicdir / 'BSD').read_text(encoding='utf-8')
    (outdir / 'ja-accent.LICENSE.txt').write_text(
        'ja-accent.tsv is derived from UniDic 2.1.2 (unidic-lite 1.0.8,\n'
        'https://pypi.org/project/unidic-lite/), used under the BSD license below\n'
        '(UniDic is triple-licensed GPL / LGPL / BSD). It lists the reading, written\n'
        'form, accent type (aType) and part of speech of common words; rebuild with\n'
        'scripts/build_ja_accent.py.\n\n' + lic,
        encoding='utf-8',
    )
    print(f'{len(rows)} words, {tsv.stat().st_size / 1024:.0f} KiB → {tsv}')


if __name__ == '__main__':
    if len(sys.argv) == 3:
        main(Path(sys.argv[1]), Path(sys.argv[2]))
    elif len(sys.argv) == 1:
        import unidic_lite  # type: ignore

        main(Path(unidic_lite.DICDIR), Path(__file__).resolve().parent.parent / 'public' / 'data')
    else:
        raise SystemExit(__doc__)
