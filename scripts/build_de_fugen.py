#!/usr/bin/env python3
"""What German nouns put after them in compounds: Arbeit takes -s- (Arbeitsplatz), Haus nothing (Haustür).

Cuts the compounds of the site's dictionary (public/data/de-dict.tsv) and of the news before their last
word and counts the linking letters by first noun. Writes public/data/de-fugen.tsv for the topic
"Fugen-s" (src/languages/de/fugen.ts). Only words and counts are kept, no text of the reports.

    pip install pyarrow
    curl -L -o news.parquet https://huggingface.co/api/datasets/bjoernp/tagesschau-2018-2023/parquet/default/train/0.parquet
    python3 scripts/build_de_fugen.py news.parquet

One line per first noun, most compounds first, tab-separated:
    noun   i if it is also a verb (das Leben)   links
links: link:number of compounds:examples, joined by ";". link is s, es, n, en, er, e, ens, ns, nothing, or
-e when the noun loses its e (Schulbuch), -es when it takes an s instead (Hilfsmittel), ~ for a plural with
another vowel (Länderspiel).
"""
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import pyarrow.parquet as pq

DATA = Path(__file__).resolve().parent.parent / 'public' / 'data'
LINKS = ['', 's', 'es', 'n', 'en', 'er', 'e', 'ens', 'ns']
WORD = re.compile(r'(?<![\w-])[A-ZÄÖÜ][a-zäöüß]{5,}(?![\w-])')
# In the dictionary as nouns, but something else at the beginning of a word: Nicht-raucher, Leit-zins, Fern-sehen.
NOT_FIRST = set('''Ab An Alt Angel Anti Arm Assen Asse Asser Auf Aue Aus Außen Bach Bann Bei Beis Be Blau Bra Bär Denke Des Deutsch Dia Dis Drei Drohn
 Durch Eigen Ein Emp Ent Ente Er Erb Ex Exekutive Extra Extrem Fahr Fehl Fern Ferne Fort Freie Frühe Für Gallo Ge Geg Gegen Gen Geo Ger Gros
 Groß Grün Gut Halt Hans Haupt Hei Heller Her Herzen Hin Hinter Hoch Ini Innen Inter Intensiv Junge Kar Karo Karren Klee Klein Klinge Kon Kontra
 Kurz Kühle Lade Lang Leer Lehr Leit Leite Lieb Lind Linde Link Linke Los Lokal Mach Mare Marin Mars Maxi Mehr Melde Mini Missen Miss Mit Mund
 Nach Nah Neben Negativ Neu Nicht Nichte Nichts Nieder Norm Normal Ober Para Parallele Poly Positiv Pro Prä Quant Queen Quere Rave Ran Real Rea
 Reiche Reife Rein Ren Rose Rot Rote Rück Rum Sau Schied Schnell Schnelle Schwarz Schwere Schön Sein Selbst Sing Sol Sowjet Spion Spitz Still
 Stör Sub Super Tage Tan Tief Tiefe Top Tran Trans Transe Ultra Um Uni Unter Ur Ver Viel Vize Voll Vor Voraus Wage Wart Warte Weg Weiß Wider
 Wild Will Wohl Wohn Zentrale Zivil Zu Zurück Zwei Zwischen Zähl Über All Wache Zahlen'''.split())
# Letters that only look like a last noun: Nation+ale, Frage+steller, Reform+ist.
NOT_LAST = set('''ion ionen ale alen ales aler elle ellen eller ige igen iger alia arie arien arier ist isten eur eure iker enz ei eien ente enten ade aden
 teller tellers aktion aktionen schaft heit keit nehmen ling linge gene genen ar are aren ern ere eren gen gene burg heim hausen ich ode oden
 amine amin ungen tum lich isch ehen ähre ären haft bar los ger gere zehnt hundert rinnen innen rin erin eber ebern onen anten ante eta ata ate
 aten inne ina ine inen iden ide oren ora ation issen'''.split())
# The first part is the verb or another word: Mess-daten (messen), Roll-stuhl (rollen), Oster-feiertag (Ostern).
NOT_THIS = {('Messe', '-e'), ('Rolle', '-e'), ('Stelle', '-e'), ('Lehre', '-e'), ('Breite', '-e'), ('Pute', '-e'), ('Ware', '-e'), ('Marie', '-e'),
            ('Bulle', '-e'), ('Fake', '-e'), ('Rede', '-e'), ('Weide', '-e'), ('Nase', '-e'), ('Ost', 'er'), ('West', 'er'), ('Mai', 'n'), ('Wal', 's'),
            ('Licht', 'en'), ('Tee', '-es'), ('Auge', '-es'), ('Spitze', '-e'), ('Land', 'e'), ('Pflege', '-e'), ('Folge', '-e'), ('Studie', ''), ('Reich', 'en')}
# Cut in the wrong place, or a name.
WRONG = set('''Aktivieren Algebra Arbeitende Artefakt Augsberg Ausnahmsweise Ausreisenden Ballermann Bankston Bestandteil Bramann Brandenburger
 Burgenlandkreis Einreisende Eisenbahnergewerkschaft Erfolgreich Erfolgreicher Essenbach Früheren Gelderland Glasnost Heidenreich Helmenstein
 Herrenknecht Hilfreich Hossein Hundertausende Kastration Kirchbach Knistern Kreuznach Kristal Königstein Landsberg Landshut Liebende Liebknecht
 Linkenpolitikerin Machterhalts Marivan Minhang Modernste Müllenbach Naseputzen Nazismus Ortegas Patzelt Regeneration Regensburger Reicheren
 Reichster Reichweite Schallenberg Schulenberg Schwächster Seelbach Sieglinde Sonneberg Starnberg Straßburger Tabakerwärmer Tiefensee
 Vereinbart Vereinzelt Verkehrsachsen Walsdorf Wartende Wintershall Eurostat Radermacher Rademacher Resterampe Stickstoffemissionen Kohlenstoffemissionen
 Treibhausgasemissionen Getreideerzeugnisse Stahlerzeugnisse Milcherzeugnisse Mineralölerzeugnisse Erdölerzeugnisse Grundrechtecharta
 Masketragen Studieren Willkommen'''.split())
# Spelled like a verb, but not made from it.
NO_VERB = {'Daten', 'Eisen', 'Röntgen', 'Zapfen'}
# das Essen is not the plural of die Esse, der Frieden is the usual form of der Friede.
KEEP = {'Essen', 'Frieden', 'Wissen', 'Leiden', 'Daten', 'Schulden', 'Kosten', 'Ferien'}


def main(news):
    nouns, verbs, given, adjectival, plurals = {}, set(), {}, set(), {}
    for line in open(DATA / 'de-dict.tsv', encoding='utf8'):
        f = line.rstrip('\n').split('\t')
        if f[1] == '動詞':
            verbs.add(f[0])
        if f[1] != '名詞' or not re.fullmatch(r'[A-ZÄÖÜ][a-zäöüß]{2,}', f[0]):
            continue
        nouns.setdefault(f[0], f[2].split('/')[0])
        plurals.setdefault(f[0], [x for x in f[3].split('|')[-1].split('/') if re.fullmatch(r'[A-ZÄÖÜ][a-zäöüß]{3,}', x)])
        if 'adj' in f[7].split('|'):
            adjectival.add(f[0])
        if f[9]:
            given.setdefault(f[0], f[9].split('|'))

    def plural_of_another(w):
        """Spitzen, Zeugen, Nachrichten: the first noun is Spitze, Zeuge, Nachricht."""
        if w in KEEP or not w.endswith('n'):
            return False
        return (w.endswith('en') and nouns.get(w[:-1]) in ('f', 'm')) or (nouns[w] == 'pl' and w[:-2] in nouns)

    # Länder|spiel, Völker|recht: the plural, told from the noun by its vowel.
    umlaut = {}
    for w, forms in plurals.items():
        for x in forms:
            if re.search('[äöü]', x.lower()) and not re.search('[äöü]', w.lower()) and w not in NOT_FIRST:
                umlaut.setdefault(x.lower(), w)
    first = {w.lower(): w for w in nouns if w not in NOT_FIRST and not plural_of_another(w)}
    last = {w.lower(): w for w in nouns if w.lower() not in NOT_LAST}
    lemma = {}
    for line in open(DATA / 'de-forms.tsv', encoding='utf8'):
        form, lemmas = line.rstrip('\n').split('\t')[:2]
        l = lemmas.split('|')[0]
        # Sprecher is also a form of Sprecherin in the list, but a word of its own.
        if form[0].isupper() and l in nouns and l.lower() not in NOT_LAST and not (form in nouns and l == form + 'in'):
            lemma.setdefault(form.lower(), l)

    def second(s):
        """The last noun in its dictionary form: chefs → chef."""
        if len(s) < 3 or s in NOT_LAST:
            return None
        return lemma[s].lower() if len(s) > 3 and s in lemma else s if s in last else None

    def before(head):
        """Every (noun, link) the letters before the last noun can be."""
        out = []
        for link in LINKS:
            stem = head[:len(head) - len(link)] if link else head
            if head.endswith(link) and len(stem) > 2 and stem in first:
                out.append((first[stem], link))
        if head in umlaut and head not in first:
            out.append((umlaut[head], '~'))
        # Großstadt is of the adjective, not of die Große.
        if head + 'e' in first and head not in first and first[head + 'e'] not in adjectival:
            out.append((first[head + 'e'], '-e'))
        if head.endswith('s') and head[:-1] + 'e' in first and not out:
            out.append((first[head[:-1] + 'e'], '-es'))
        return out

    def cut(word):
        w = word.lower()
        p = given.get(word)
        if p:
            # The etymology names the parts. A suffix at the end: no compound.
            link = p[-2] if len(p) > 2 and re.fullmatch(r'-.+-', p[-2]) else None
            head = p[-3] if link else p[-2] if len(p) > 1 else '-'
            if p[-1].startswith('-') or head.startswith('-') or head.endswith('-'):
                return None
            spelled, _, base = head.partition('=')
            end = p[-1].split('=')[0].lower()
            found = before(w[:len(w) - len(end)]) if w.endswith(end) else []
            found = [x for x in found if x[0] == (base or spelled)]
            return (*found[0], end) if len(found) == 1 and end not in NOT_LAST else None
        best = {}
        for at in range(3, len(w) - 2):
            end = second(w[at:])
            for noun, link in before(w[:at]) if end else []:
                best.setdefault(len(noun), set()).add((noun, link, end))
        if not best:
            return None
        # The longest first noun; not if it can be read with and without the s: Arbeit+samt, Arbeits+amt.
        found = best[max(best)]
        return next(iter(found)) if len(found) == 1 else None

    count = Counter()
    for text in pq.read_table(news, columns=['article'])['article'].to_pylist():
        if text:
            count.update(WORD.findall(text))
    links = defaultdict(lambda: defaultdict(dict))
    # Flughäfen is the plural of a word that is counted anyway, Handlungen has no lungs in it.
    for word in [w for w, n in count.items() if n >= 3 and w not in nouns and w.lower() not in lemma] + list(nouns):
        c = cut(word)
        if not c or c[:2] in NOT_THIS or word in WRONG or word.rstrip('n') in WRONG:
            continue
        noun, link, end = c
        seen = links[noun][link].setdefault(end, Counter())
        seen[word] += count[word] + (word in nouns)

    for noun, by in links.items():
        size = {link: len(ends) for link, ends in by.items()}
        most = max(size, key=size.get)
        for link in list(by):
            for end in list(by[link]):
                here = sum(by[link][end].values())
                # A slip of the pen (Haushaltausschuss 3, Haushaltsausschuss 115), or an s of the other word (Urlaub+Sorte).
                if any(sum(by[o][end].values()) >= 20 * here for o in by if o != link and end in by[o]) or \
                        (link == '' and most == 's' and end.startswith('s') and second(end[1:]) and size['s'] > 9 * size['']):
                    del by[link][end]
            if not by[link]:
                del by[link]

    lines, total = [], 0
    for noun, by in links.items():
        n = sum(len(ends) for ends in by.values())
        total += n
        parts = []
        for link, ends in sorted(by.items(), key=lambda x: -len(x[1])):
            stem = noun[:-1] if link.startswith('-') else noun
            words = []
            # Rather Regierungskreis than das Regierungskreisen, which is its dative plural here.
            for end, seen in sorted(ends.items(), key=lambda x: (x[0] in verbs, -sum(x[1].values()))):
                plain = stem + link.replace('-e', '') + end
                words.append(plain if plain in seen or plain in nouns else seen.most_common(1)[0][0])
            parts.append(f"{link}:{len(ends)}:{','.join(words[:4])}")
        lines.append((-n, noun, f"{noun}\t{'i' if noun.lower() in verbs and nouns[noun] == 'n' and noun not in NO_VERB else ''}\t{';'.join(parts)}"))
    lines.sort()
    out = DATA / 'de-fugen.tsv'
    out.write_text('\n'.join(l for _, _, l in lines) + '\n', encoding='utf8')
    print(f'{len(lines)} first nouns, {total} compounds, {out.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main(sys.argv[1])
