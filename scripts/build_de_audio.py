"""List the German words that have a recording by a person on Wikimedia Commons.

Input: the German entries of English Wiktionary as extracted by Wiktextract and published at
https://kaikki.org/dictionary/German/ (kaikki.org-dictionary-German.jsonl, about 1.1 GB). Only
the file names are taken; the recordings stay on Wikimedia Commons, each under the licence on
its page there.

Usage (after build_de_dict.py, whose words are the ones looked for):

    curl -sS https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl | python3 -I scripts/build_de_audio.py public/data

Output (UTF-8, tab-separated, sorted):

  de-audio.tsv  word  directory on Commons (7e for 7/7e)  file, when it is not De-<word>.ogg
      Haus	7e
      wilde	5f	LL-Q188 (deu)-Jeuwre-wilde.wav

Left out:
  * recordings labelled as Austrian, Bavarian and so on: the site teaches the standard of Germany;
  * files whose name is not the word: some entries borrow the recording of another word;
  * words stressed in two ways (übersetzen, umfahren, modern): one recording would be wrong half the time.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import unquote

BASE = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/'
ELSEWHERE = {'Austria', 'Switzerland', 'Bavaria', 'Southern', 'Southern-Germany', 'South', 'nonstandard'}

#: Played before another word (src/core/recordings.ts): die Erfahrung, sich verspäten.
BEFORE = {'der', 'die', 'das', 'sich'}


def stressed_syllable(ipa: str):
    """How many vowels come before the main stress; None when the IPA does not say."""
    if 'ˈ' not in ipa or ipa.strip('/[]').startswith('-'):
        return None
    before = re.sub(r'.̯', '', ipa.split('ˈ')[0])
    return len(re.findall('[aeiouyøœæɐəɛɪɔʊʏɑ]', before))


def rank(word: str, sound: dict):
    """0 is best; None when the file is not a recording of this word."""
    name = sound['audio'].replace('_', ' ')
    if ELSEWHERE & set(sound.get('tags', [])):
        return None
    if name == f'De-{word}.ogg':
        return 0
    w = re.escape(word)
    if re.fullmatch(rf'[Dd][Ee]-{w}\d?\.(?i:ogg|oga|wav)', name):
        return 1
    if re.fullmatch(rf'LL-Q188 \(deu\)-.+-{w}\.wav', name):
        return 2
    return None


def address(folder: str, file: str) -> str:
    file = file.replace(' ', '_')
    return f'{BASE}{folder[0]}/{folder}/{file}/{file}.mp3'


def main(out: Path):
    wanted = {line.split('\t')[0] for f in ('de-dict.tsv', 'de-forms.tsv') for line in open(out / f, encoding='utf-8')} | BEFORE
    found = defaultdict(list)
    stress = defaultdict(set)
    for line in sys.stdin.buffer:
        if b'"sounds"' not in line:
            continue
        d = json.loads(line)
        word = d['word']
        if word not in wanted:
            continue
        sounds = d.get('sounds', [])
        places = (stressed_syllable(s['ipa']) for s in sounds if s.get('ipa'))
        place = next((p for p in places if p is not None), None)
        if place is not None:
            stress[word].add(place)
        for s in sounds:
            if s.get('mp3_url') and (r := rank(word, s)) is not None:
                found[word].append((r, s['audio'], unquote(s['mp3_url'])))
    rows = []
    for word, files in found.items():
        if len(stress[word]) > 1:
            continue
        _, file, url = min(files)
        folder = re.match(re.escape(BASE) + r'./(..)/', url)
        # The site makes the address from the row, so the row has to give the same one.
        if not folder or address(folder[1], file) != url:
            continue
        rows.append(f'{word}\t{folder[1]}' + ('' if file == f'De-{word}.ogg' else f'\t{file}'))
    rows.sort()
    (out / 'de-audio.tsv').write_text('\n'.join(rows) + '\n', encoding='utf-8')
    print(f'{len(rows)} of {len(wanted)} words; {sum(len(s) > 1 for s in stress.values())} stressed in two ways')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
