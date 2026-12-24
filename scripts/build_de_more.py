"""Chinese meanings, near-synonyms and frequency for the German dictionary (public/data/de-dict.tsv).

Inputs, all Wiktionary text extracted by Wiktextract and published at https://kaikki.org/ (CC BY-SA 4.0 and GFDL):
  * German Wiktionary   https://kaikki.org/dictionary/downloads/de/de-extract.jsonl.gz  (synonyms; examples for build_de_examples.py)
  * Chinese Wiktionary  https://kaikki.org/dictionary/downloads/zh/zh-extract.jsonl.gz  (Chinese meanings)
  * English Wiktionary  https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl  (its translation
    tables put German and Chinese words side by side, one table per meaning)
  * de-freq.tsv, made by build_de_freq.py.
  * public/data/de-dict.tsv, and the site's own word lists for the words in de-site.tsv.
  * OpenCC (pip install opencc-python-reimplemented) turns simplified characters into those of Taiwan.

Usage (each `cut` keeps the fields needed, so that nothing large has to stay on disk):

    curl -s https://kaikki.org/dictionary/downloads/de/de-extract.jsonl.gz | gunzip | python3 scripts/build_de_more.py cut de > de.jsonl
    curl -s https://kaikki.org/dictionary/downloads/zh/zh-extract.jsonl.gz | gunzip | python3 scripts/build_de_more.py cut zh > zh.jsonl
    curl -s https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl | python3 scripts/build_de_more.py cut en > en.jsonl
    python3 scripts/build_de_more.py build de.jsonl zh.jsonl en.jsonl de-freq.tsv public/data

Outputs (UTF-8, tab-separated):

  de-more.tsv  lemma  part of speech (Chinese)  Chinese meaning  near-synonyms (| between)  reports  rank in subtitles
               one row per row of de-dict.tsv that has any of them; the numbers are those of build_de_freq.py
  de-site.tsv  the same without meaning for the words of the site's own lists, small enough to fetch with every
               lookup; each synonym with its article and Chinese meaning: die Frist=期限. Words that are not in
               de-dict.tsv have no part of speech.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POS = {'noun': '名詞', 'verb': '動詞', 'adj': '形容詞', 'adv': '副詞', 'prep': '介系詞', 'conj': '連接詞', 'pron': '代名詞',
       'det': '限定詞', 'num': '數詞', 'name': '專有名詞', 'intj': '感嘆詞', 'particle': '小品詞'}
MAX_SYNONYMS = 6
EXAMPLE = (18, 95)
#: A synonym rarer than this helps nobody at B2.
MAX_RANK = 22000
#: Chinese translations in another variety or a style nobody writes today.
OTHER_CHINESE = {'Cantonese', 'Min-Nan', 'Hokkien', 'Hakka', 'Wu', 'Classical', 'Literary-Chinese', 'dated', 'archaic', 'obsolete', 'literary', 'slang', 'vulgar'}
#: Synonyms marked as belonging to a region, a style or an age.
OTHER_GERMAN = {'colloquial', 'vulgar', 'slang', 'dated', 'archaic', 'obsolete', 'regional', 'outdated', 'derogatory', 'jargon', 'dialectal', 'historical'}


def cut(edition: str) -> None:
    out = sys.stdout
    for line in sys.stdin.buffer:
        if edition == 'en':
            if b'"de"' not in line or (b'"zh"' not in line and b'"cmn"' not in line):
                continue
            e = json.loads(line)
            by: dict = {}
            for t in e.get('translations') or []:
                code = t.get('lang_code') or t.get('code')
                if code in ('de', 'zh', 'cmn') and t.get('word'):
                    by.setdefault(t.get('sense', ''), {'de': [], 'zh': []})['de' if code == 'de' else 'zh'].append([t['word'], t.get('tags', [])])
            by = {s: v for s, v in by.items() if v['de'] and v['zh']}
            if by:
                out.write(json.dumps([e['word'], e.get('pos'), by], ensure_ascii=False) + '\n')
            continue
        if b'"lang_code": "de"' not in line:
            continue
        e = json.loads(line)
        if e.get('lang_code') != 'de':
            continue
        if edition == 'zh':
            senses = [[s.get('glosses'), bool(s.get('form_of') or s.get('alt_of'))] for s in e.get('senses', [])]
            out.write(json.dumps([e['word'], e.get('pos'), senses], ensure_ascii=False) + '\n')
        else:
            keep = {k: e[k] for k in ('word', 'pos', 'synonyms', 'coordinate_terms') if e.get(k)}
            keep['senses'] = [{'examples': s['examples']} for s in e.get('senses', []) if s.get('examples')]
            if len(keep) > 3 or keep['senses']:
                out.write(json.dumps(keep, ensure_ascii=False) + '\n')


def dict_rows(path: Path) -> list[list[str]]:
    return [(l.split('\t') + [''] * 10)[:10] for l in path.read_text(encoding='utf-8').split('\n') if l]


# --- Chinese -------------------------------------------------------------------------------------------------

FORM_OF = re.compile(r'的(第|过去|過去|現在|现在|复数|複數|屬格|变格|變格|比較級|比较级|最高級|最高级|.{0,6}形式|.{0,4}分詞|.{0,4}分词)|[A-Za-zäöüß]{3,}\s*的')
#: A remark on how the word is used, not what it means.
REMARK = re.compile(r'[〈［【\[(（][^〉］】\])）]*[〉］】\])）]')


#: Mainland wording and slips of the conversion → what Taiwan writes. OpenCC's own phrase list is about computers: 連接 → 連線.
WORDING = dict(x.split('=') for x in '''
髮出=發出 髮送=發送 僱=雇 土豆=馬鈴薯 信息=資訊 軟件=軟體 硬件=硬體 網絡=網路 互聯網=網際網路 視頻=影片 錄像=錄影 攝像=攝影 計算機=電腦 打印=列印
出租車=計程車 公共汽車=公車 幼兒園=幼稚園 激光=雷射 短信=簡訊 鼠標=滑鼠 默認=預設 酸奶=優格 方便麵=泡麵 集裝箱=貨櫃 宇航員=太空人 塑料=塑膠 硬盤=硬碟
服務器=伺服器 圓珠筆=原子筆 西紅柿=番茄 菠蘿=鳳梨 獼猴桃=奇異果 導彈=飛彈 新西蘭=紐西蘭 意大利=義大利 澳大利亞=澳洲 沙特=沙烏地 悉尼=雪梨
數據=資料 博客=部落格 郵箱=信箱 屏幕=螢幕 筆記本電腦=筆記型電腦 立交橋=高架橋 自行車=腳踏車 飯館=餐館 奶酪=起司
渠道=管道 質量=品質 裡程=里程 艾滋病=愛滋病 熊貓=貓熊 奧巴馬=歐巴馬 特朗普=川普 迪斯科=迪斯可 的士=計程車 公安=警察 小夥子=小伙子 秘=祕
想象=想像 全球變暖=全球暖化 在線=線上 聯機=連線 捱=挨 創可貼=OK繃 冰激凌=冰淇淋 搜索=搜尋 鏈接=連結 概率=機率 幾率=機率 人行橫道=行人穿越道 剎車=煞車 複印=影印 光盤=光碟 磁盤=磁碟 字符=字元 賬=帳 用戶=使用者 卷心菜=高麗菜
'''.split())


def items(gloss: str) -> list[str]:
    """〈阴〉 pl.Gewissheiten 确实，确信 → 确实, 确信"""
    g = re.sub(r':Template:[^\s\u4e00-\u9fff]*(不可數|可數)?', '', gloss)
    g = REMARK.sub(' ', g)
    g = re.sub(r'\b(pl|Pl|vi|vt|sg|Sg|etw|jmd|jmdn|jm|jn)\.\s*[A-Za-zÄÖÜäöüß]*', ' ', g)
    out = []
    for x in re.split(r'[，、；,;/。：:！!？?]|\s{1,}|或者?(?=.{2})', g):
        x = x.strip(' .…"“”「」')
        if re.fullmatch(r'[\u4e00-\u9fff…]{1,9}', x) and x not in out:
            out.append(x)
    return out


def bare(zh: str) -> str:
    return re.sub(r'[的地]$', '', zh) if len(zh) > 1 else zh


def meanings(rows: list[list[str]], zh_path: Path, en_path: Path) -> dict[tuple[str, str], str]:
    from opencc import OpenCC
    convert = OpenCC('s2tw').convert

    def taiwan(zh: str) -> str:
        zh = convert(zh)
        for a, b in WORDING.items():
            zh = zh.replace(a, b)
        return zh

    own: dict[tuple[str, str], list[list[str]]] = defaultdict(list)
    for line in zh_path.open(encoding='utf-8'):
        word, pos, senses = json.loads(line)
        for glosses, form in senses:
            if form or not glosses or FORM_OF.search(glosses[-1]):
                continue
            found = [taiwan(x) for x in items(glosses[-1])]
            if found:
                own[word, POS.get(pos, pos)].append(found)
    pivot: dict[tuple[str, str], list[tuple[str, list[str]]]] = defaultdict(list)
    for line in en_path.open(encoding='utf-8'):
        en, pos, by = json.loads(line)
        for table in by.values():
            zh = []
            for word, tags in table['zh']:
                # 正當的 /正当的: traditional first.
                w = taiwan(word.split('/')[0].strip())
                if not OTHER_CHINESE & set(tags) and re.fullmatch(r'[\u4e00-\u9fff]{1,9}', w) and w not in zh:
                    zh.append(w)
            for word, tags in table['de']:
                if zh and not {'archaic', 'obsolete'} & set(tags):
                    pivot[re.sub('^sich ', '', word), POS.get(pos, pos)].append((en.lower(), zh))

    out = {}
    for r in rows:
        key = (r[0], r[1])
        if key in out:
            continue
        senses = [x.lower() for x in r[5].split('；')]
        plain = [re.sub(r'\([^)]*\)|\[[^\]]*\]', '', s) for s in senses]
        first = [re.sub(r'^\s*(to|a|an|the)\s+', '', t).strip() for t in re.split('[,;]', plain[0])]

        def fit(en: str) -> int:
            """How well an English word is what the dictionary gives: 3 the first translation … 0 not there."""
            if en in first:
                return 3 if en == first[0] else 2
            return 1 if any(re.search(rf'\b{re.escape(en)}\b', s) for s in plain) else 0

        tables = sorted(((fit(en), -k, zh) for k, (en, zh) in enumerate(pivot.get(key, []))), reverse=True)
        via = [w for f, _, zh in tables if f >= 1 for w in zh[:3]]
        direct = [w for s in own.get(key, [])[:3] for w in s[:3]]
        both = {bare(w) for w in via} & {bare(w) for w in direct}
        score: dict[str, float] = {}
        shown: dict[str, str] = {}
        for k, w in enumerate(direct):
            score[bare(w)] = max(score.get(bare(w), 0), 10 - k)
            shown.setdefault(bare(w), w)
        for k, w in enumerate(via):
            score[bare(w)] = max(score.get(bare(w), 0), (6 if direct else 10) - k)
            shown.setdefault(bare(w), w)
        for w in both:
            score[w] += 10
        # 幫助…逃走 is one use of the word: after the plain ones.
        for w in score:
            score[w] -= 4 * ('…' in w)
        best = sorted(score, key=lambda w: -score[w])
        picked: list[str] = []
        for w in best:
            # 兒科醫師、兒科醫生: once is enough.
            if any(len(set(w) & set(p)) >= max(2, min(len(w), len(p))) for p in picked):
                continue
            picked.append(w)
            if len(picked) == 3 or sum(map(len, picked)) > 11:
                break
        if picked:
            adj = r[1] == '形容詞'
            out[key] = '、'.join(shown[w] + ('的' if adj and len(w) > 1 and not shown[w].endswith(('的', '地')) else '') for w in picked)
    # das Anmelden, what one does when one meldet sich an; die Kinderärztin, a Kinderarzt.
    for r in rows:
        if (r[0], r[1]) in out:
            continue
        m = re.search(r'(?:gerund|nominalization) of (\S+?)[;:,.]?$', r[5].split('；')[0])
        f = re.search(r'female equivalent of (\S+?)[;:,.]?$', r[5].split('；')[0])
        if m and (m[1], '動詞') in out:
            out[r[0], r[1]] = out[m[1], '動詞']
        elif f and (f[1], '名詞') in out:
            out[r[0], r[1]] = f"（女）{out[f[1], '名詞']}"
    return out


# --- Synonyms and examples -----------------------------------------------------------------------------------

def order(index: str) -> int:
    m = re.match(r'\d+', index or '')
    return int(m[0]) if m else 9


def from_german(rows: list[list[str]], path: Path) -> tuple[dict, dict]:
    pos_of: dict[str, set[str]] = defaultdict(set)
    rank: dict[str, int] = {}
    for r in rows:
        pos_of[r[0]].add(r[1])
        rank[r[0]] = int(r[8]) if r[8] else MAX_RANK
    synonyms: dict[tuple[str, str], list[str]] = {}
    examples: dict[tuple[str, str], str] = {}
    for line in path.open(encoding='utf-8'):
        e = json.loads(line)
        word, pos = e['word'], POS.get(e.get('pos', ''), '')
        if pos not in pos_of.get(word, ()):
            continue
        found = []
        for group, field in enumerate(('synonyms', 'coordinate_terms')):
            for x in e.get(field, []):
                w = re.sub('^sich ', '', x['word'])
                tags = {t.lower() for t in x.get('tags', []) + x.get('raw_tags', [])}
                if w != word and pos in pos_of.get(w, ()) and rank[w] <= MAX_RANK and not OTHER_GERMAN & tags:
                    found.append((order(x.get('sense_index', '')), group, w))
        list_ = synonyms.setdefault((word, pos), [])
        # The first sense first, and only two senses: a list of everything is no help.
        for index, _, w in sorted(found, key=lambda x: (x[0], x[1], rank[x[2]])):
            if index in (1, 2, 9) and w not in list_:
                list_.append(w)
        if (word, pos) not in examples:
            for s in e.get('senses', [])[:2]:
                fit = [x['text'] for x in s['examples']
                       if not (x.get('ref') or x.get('author') or x.get('title')) and re.fullmatch(r'[A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9 ,.\-’\'?!:;]+[.!?]', x['text'])
                       and EXAMPLE[0] <= len(x['text']) <= EXAMPLE[1]]
                if fit:
                    examples[word, pos] = min(fit, key=lambda t: abs(len(t) - 50))
                    break
    return {k: v[:MAX_SYNONYMS] for k, v in synonyms.items() if v}, examples


def build(de: Path, zh: Path, en: Path, freq: Path, out_dir: Path) -> None:
    sys.path.insert(0, str(ROOT / 'scripts'))
    from build_de_dict import site_words
    rows = dict_rows(out_dir / 'de-dict.tsv')
    meaning = meanings(rows, zh, en)
    synonyms, _ = from_german(rows, de)
    site = site_words()
    often = {lemma: n for lemma, *n in (l.split('\t') for l in freq.read_text(encoding='utf-8').splitlines()[1:])}
    never = ['', '']
    article = {'m': 'der ', 'f': 'die ', 'n': 'das ', 'pl': 'die '}
    #: der Vorgesetzte is listed as Vorgesetzter: no article for those.
    say = {(r[0], r[1]): article[r[2].split('|')[0]] + r[0] for r in reversed(rows) if r[1] == '名詞' and r[2] and 'adj' not in r[7]}
    more, own, seen = [], [], set()
    for r in rows:
        key = (r[0], r[1])
        if key in seen:
            continue
        seen.add(key)
        fields = [meaning.get(key, ''), '|'.join(synonyms.get(key, [])), *often.get(r[0], never)]
        if any(fields):
            more.append('\t'.join([*key, *fields]))
        if r[0] in site and (key in synonyms or r[0] in often):
            own.append('\t'.join([*key, '|'.join(f'{say.get((w, r[1]), w)}={meaning.get((w, r[1]), "")}' for w in synonyms.get(key, [])), *often.get(r[0], never)]))
    own += ['\t'.join([w, '', '', *often[w]]) for w in sorted(site - {k[0] for k in seen}) if w in often]
    (out_dir / 'de-more.tsv').write_text('\n'.join(more) + '\n', encoding='utf-8')
    (out_dir / 'de-site.tsv').write_text('\n'.join(own) + '\n', encoding='utf-8')
    print(f'{len(more)} rows: {sum(k in meaning for k in seen)} meanings, {sum(k in synonyms for k in seen)} with synonyms, '
          f'{sum(k[0] in often for k in seen)} with a frequency; {len(own)} site words')


if __name__ == '__main__':
    if sys.argv[1] == 'cut':
        cut(sys.argv[2])
    else:
        build(*(Path(a) for a in sys.argv[2:7]))
