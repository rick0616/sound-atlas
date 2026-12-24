"""How many tagesschau.de reports use each connector of the topic page (src/languages/de/topics/connectors.ts).

Input: https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023 (data/*.parquet), about 22,000 reports, as in
build_de_freq.py. Only the numbers leave this script, nothing of the text.

Usage:  pip install pyarrow
        python3 scripts/count_de_connectors.py news.parquet

Writes src/languages/de/topics/connectorNews.ts. A connector counts with its other spellings; von is also vom, zu
zum and zur, an am; the halves of a pair have to be in one sentence. A preposition needs a word after it (nicht
"findet statt."). Lines marked `*` are left out: their spelling is mostly something else (da, etwa, neben).
The pairs of connectorTwins.ts (deshalb, weshalb) are counted word by word.
"""
import os
import re
import sys
from collections import Counter
from multiprocessing import Pool
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOPICS = ROOT / 'src/languages/de/topics'
TOKEN = re.compile(r'[A-Za-zÄÖÜäöüß]+|\d+|[.!?:;,()–„“"]')
BEND = {'von': ['von', 'vom'], 'zu': ['zu', 'zum', 'zur'], 'an': ['an', 'am']}


def connectors() -> list[tuple[str, str, list[str]]]:
    """Name, kind and spellings of every line that is counted."""
    out = []
    for line in (TOPICS / 'connectors.ts').read_text(encoding='utf-8').splitlines():
        f = line.split('｜')
        if len(f) in (8, 10) and not line.startswith(' ') and not f[1].endswith('*'):
            text, _, also = f[0].partition('=')
            out.append((text, f[1].split(' ')[0], [text, *(also.split(',') if also else [])]))
    return out


def twins() -> list[str]:
    """deshalb, weshalb: the first two fields of the pairs in connectorTwins.ts."""
    text = (TOPICS / 'connectorTwins.ts').read_text(encoding='utf-8')
    pairs = text.split('const TWIN_LINES = `\n')[1].split('\n`')[0]
    return [w for line in pairs.splitlines() for w in line.split('｜')[:2]]


def runs(half: str) -> list[tuple[str, ...]]:
    """Every way a run of words can stand: im Vergleich zu, im Vergleich zum."""
    out: list[tuple[str, ...]] = [()]
    for w in half.replace(',', '').split(' '):
        out = [r + (x,) for r in out for x in BEND.get(w, [w])]
    return out


#: First word → (connector, kind, first half, second halves or None).
START: dict[str, list[tuple[str, str, tuple[str, ...], list[tuple[str, ...]] | None]]] = {}
for name, kind, spellings in connectors():
    for s in spellings:
        first, _, second = s.partition(' … ')
        for run in runs(first):
            START.setdefault(run[0], []).append((name, kind, run, runs(second) if second else None))

#: Counted on their own, in any use: weshalb without weswegen.
for w in twins():
    START.setdefault(w, []).append(('=' + w, 'Adv', (w,), None))


def used(text: str) -> set[str]:
    found = set()
    for sentence in re.split(r'(?<=[.!?:])\s+|\n', text):
        tokens = TOKEN.findall(sentence)
        words = [(k, t) for k, t in enumerate(tokens) if t[0].isalpha()]
        for i, (k, t) in enumerate(words):
            first = i == 0 or tokens[k - 1] in '„"“–'
            for w in {t, t[0].lower() + t[1:]} if first else {t}:
                for name, kind, run, second in START.get(w, ()):
                    if name in found or (w, *(x for _, x in words[i + 1:i + len(run)])) != run:
                        continue
                    end = words[i + len(run) - 1][0]
                    if kind == 'P' and not (end + 1 < len(tokens) and (tokens[end + 1][0].isalnum() or tokens[end + 1] in '„"')):
                        continue
                    rest = [x for _, x in words[i + len(run):i + len(run) + 30]]
                    if second and not any(tuple(rest[j:j + len(h)]) == h for h in second for j in range(1, len(rest))):
                        continue
                    found.add(name)
    return found


def main(news: Path) -> None:
    import pyarrow.parquet as pq
    table = pq.read_table(news, columns=['headline', 'short_text', 'article'])
    reports = [' \n '.join(x for x in row if x) for row in zip(*(table.column(c).to_pylist() for c in table.schema.names))]
    count: Counter = Counter()
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        for found in pool.imap_unordered(used, reports, 400):
            count.update(found)
    names = [name for name, _, _ in connectors()]
    lines = ['/** Reports of tagesschau.de (2018–2023) with each connector, of %d. Written by scripts/count_de_connectors.py. */' % len(reports),
             'export const CONNECTOR_NEWS: Record<string, number> = {', *(f"  '{n}': {count[n]}," for n in names), '};', '',
             '/** The same for each word of connectorTwins.ts alone, in any use. */',
             'export const TWIN_NEWS: Record<string, number> = {', *(f"  {w}: {count['=' + w]}," for w in twins()), '};', '']
    (TOPICS / 'connectorNews.ts').write_text('\n'.join(lines), encoding='utf-8')
    print(' · '.join(f'{n} {count[n]}' for n in sorted(names, key=lambda n: -count[n])))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
