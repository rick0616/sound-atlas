"""Build the Japanese dictionary files the word drawer, lookup page and lyrics load on demand.

Inputs:
  * JMdict and KANJIDIC2 as packaged in the PyPI package `jamdict-data` (jamdict.db.xz,
    unpacked to jamdict.db), © the Electronic Dictionary Research and Development Group,
    used under CC BY-SA 4.0 (https://www.edrdg.org/edrdg/licence.html).
  * UniDic 2.1.2 from `unidic-lite` for word origin (語種: 和/漢/外/混), as in
    scripts/build_ja_accent.py.
  * public/data/ko-hanja-chars.txt, to pick the traditional form Korean uses (学 → 學).
  * public/data/ja-accent.tsv, whose words are kept even when JMdict does not mark them common.

Usage:

    pip download --no-deps --no-binary :all: jamdict-data unidic-lite   # then unpack both
    xz -dk jamdict_data/jamdict.db.xz
    python3 -I scripts/build_ja_dict.py <jamdict.db> <unidic dicdir> public/data

Outputs (UTF-8, one row per line, tab-separated):

  ja-dict.tsv   written forms (| between, most common first; empty for kana-only words)
                readings (|)  part of speech (Chinese)  English glosses (senses split by ；)
                origin (和 漢 外 混, or empty)  loan source (lang:word, + ":wasei")
                flags (, between: c = common in JMdict, uk = usually written in kana)
      学校	がっこう	名詞	school	漢		c
      珈琲	コーヒー	名詞	coffee	外	eng:coffee	c,uk
  ja-kanji.tsv  kanji  on readings (hiragana, |)  kun readings (|)  English meanings (, )
                Korean readings (|)  traditional form used in Korean, if different
      学	がく	まな.ぶ	study, learning, science	학	學
"""
import re
import sqlite3
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_ja_accent import F, kata_to_hira, tokens  # noqa: E402

COMMON = {'news1', 'ichi1', 'spec1', 'spec2', 'gai1'}
#: Spelling and reading notes that mark a form learners should not be shown first.
BAD_FORM = {'word containing out-dated kanji', 'word containing irregular kanji usage', 'irregular okurigana usage',
            'out-dated or obsolete kana usage', 'word containing irregular kana usage'}
MAX_FORMS = 3
MAX_SENSES = 3
MAX_GLOSSES = 3

POS = [  # first match wins: a JMdict part of speech of the first sense that starts with the key
    ('Ichidan verb', '動詞'), ('Godan verb', '動詞'), ('Kuru verb', '動詞'), ('suru verb', '動詞'),
    ('irregular nu verb', '動詞'), ('adjective (keiyoushi)', 'い形容詞'), ('adjectival nouns', 'な形容詞'),
    ('pronoun', '代名詞'), ('conjunction', '接續詞'), ('interjection', '感嘆詞'),
    ('particle', '助詞'), ('auxiliary', '助動詞'), ('pre-noun adjectival', '連體詞'),
    ('noun or verb acting prenominally', '連體詞'), ('counter', '量詞'), ('numeric', '數詞'),
    ('noun, used as a prefix', '接頭詞'), ('noun, used as a suffix', '接尾詞'), ('prefix', '接頭詞'),
    ('suffix', '接尾詞'), ('expressions', '慣用語'), ('noun', '名詞'), ('adverb', '副詞'),
]
GOSHU = {'和': '和', '漢': '漢', '外': '外', '混': '混'}
HAN = re.compile(r'[々\u3400-\u9fff\uf900-\ufaff]')
KATA = re.compile(r'^[ァ-ヺー・]+$')


def goshu_map(dicdir: Path) -> dict[tuple[str, str], str]:
    """(written form, reading in hiragana) → most common UniDic 語種 of that dictionary form."""
    votes: dict[tuple[str, str], Counter] = defaultdict(Counter)
    for _lc, _rc, _w, f in tokens(dicdir / 'sys.dic'):
        if len(f) < len(F) or f[F['goshu']] not in GOSHU:
            continue
        g = GOSHU[f[F['goshu']]]
        votes[(f[F['orthBase']], kata_to_hira(f[F['kanaBase']]))][g] += 1
        votes[(f[F['lemma']].split('-')[0], kata_to_hira(f[F['lForm']]))][g] += 1
    return {k: c.most_common(1)[0][0] for k, c in votes.items()}


def accent_words(path: Path) -> set[str]:
    out = set()
    for line in path.read_text(encoding='utf-8').splitlines():
        reading, written, *_ = line.split('\t')
        out.update(written.split('|'))
        out.add(reading)
    return out


def pos_label(pos: list[str]) -> str:
    for key, label in POS:
        if any(p.startswith(key) for p in pos):
            return label
    return ''


def clean_gloss(s: str) -> str:
    return re.sub(r'\s+', ' ', s).replace('；', ';').strip()


def build_dict(db: sqlite3.Connection, goshu: dict, keep: set[str]) -> list[str]:
    q = lambda sql, *a: db.execute(sql, a).fetchall()  # noqa: E731
    kanji = defaultdict(list)  # idseq → [(text, common, bad)]
    for kid, idseq, text in q('select ID, idseq, text from Kanji order by ID'):
        kanji[idseq].append([text, False, False, kid])
    kana = defaultdict(list)
    for kid, idseq, text in q('select ID, idseq, text from Kana order by ID'):
        kana[idseq].append([text, False, False, kid])
    by_kid = {f[3]: f for forms in kanji.values() for f in forms}
    by_nid = {f[3]: f for forms in kana.values() for f in forms}
    for kid, pri in q('select kid, text from KJP'):
        if pri in COMMON:
            by_kid[kid][1] = True
    for kid, info in q('select kid, text from KJI'):
        if info in BAD_FORM:
            by_kid[kid][2] = True
    for kid, pri in q('select kid, text from KNP'):
        if pri in COMMON:
            by_nid[kid][1] = True
    for kid, info in q('select kid, text from KNI'):
        if info in BAD_FORM:
            by_nid[kid][2] = True

    senses = defaultdict(list)  # idseq → [sid]
    for sid, idseq in q('select ID, idseq from Sense order by ID'):
        senses[idseq].append(sid)
    glosses = defaultdict(list)
    for sid, text in q("select sid, text from SenseGloss where lang = 'eng'"):
        glosses[sid].append(clean_gloss(text))
    pos = defaultdict(list)
    for sid, text in q('select sid, text from pos'):
        pos[sid].append(text)
    misc = defaultdict(set)
    for sid, text in q('select sid, text from misc'):
        misc[sid].add(text)
    source = {}
    for sid, text, lang, _lstype, wasei in q('select sid, text, lang, lstype, wasei from SenseSource'):
        source.setdefault(sid, (text or '', lang or 'eng', wasei == 'y'))

    rows = []
    for idseq in sorted(set(kanji) | set(kana)):
        ks, ns = kanji.get(idseq, []), kana.get(idseq, [])
        common = any(f[1] for f in ks + ns)
        # Not common in JMdict, but in UniDic's common words (ja-accent.tsv): keep it when its
        # main spelling is there (a kana-only word by its kana), with its first sense only.
        if not common and not ((ks and ks[0][0] in keep) or (not ks and ns[0][0] in keep)):
            continue
        sids = senses.get(idseq, [])
        if not sids or not glosses.get(sids[0]):
            continue
        rank = lambda f: (f[2], not f[1])  # noqa: E731  good forms first, then common ones
        writings = [f[0] for f in sorted(ks, key=rank) if not f[2]][:MAX_FORMS]
        readings = [f[0] for f in sorted(ns, key=rank) if not f[2]][:MAX_FORMS]
        if not readings:
            continue
        # Senses: first ones, with the part of speech carried forward as JMdict does.
        last_pos: list[str] = []
        sense_texts = []
        for sid in sids[:MAX_SENSES if common else 1]:
            if not glosses.get(sid):
                continue
            last_pos = pos.get(sid) or last_pos
            sense_texts.append(', '.join(glosses[sid][:MAX_GLOSSES]))
        first = sids[0]
        label = pos_label(pos.get(first, []))
        uk = 'word usually written using kana alone' in misc.get(first, set())
        src = source.get(first)
        loan = ''
        if src:
            text, lang, wasei = src
            loan = f'{lang}:{text}' + (':wasei' if wasei else '')
        g = ''
        for w in (writings or readings):
            for r in readings:
                g = goshu.get((w, kata_to_hira(r)), '')
                if g:
                    break
            if g:
                break
        if not g and (src or (not writings and KATA.match(readings[0]))):
            g = '外'
        rows.append('\t'.join([
            '|'.join(writings), '|'.join(readings), label, '；'.join(sense_texts), g, loan,
            ','.join(f for f, on in (('c', common), ('uk', uk)) if on),
        ]).rstrip('\t'))
    return rows


# Japanese forms whose Korean form KANJIDIC does not link (Japanese → Korean). The first
# line comes from OpenCC's JPVariants.txt, the rest are the older forms Korean keeps.
EXTRA_VARIANTS = dict(pair for pair in '''
悦悅 閲閱 戸戶 呉吳 歳歲 税稅 説說 脱脫 内內 舗鋪
鋭銳 画畫 既旣 戯戲 強强 教敎 郷鄕 娯娛 嬢孃 清淸 青靑 挿揷 滝瀧 剥剝 姫姬 隣鄰 壱壹
'''.split())

# 國字: made in Japan, so no Korean reading, whatever KANJIDIC lists (込 입, 働 동).
KOKUJI = set('込働峠栃凪匂畑畠辻鰯榊笹凧塀籾匁椛樫枠枡躾俣麿鴫鱈鋲粁糎粍噺雫裃裄襷凩颪嬶毟錻鑓')


def build_kanji(db: sqlite3.Connection, used: set[str], korean_chars: dict[str, set[str]]) -> list[str]:
    q = lambda sql, *a: db.execute(sql, a).fetchall()  # noqa: E731
    chars = {cid: (lit, grade) for cid, lit, grade in q('select ID, literal, grade from character')}
    jis = {}
    for cid, t, v in q("select cid, cp_type, value from codepoint where cp_type like 'jis%'"):
        jis[(t, tuple(int(x) for x in v.split('-')))] = chars[cid][0]
    readings = defaultdict(lambda: defaultdict(list))
    meanings = defaultdict(list)
    for cid, r_type, value in q('select g.cid, r.r_type, r.value from rm_group g join reading r on r.gid = g.ID'):
        readings[chars[cid][0]][r_type].append(value)
    for cid, value in q("select g.cid, m.value from rm_group g join meaning m on m.gid = g.ID where m.m_lang = ''"):
        meanings[chars[cid][0]].append(value)
    # KANJIDIC often lists a variant on one side only (敎 → 教 but not 教 → 敎): use both ways.
    variants = defaultdict(list)
    for cid, t, v in q('select cid, var_type, value from variant'):
        ch = jis.get((t, tuple(int(x) for x in v.split('-')))) if t.startswith('jis') else chr(int(v, 16)) if t == 'ucs' else None
        if ch:
            variants[chars[cid][0]].append(ch)
            variants[ch].append(chars[cid][0])

    for ja, ko in EXTRA_VARIANTS.items():
        variants[ja].insert(0, ko)

    rows = []
    for lit, grade in sorted(chars.values()):
        if lit not in used and not grade:
            continue
        r = readings[lit]
        ko = list(dict.fromkeys(r.get('korean_h', [])))
        # The form Korean writes: the character itself if Korean uses it, else a variant
        # Korean uses, one with the same reading first (学 → 學, 国 → 國, 気 → 氣, 楽 → 樂).
        trad = ''
        if lit not in korean_chars:
            vs = [v for v in variants.get(lit, []) if v in korean_chars]
            vs.sort(key=lambda v: not (korean_chars[v] & set(ko)))
            trad = vs[0] if vs else ''
            if trad:
                ko = list(dict.fromkeys(ko + sorted(korean_chars[trad])))
        if lit in KOKUJI:
            ko = []
        rows.append('\t'.join([
            lit,
            '|'.join(dict.fromkeys(kata_to_hira(x) for x in r.get('ja_on', []))),
            '|'.join(dict.fromkeys(r.get('ja_kun', []))),
            ', '.join(meanings[lit][:4]),
            '|'.join(ko),
            trad,
        ]).rstrip('\t'))
    return rows


def main(db_path: Path, dicdir: Path, outdir: Path) -> None:
    db = sqlite3.connect(db_path)
    keep = accent_words(outdir / 'ja-accent.tsv')
    rows = build_dict(db, goshu_map(dicdir), keep)
    (outdir / 'ja-dict.tsv').write_text(''.join(r + '\n' for r in rows), encoding='utf-8')
    used = {c for r in rows for c in r.split('\t')[0] if HAN.match(c)}
    korean_chars: dict[str, set[str]] = defaultdict(set)
    for line in (outdir / 'ko-hanja-chars.txt').read_text(encoding='utf-8').splitlines():
        c, reading, *_ = line.split('\t')
        korean_chars[c].add(reading)
    krows = build_kanji(db, used, korean_chars)
    (outdir / 'ja-kanji.tsv').write_text(''.join(r + '\n' for r in krows), encoding='utf-8')
    for name, n in (('ja-dict.tsv', len(rows)), ('ja-kanji.tsv', len(krows))):
        print(f'{n} rows, {(outdir / name).stat().st_size / 1024:.0f} KiB → {outdir / name}')


if __name__ == '__main__':
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]))
