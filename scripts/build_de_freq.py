"""How often German words turn up: in tagesschau.de reports and in film subtitles.

Inputs:
  * https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023 (data/*.parquet), about 22,000 reports. Only
    the number of reports a word is in leaves this script, nothing of their text.
  * FrequencyWords, OpenSubtitles 2018 (content/2018/de/de_50k.txt of https://github.com/hermitdave/FrequencyWords,
    CC BY-SA 4.0): how often each lowercase form is said in films and series.
  * German sentences of Tatoeba (https://tatoeba.org, CC BY 2.0 FR; id, language, sentence per line). They tell
    which word a form of the subtitle list mostly belongs to, which the list alone cannot: "fängt" is anfangen.
  * public/data/de-dict.tsv and de-forms.tsv, and the site's own word lists for words the dictionary lacks.

Usage:  pip install pyarrow
        python3 scripts/build_de_freq.py news.parquet de_50k.txt deu_sentences.tsv public/data de-freq.tsv

Output: de-freq.tsv  lemma  reports with it  rank in subtitles (1 = most frequent)
        for every lemma that has either; the first line has the number of reports: #  21847. The site does not
        fetch this file: build_de_more.py puts the numbers into de-more.tsv and de-site.tsv.

A form that can belong to several words is shared between them by how often their other forms occur. A verb
whose prefix stands at the end of the clause (kündigt … an) counts as the separable verb.
"""
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

from build_de_dict import site_words

TOKEN = re.compile(r"[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*|[.,;:!?–()\"„“»«]")
WORD = re.compile(r'^[A-Za-zÄÖÜäöüß-]+$')
ENDINGS = ('e', 'er', 'es', 'en', 'em')


def adjective(stem: str) -> set[str]:
    stem = stem.removesuffix('e')
    out = {stem + e for e in ENDINGS}
    if re.search(r'[^aeiou]e[lr]$', stem):  # dunkel → dunkle, teuer → teure
        out |= {stem[:-2] + stem[-1] + e for e in ENDINGS}
    return out


def finite(present: str, past: str, infinitive: str) -> set[str]:
    stem = re.sub(r'e?n$', '', infinitive)
    out = {infinitive, stem, f'{stem}e', f'{stem}st', f'{stem}t', f'{stem}est', f'{stem}et', present}
    if past:
        out |= {past, f'{past}n' if past.endswith('e') else f'{past}en', f'{past}st', f'{past}t'}
    return {f for f in out if f}


class Lexicon:
    def __init__(self, data: Path):
        self.of: dict[str, set[str]] = defaultdict(set)  # form → lemmas
        self.split: dict[str, set[str]] = defaultdict(set)  # finite form of a base verb → separable verbs, as "an fangen"
        self.lemmas: set[str] = set()
        for line in (data / 'de-dict.tsv').read_text(encoding='utf-8').splitlines():
            lemma, pos, _, inf, _, _, _, flags, _, _ = line.split('\t')
            self.lemmas.add(lemma)
            forms = {lemma}
            cells = inf.split('|') if inf else []
            if pos == '名詞':
                for cell in cells:
                    forms |= {f for f in cell.split('/') if f and f != '-'}
                if len(cells) > 1:
                    forms |= {f'{p}n' for p in cells[1].split('/') if p and p != '-' and not p.endswith(('n', 's'))}
                if 'adj' in flags.split(','):
                    forms |= {lemma.removesuffix('r') + e for e in ('', 'r', 'n', 'm', 's')}
            elif pos == '形容詞':
                forms |= adjective(lemma)
                for cell in cells:
                    for f in cell.split('/'):
                        f = f.removeprefix('am ')
                        if f:
                            forms |= {f} | adjective(f.removesuffix('en') if f.endswith('sten') else f)
            elif pos == '動詞' and len(cells) == 4:
                present, past, pps, _ = cells
                prefix = present.split(' ')[1] if ' ' in present else ''
                pasts = [p.split(' ')[0] for p in past.split('/') if p] or ['']
                base = lemma.removeprefix(prefix) if prefix else lemma
                fin = set().union(*(finite(present.split(' ')[0], p, base) for p in pasts))
                if prefix:
                    for f in fin:
                        self.split[f].add(f'{prefix} {lemma}')
                    forms |= {prefix + f for f in fin} | {f'{prefix}zu{base}'}
                else:
                    forms |= fin
                for pp in filter(None, pps.split('/')):
                    forms |= {pp} | adjective(pp)
                forms |= {f'{lemma}d'} | adjective(f'{lemma}d')
            for f in forms:
                if WORD.match(f):
                    self.of[f].add(lemma)
        for line in (data / 'de-forms.tsv').read_text(encoding='utf-8').splitlines():
            form, lemmas = line.split('\t')
            # Tables of abbreviations have the article in them: der belongs to CIA.
            # Brötchen is a word of its own, whatever a table of diminutives says.
            if not (form in self.lemmas and form.endswith(('chen', 'lein'))):
                self.of[form] |= {l for l in lemmas.split('|') if not l.isupper() or form.startswith(l)}
        # Verbs are left out: without their forms they would look rarer than they are.
        for lemma in {w for w in site_words() if len(w) > 4 and w not in self.of and not re.search('^[a-zäöü].*en$', w)}:
            self.lemmas.add(lemma)
            for f in {lemma} | {lemma + e for e in ('s', 'n', *ENDINGS)}:
                self.of[f].add(lemma)
        self.prefixes = {x.split(' ')[0] for v in self.split.values() for x in v}

    def read(self, text: str) -> list[tuple[str, tuple[str, ...]]]:
        """The words of a text, each with the lemmas it may belong to."""
        tokens = TOKEN.findall(text)
        out = []
        gone = set()  # prefixes already given to their verb
        for k, t in enumerate(tokens):
            if k in gone or not t[0].isalpha():
                continue
            low = t.lower()
            start = k == 0 or tokens[k - 1] in '.:!?"„“»«'
            found = self.of.get(t, set()) | (self.of.get(low, set()) if start and t != low else set())
            at = low if start and low in self.split else t
            if at in self.split:
                # kündigt … an: the prefix closes the clause.
                for j in range(k + 1, min(k + 30, len(tokens))):
                    if tokens[j] in '.;:!?':
                        break
                    if tokens[j] in self.prefixes and (j + 1 == len(tokens) or not tokens[j + 1][0].isalpha() or tokens[j + 1] in ('und', 'oder', 'als', 'wie')):
                        verbs = {x.split(' ')[1] for x in self.split[at] if x.startswith(f'{tokens[j]} ')}
                        if verbs:
                            found = verbs
                            gone.add(j)
                            break
            if found:
                out.append((t, tuple(sorted(found))))
        return out


def weights(tokens: Counter) -> dict[tuple[str, tuple[str, ...]], dict[str, float]]:
    """How a form is shared between the words it may belong to."""
    sure: Counter = Counter()
    for (_, found), n in tokens.items():
        if len(found) == 1:
            sure[found[0]] += n
    out = {}
    for (form, found), n in tokens.items():
        if len(found) == 1:
            out[form, found] = {found[0]: 1.0}
            continue
        w = {l: sure[l] + 0.1 + (0.7 * n if l == form else 0) for l in found}
        total = sum(w.values())
        out[form, found] = {l: x / total for l, x in w.items()}
    return out


def main(news: Path, subtitles: Path, sentences: Path, data: Path, to: Path) -> None:
    import pyarrow.parquet as pq
    lex = Lexicon(data)

    table = pq.read_table(news, columns=['headline', 'short_text', 'article'])
    reports = [Counter(lex.read(' . '.join(x for x in row if x))) for row in zip(*(table.column(c).to_pylist() for c in table.schema.names))]
    share = weights(sum_of(reports))
    in_reports: dict[str, float] = defaultdict(float)
    for report in reports:
        best: dict[str, float] = {}
        for key in report:
            for lemma, p in share[key].items():
                best[lemma] = max(best.get(lemma, 0), p)
        for lemma, p in best.items():
            in_reports[lemma] += p

    said = sum_of([Counter(lex.read(line.split('\t')[2])) for line in sentences.open(encoding='utf-8')])
    share = weights(said)
    by_form: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    for key, n in said.items():
        for lemma, p in share[key].items():
            by_form[key[0].lower()][lemma] += n * p
    score: dict[str, float] = defaultdict(float)
    for line in subtitles.read_text(encoding='utf-8').splitlines():
        form, _, n = line.rpartition(' ')
        # Forms Tatoeba does not have: to the lowercase words first, nouns are said to be nouns by their capital.
        known = by_form.get(form) or {l: 1.0 for l in lex.of.get(form, ())} or {l: 1.0 for l in lex.of.get(form.capitalize(), ())}
        total = sum(known.values())
        for lemma, p in known.items():
            score[lemma] += int(n) * p / total
    rank = {l: k + 1 for k, l in enumerate(sorted(score, key=lambda l: (-score[l], l)))}

    rows = [(l, round(in_reports.get(l, 0)), rank.get(l, 0)) for l in lex.lemmas]
    rows = sorted((r for r in rows if r[1] or r[2]), key=lambda r: (-r[1], r[2] or 10 ** 7, r[0]))
    with to.open('w', encoding='utf-8') as out:
        out.write(f'#\t{len(reports)}\n')
        for lemma, n, r in rows:
            out.write(f"{lemma}\t{n or ''}\t{r or ''}\n")
    print(f'{len(reports)} reports; {len(rows)} of {len(lex.lemmas)} lemmas', file=sys.stderr)


def sum_of(counters: list[Counter]) -> Counter:
    out: Counter = Counter()
    for c in counters:
        out.update(c)
    return out


if __name__ == '__main__':
    if len(sys.argv) != 6:
        sys.exit(__doc__)
    main(*map(Path, sys.argv[1:]))
