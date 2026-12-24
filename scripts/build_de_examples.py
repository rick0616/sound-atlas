"""One example sentence for each word of the German dictionary (public/data/de-dict.tsv).

Inputs:
  * Tatoeba (https://tatoeba.org, CC BY 2.0 FR): German sentences (id, language, sentence per line), and as parquet
    files with two text columns the pairs English–German and English–Chinese of
    https://huggingface.co/datasets/sentence-transformers/parallel-sentences-tatoeba and German–Chinese of
    https://huggingface.co/datasets/SevenAIGmbH/tatoeba_mt_parquet
  * de.jsonl, the German Wiktionary cut down by `build_de_more.py cut de` (CC BY-SA 4.0): sentences without translation.
  * scripts/de_examples.txt: sentences written for this site, used before any other.
  * OpenCC (pip install opencc-python-reimplemented) turns simplified characters into those of Taiwan.

Usage:  pip install pyarrow opencc-python-reimplemented
        python3 scripts/build_de_examples.py deu_sentences.tsv en-de.parquet en-zh.parquet de.jsonl public/data de-zh.parquet...

Output: de-examples.tsv  lemma  part of speech  sentence  translation  number of the sentence in Tatoeba
        The translation is Chinese if there is one (made by a person, or the Chinese of the same English sentence),
        else English. A sentence without number is from Wiktionary or, if it has a translation, written for this site.
"""
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

from build_de_freq import Lexicon, weights
from build_de_more import dict_rows, from_german

OWN = Path(__file__).with_name('de_examples.txt')
LENGTH = (18, 95)
CLEAN = re.compile(r"[A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9 ,.\-'’?!:;]+[.!?]")
#: Half of Tatoeba is about them.
NAMES = re.compile(r'\b(Tom|Toms|Maria|Marias|Mary|Johannes|Boston|Bill|Ken|Jim|John|Bob|Jack|Mike|Nancy|Jane|Lucy|Esperanto|Sami|Layla|Ziri|Yanni|Skura|Mennad)\b')
#: Nobody wants to learn a word from these. A word that has no other sentence goes without.
CRUDE = re.compile(r'\b(sex|sexuell|fick|verfick|scheiß|arsch|hure|huren|schlampe|selbstmord|vergewaltig|nackt|umbring|fotze|muschi|titten|bums|schwuchtel|tussi|dreckskerl|abschaum'
                   r'|nazi|hitler|jude|neger|nigger|zigeuner|rassist|porno|erhäng|umgebracht|umzubringen|miststück|terroristen sind|trump\b|putin|merkel|biden\b|netanjahu|epstein|pfizer'
                   r'|(?:frauen|männer|ausländer) sind)|\bFührer\b.*\bWelt', re.I)


def tidy(zh: str) -> str:
    zh = re.sub(r'(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])', '', zh.strip())
    for a, b in ((',', '，'), ('?', '？'), ('!', '！'), (';', '；'), (':', '：')):
        zh = re.sub(rf'(?<=[\u3400-\u9fff]){re.escape(a)}\s*', b, zh)
    zh = re.sub(r'(?<=[\u3400-\u9fffA-Za-z0-9])[.．]$', '。', zh)
    return zh if zh[-1:] in '。？！」…' else f'{zh}。'


def main(argv: list[str]) -> None:
    import opencc
    import pyarrow.parquet as pq
    tatoeba, en_de, en_zh, wiktionary, data = map(Path, argv[:5])
    simple, taiwan = opencc.OpenCC('t2s'), opencc.OpenCC('s2twp')

    def chinese(options: list[str]) -> str:
        # Written in traditional characters if anyone did.
        best = min(options, key=lambda z: (simple.convert(z) == z, len(z)))
        return tidy(taiwan.convert(best) if simple.convert(best) == best else best)

    def pairs(path: Path, columns: slice):
        t = pq.read_table(path)
        return zip(*(t.column(c).to_pylist() for c in t.schema.names[columns]))

    english: dict[str, list[str]] = defaultdict(list)
    for en, de in pairs(en_de, slice(0, 2)):
        english[de].append(en)
    of_english: dict[str, list[str]] = defaultdict(list)
    for en, zh in pairs(en_zh, slice(0, 2)):
        of_english[en].append(zh)
    direct: dict[str, list[str]] = defaultdict(list)
    for path in argv[5:]:
        for de, zh in pairs(Path(path), slice(2, 4)):
            direct[de].append(zh)

    lex = Lexicon(data)
    rows = dict_rows(data / 'de-dict.tsv')
    rank = {r[0]: int(r[8]) if r[8] else 30000 for r in rows}
    sentences = {}
    for line in tatoeba.open(encoding='utf-8'):
        number, _, text = line.rstrip('\n').split('\t')
        if LENGTH[0] <= len(text) <= LENGTH[1] and CLEAN.fullmatch(text) and text not in sentences and not CRUDE.search(text):
            sentences[text] = (number, lex.read(text))
    share = weights(Counter(w for _, words in sentences.values() for w in words))

    best: dict[str, tuple[float, str]] = {}
    # The adjective geplant is spelled like a form of planen, which gets the sentences; better those than none.
    adjectives = {r[0] for r in rows if r[1] == '形容詞'}
    spelled: dict[str, tuple[float, str]] = {}
    for text, (_, words) in sentences.items():
        zh = text in direct or any(e in of_english for e in english.get(text, ()))
        cost = (0 if zh else 20 if text in english else 60) + abs(len(text) - 48) / 8
        cost += 6 * bool(NAMES.search(text)) + 2 * ('"' in text)
        # Few other hard words: the sentence is there to explain one.
        hard = [min(rank.get(l, 30000) for l in found) for _, found in words]
        for form, found in words:
            if form in adjectives and (form not in spelled or cost < spelled[form][0]):
                spelled[form] = (cost, text)
            for lemma, p in share[form, found].items():
                if p < 0.6:
                    continue
                own = rank.get(lemma)
                c = cost + 4 * (1 - p) + sum(1.5 for h in hard if h > 6000 and h != own)
                if lemma not in best or c < best[lemma][0]:
                    best[lemma] = (c, text)

    own = {w: (de, zh) for w, de, zh in (l.split('｜') for l in OWN.read_text(encoding='utf-8').splitlines() if l and l[0] != '#')}
    unknown = [w for w in own if w not in rank]
    assert not unknown, unknown
    _, from_wiktionary = from_german(rows, wiktionary)
    out, seen, count = [], {}, Counter()
    for r in rows:
        key = (r[0], r[1])
        if key in seen:
            continue
        # A sentence is found by its spelling: it goes to the first, most common part of speech.
        first = seen.setdefault(r[0], key) == key
        seen[key] = key
        if first and r[0] in own:
            out.append([*key, *own[r[0]], ''])
            count['written'] += 1
            continue
        text = best[r[0]][1] if first and r[0] in best else spelled[r[0]][1] if r[1] == '形容詞' and r[0] in spelled else ''
        zh = chinese(direct[text]) if text in direct else ''
        if text and not zh:
            options = [z for e in english.get(text, ()) for z in of_english.get(e, ())]
            zh = chinese(options) if options else ''
        en = min(english[text], key=len) if text in english else ''
        found = from_wiktionary.get(key, '')
        # A sentence with somebody's name in it says little about the name.
        if not (zh or en) and found and r[1] != '專有名詞' and not CRUDE.search(found):
            out.append([*key, found, '', ''])
            count['German only'] += 1
        elif text:
            out.append([*key, text, zh or en, sentences[text][0]])
            count['Chinese' if zh else 'English' if en else 'German only'] += 1
    (data / 'de-examples.tsv').write_text(''.join('\t'.join(x) + '\n' for x in out), encoding='utf-8')
    print(f'{len(out)} of {len(seen) - len(rank)} rows have a sentence: {dict(count)}', file=sys.stderr)


if __name__ == '__main__':
    if len(sys.argv) < 6:
        sys.exit(__doc__)
    main(sys.argv[1:])
