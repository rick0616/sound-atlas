"""Build the German dictionary files the word drawer, lookup page and gender tool load on demand.

Inputs:
  * The German entries of English Wiktionary as extracted by Wiktextract and published at
    https://kaikki.org/dictionary/German/ (kaikki.org-dictionary-German.jsonl, about 1.1 GB),
    text under CC BY-SA 4.0 (and GFDL) from Wiktionary's contributors.
  * A word frequency list from OpenSubtitles 2018, hermitdave/FrequencyWords
    content/2018/de/de_50k.txt (https://github.com/hermitdave/FrequencyWords), content
    under CC BY-SA 4.0. Lowercase word forms with counts.
  * The site's own German word lists (src/languages/de/**/*.ts) and the news words in
    scripts/de_news_words.txt: every single word in them is kept, whatever its frequency.
    Proper names and abbreviations are kept only when they are in the news words.

Usage:

    curl -O https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl
    curl -O https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt
    python3 -I scripts/build_de_dict.py kaikki.org-dictionary-German.jsonl de_50k.txt public/data

Outputs (UTF-8, tab-separated, one row per Wiktionary entry, most frequent lemma first):

  de-dict.tsv  lemma  part of speech (Chinese)  gender (m f n, m|n, pl for plural-only nouns)
               inflection  IPA  English senses (；between)  etymology (first sentence)
               flags (, between)  frequency rank of the lemma (1 = most frequent)  pieces (| between)
      Tag	名詞	m	Tages/Tags|Tage	taːk	day；…	Inherited from Middle High German tac, …		76
      verstehen	動詞		versteht|verstand|verstanden|haben	fɛɐ̯ˈʃteːən	to understand；…	…	st	120
    inflection: nouns  genitive singular (/ between variants) | plural ('-' when there is none)
                verbs  3rd person singular present | preterite | past participle | auxiliary
                adjectives  comparative | superlative
    flags: weak (n-Deklination noun), adj (declined like an adjective: der Angestellte),
           sep (separable verb), st (strong verb), irr (irregular or mixed verb)
    pieces: what the word is made of, one level deep, from the templates of its etymology, each with the
            spelling it has in the word: zuständ=Zustand|-ig; über- prefix, -ig suffix, -s- linking sound.
            Empty when the etymology names no parts or they do not spell the word.
  de-forms.tsv inflected form  lemmas (| between) — only forms the frequency list has, so that
               running text (lyrics) can find the dictionary form: verstand → verstehen.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_LEMMAS = 30000
MAX_SENSES = 3
MAX_SENSE_CHARS = 140
MAX_ETYM_CHARS = 160

POS = {
    'noun': '名詞', 'verb': '動詞', 'adj': '形容詞', 'adv': '副詞', 'prep': '介系詞', 'postp': '後置詞',
    'conj': '連接詞', 'pron': '代名詞', 'det': '限定詞', 'article': '冠詞', 'num': '數詞',
    'name': '專有名詞', 'intj': '感嘆詞', 'particle': '小品詞', 'contraction': '縮約形',
}
#: Sense tags that make a sense a poor first choice.
WEAK_SENSE = {'obsolete', 'archaic', 'dated', 'rare', 'historical', 'nonstandard', 'misspelling'}
#: Tags of a form-of sense that make it an inflection (Bücher: plural of Buch), not a
#: derivation that deserves its own entry (Lehrer: agent noun of lehren).
INFLECTION = {'plural', 'singular', 'nominative', 'genitive', 'dative', 'accusative', 'first-person',
              'second-person', 'third-person', 'past', 'present', 'participle', 'imperative', 'subjunctive',
              'subjunctive-i', 'subjunctive-ii', 'preterite', 'indicative', 'comparative', 'superlative',
              'infinitive', 'zu-infinitive'}
#: Inflection the English Wiktionary has wrong, as (lemma, part of speech) → value; checked against the German one.
CORRECTIONS = {('Leitzins', '名詞'): 'Leitzinses|Leitzinsen'}
GENDER = re.compile(r'^\S+ ((?:[mfn]|pl)(?: or (?:[mfn]|pl))*)\b')
WORD = re.compile(r"^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß-]*$")


def clean_ipa(s: str) -> str:
    """/ˈlɔɪ̯tə/ [ˈlɔe̠tə] → ˈlɔɪ̯tə: the first transcription, without slashes, brackets or syllable dots."""
    m = re.search(r'/([^/]+)/|\[([^\]]+)\]', s)
    s = (m.group(1) or m.group(2)) if m else s
    return s.replace('.', '').strip()


def pick_ipa(sounds: list) -> str:
    """The first phonemic transcription with no regional tag, else the first one."""
    plain, any_ = '', ''
    for s in sounds:
        ipa = s.get('ipa')
        if not ipa:
            continue
        tags = set(s.get('tags', []))
        if not any_:
            any_ = ipa
        if not plain and not s.get('note') and (not tags or tags <= {'Germany', 'Standard-German', 'standard'}) and ipa.startswith('/'):
            plain = ipa
    return clean_ipa(plain or any_)


def is_inflection(s: dict) -> bool:
    """A sense that only says which word this is a form or a spelling of."""
    if s.get('alt_of'):
        # Clippings and abbreviations are words of their own: die Uni, die Lampe (Glühlampe).
        return 'abbreviation' not in s.get('tags', [])
    return bool(s.get('form_of')) and bool(INFLECTION & set(s.get('tags', [])))


def base_words(s: dict) -> list[str]:
    return [f['word'] for f in (s.get('form_of') or []) + (s.get('alt_of') or []) if WORD.match(f.get('word', ''))]


def senses_of(d: dict) -> list[str]:
    good, weak = [], []
    for s in d.get('senses', []):
        if is_inflection(s):
            continue
        g = (s.get('raw_glosses') or s.get('glosses') or [''])[-1].strip()
        if not g:
            continue
        g = g.replace('\t', ' ').replace('\n', ' ').replace('；', ';')
        if len(g) > MAX_SENSE_CHARS:
            g = g[:MAX_SENSE_CHARS - 1].rsplit(' ', 1)[0] + '…'
        (weak if WEAK_SENSE & set(s.get('tags', [])) else good).append(g)
    out = []
    for g in good + weak:
        if g not in out:
            out.append(g)
    return out[:MAX_SENSES]


def etymology(d: dict) -> str:
    t = d.get('etymology_text') or ''
    lines = t.split('\n')
    if 'Etymology tree' in lines:
        # The tree ends with "German <word>"; the prose follows.
        start = lines.index('Etymology tree')
        end = next((k for k in range(start, len(lines)) if lines[k] == f'German {d["word"]}'), None)
        lines = lines[end + 1:] if end is not None else []
    t = ' '.join(l.strip() for l in lines if l.strip())
    if not t or t.startswith('See '):
        return ''
    m = re.match(r'(.+?[.;])(\s|$)', t)
    t = m.group(1) if m else t
    if len(t) > MAX_ETYM_CHARS:
        t = t[:MAX_ETYM_CHARS - 1].rsplit(' ', 1)[0] + '…'
    return t.replace('\t', ' ')


#: Etymology templates that say what a word is made of; which of their parts are affixes when written without a hyphen.
BUILT = {'af', 'affix', 'compound', 'com', 'com+', 'surf', 'surface analysis', 'univerbation', 'univ',
         'prefix', 'pre', 'suffix', 'suf', 'confix', 'con'}
#: … and those that name the one word it was made from: Ersatz ← ersetzen.
FROM = {'deverbal', 'back-formation', 'back-form', 'backformation', 'bf'}
LINKING = ('s', 'es', 'n', 'en', 'er', 'e', 'ens')
UMLAUT = {'a': 'ä', 'o': 'ö', 'u': 'ü'}


def template_parts(t: dict) -> tuple[list[str], str]:
    """The parts a template lists, affixes with their hyphen (über-, -ung, -s-), and 'built', 'from' or ''."""
    name, args = t.get('name', ''), t.get('args', {})
    if args.get('1') != 'de':
        return [], ''
    k, kind = 2, 'built' if name in BUILT else 'from' if name in FROM else ''
    if name in ('ety', 'etymon'):
        how = re.sub(r'<.*', '', args.get('2', ''))
        k, kind = 3, {':af': 'built', ':surf': 'built', ':deverbal': 'from', ':bf': 'from'}.get(how, '')
    if not kind:
        return [], ''
    parts = []
    while str(k) in args:
        raw = args[str(k)]
        k += 1
        if raw.startswith(':'):  # a second derivation in the same template
            break
        word = re.sub(r'<.*', '', raw).strip()
        if not word:
            continue
        # A part in another language (la:prae-), a phrase, a name in brackets: not a German piece.
        if not re.fullmatch(r"-?[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*-?", word):
            return [], ''
        parts.append(word)
    if name in ('prefix', 'pre'):
        parts = [p if p.endswith('-') else p + '-' for p in parts[:-1]] + parts[-1:]
    elif name in ('suffix', 'suf'):
        parts = parts[:1] + [p if p.startswith('-') else '-' + p for p in parts[1:]]
    elif name in ('confix', 'con') and len(parts) > 1:
        parts = [parts[0].rstrip('-') + '-'] + parts[1:-1] + ['-' + parts[-1].lstrip('-')]
    return parts, kind


#: Suffixes that replace a foreign ending: Klinik + -isch → klinisch, Protest(ieren) + -ant.
FOREIGN = {'-isch', '-ieren', '-ist', '-ismus', '-ant', '-ent', '-ur', '-eur', '-ität', '-al', '-ell', '-iv',
           '-age', '-ment', '-ik', '-ation', '-ion', '-ös', '-ose', '-or', '-ator'}


def spellings(part: str, after: str | None, noun: bool) -> list[str]:
    """How a part may be spelled inside a word, likeliest first: Zustand → zustand, zuständ; Schule → schul.
    `after` is the next part, None at the end of the word, where only a verb inside a noun loses its ending (Gemetzel)."""
    p = part.strip('-').lower()
    if re.fullmatch('-.+-', part):
        return [p, 'es'] if p == 's' else [p, 'en'] if p == 'n' else [p]
    if part == '-en':  # kurbeln
        return ['en', 'n']
    if part.startswith('-') or part.endswith('-'):
        return [p]
    out = [p]
    if after is not None or (noun and part.islower()):
        for end in ('en', 'n') if after is None else ('en', 'n', 'e'):
            if p.endswith(end) and len(p) - len(end) >= 2:
                out.append(p[:-len(end)])
    if after is not None:
        if re.search(r'[^ei]e[lrn]$|[^ei]e[lr]n$', p):  # Übel, sauer: Säure, Wagen: Wagner, Verdunklung
            out.append(re.sub(r'e([lrn])n?$', r'\1', p))
        if p.endswith('end'):  # abwesend: Abwesenheit
            out.append(p[:-1])
        if part[0].isupper() and p.endswith('er'):  # Kranker: Krankenwagen
            out += [p[:-1] + 'n'] + ([p[:-2]] if after == '-en-' else [])
        if p.endswith('ien') and after in ('-isch', '-er'):  # Spanien
            out.append(p[:-3])
        if after in FOREIGN:
            out += [p[:-len(end)] for end in ('ieren', 'ation', 'ion', 'ik', 'ie', 'us', 'um', 'a', 'o') if p.endswith(end) and len(p) - len(end) >= 3]
    for q in list(out):
        k = next((i for i in range(len(q) - 1, -1, -1) if q[i] in 'aouäöüi' or (q[i] == 'e' and i < len(q) - 2)), -1)
        if k > 0 and q[k] == 'u' and q[k - 1] == 'a':
            k -= 1
        if k >= 0 and q[k] in UMLAUT:
            out.append(q[:k] + UMLAUT[q[k]] + q[k + 1:])
    return out


def cut(word: str, parts: list[str]) -> list[str]:
    """Where the parts stand in the word: Zustand + -ig in zuständig → zuständ=Zustand, -ig. A linking sound
    the template leaves out is added (Hochzeit + Torte → Hochzeit, -s-, Torte). [] when they do not spell the word."""
    low = word.lower()

    def rest(k: int, at: int) -> list[str] | None:
        if k == len(parts):
            return [] if at == len(low) else None
        part, after = parts[k], parts[k + 1] if k + 1 < len(parts) else None
        for s in spellings(part, after, word[0].isupper()):
            if not low.startswith(s, at) or (part == '-en' and s == 'n' and low[at - 1] not in 'lr'):
                continue  # begrenzen is grenz + en, not Grenze + n
            affix = part.startswith('-') or part.endswith('-')
            token = part.replace(part.strip('-'), s) if affix else part if s == part.lower() else f'{s}={part}'
            tail = rest(k + 1, at + len(s))
            if tail is not None:
                return [token, *tail]
            if after is None and word[0].islower() and not affix:  # betonen: be- + Ton, the ending left out
                if low[at + len(s):] == 'en' or (low[at + len(s):] == 'n' and s[-1] in 'lr'):
                    return [token, f'-{low[at + len(s):]}']
                if s[-1] == 'e' and low[at + len(s):] == 'n':
                    return [f'{s[:-1]}={part}', '-en']
            if after and not part.endswith('-') and not after.startswith('-'):
                for link in LINKING:
                    if low.startswith(link, at + len(s)):
                        tail = rest(k + 1, at + len(s) + len(link))
                        if tail is not None:
                            return [token, f'-{link}-', *tail]
        return None

    return rest(0, 0) or []


def pieces(d: dict) -> tuple[list[str], str]:
    """What the word is made of, one level deep, as its etymology says: zuständ=Zustand, -ig;
    or else the one word it was made from (Ersatz: ersetzen)."""
    word = d['word']
    came_from = ''
    for t in d.get('etymology_templates', []):
        parts, kind = template_parts(t)
        if kind == 'built' and len(parts) > 1:
            if parts[-1].endswith('-'):  # immer + dar-
                parts[-1] = parts[-1].strip('-')
            found = cut(word, parts)
            if found:
                # Redensart: Reden + -s + Art, a linking sound written like a suffix
                return [f'{p}-' if p[1:] in LINKING and p[0] == '-' and nxt[:1] not in ('', '-') else p
                        for p, nxt in zip(found, found[1:] + [''])], ''
        elif kind == 'from' and len(parts) == 1 and parts[0].lower() != word.lower() and not came_from:
            came_from = parts[0]
    return [], came_from


def from_verb(noun: str, verb: list[str]) -> list[str]:
    """A noun made from a prefix verb keeps the prefix, whatever happens to the vowel: er-, setzen → Ersatz: er-, satz=setzen."""
    if len(verb) != 2 or verb[1].startswith('-') or not noun[0].isupper():
        return []
    prefix, base = verb[0].strip('-').lower(), verb[1]
    rest = noun[len(prefix):].lower()
    if '=' in prefix or '=' in base or not noun.lower().startswith(prefix) or len(rest) < 3:
        return []
    return [f'{prefix}-', base if rest == base.lower() else f'{rest}={base}']


def head_forms(d: dict, tag: str, without: tuple = (), table: tuple = ()) -> list[str]:
    """Forms from the headword line carrying `tag`; else, when `table` is given, from the
    declension table: the forms carrying every tag in it (Herz has no headword forms)."""
    out = []
    for f in d.get('forms', []):
        tags = f.get('tags', [])
        if f.get('source') or tag not in tags or any(w in tags for w in without):
            continue
        if f['form'] not in out and f['form'] != '-':
            out.append(f['form'])
    if not out and table:
        for f in d.get('forms', []):
            if f.get('source') == 'declension' and set(table) <= set(f.get('tags', [])) and f['form'] not in out:
                out.append(f['form'])
    return out


def expansion(d: dict, names: tuple) -> str:
    for h in d.get('head_templates', []):
        if h.get('name') in names:
            return h.get('expansion', '')
    return ''


def template_genders(d: dict) -> list[str]:
    """Genders from de-noun's first argument: m[Germany]:n[Austria],s,s → m, n. Genders marked
    rare or dated are left out; p (plural only) becomes pl."""
    out = []
    for h in d.get('head_templates', []):
        if h.get('name') != 'de-noun':
            continue
        arg = h.get('args', {}).get('1', '')
        spec = re.split(r',(?![^\[]*\])', arg)[0]
        for g in re.split(r':(?![^\[]*\])', spec):
            q = re.search(r'\[([^\]]*)\]', g)
            if q and re.search(r'\b(rare|obsolete|archaic|dated|nonstandard)\b', q.group(1)):
                continue
            c = g[:1]
            c = 'pl' if c == 'p' else c
            if c in ('m', 'f', 'n', 'pl') and c not in out:
                out.append(c)
    return out


def noun_info(d: dict):
    exp = expansion(d, ('de-noun', 'de-proper noun')) or next((h.get('expansion', '') for h in d.get('head_templates', []) if GENDER.match(h.get('expansion', ''))), '')
    m = GENDER.match(exp)
    genders = template_genders(d) or (list(dict.fromkeys(m.group(1).split(' or '))) if m else [])
    gender = '|'.join(genders)
    # Adjectival nouns list "der Angestellten" too: keep the forms without an article.
    gen = [f for f in head_forms(d, 'genitive', (), ('genitive', 'singular')) if ' ' not in f]
    pl = [f for f in head_forms(d, 'plural', ('diminutive',), ('nominative', 'plural')) if ' ' not in f]
    if not pl and re.search(r'\bno plural\b|\bsingular only\b|\buncountable\b', exp):
        pl = ['-']
    flags = []
    # n-Deklination says weak ("weak", "weak or mixed"); "mixed" alone is der See / der Staat.
    if re.search(r'\bweak\b', exp.split('genitive')[0]):
        flags.append('weak')
    if 'adjectival' in exp:
        flags.append('adj')
    return gender, f"{'/'.join(gen)}|{'/'.join(pl)}", flags


def verb_info(d: dict):
    exp = expansion(d, ('de-verb', 'de-verb-weak', 'de-verb-strong', 'de-verb-irregular'))
    pres = head_forms(d, 'third-person', ('subjunctive', 'past'))
    past = head_forms(d, 'past', ('participle', 'subjunctive'))
    pp = head_forms(d, 'participle', ('present',))
    aux = head_forms(d, 'auxiliary')
    flags = []
    if pres and ' ' in pres[0]:
        flags.append('sep')
    if re.search(r'\bstrong\b', exp):
        flags.append('st')
    if re.search(r'\birregular\b|\bmixed\b|\bpreterite-present\b', exp):
        flags.append('irr')
    inf = '|'.join(['/'.join(pres[:1]), '/'.join(past[:2]), '/'.join(pp[:2]), '/'.join(aux)])
    return inf, flags


def adj_info(d: dict):
    comp = head_forms(d, 'comparative')
    sup = head_forms(d, 'superlative')
    if not comp and not sup:
        return ''
    return f"{'/'.join(comp[:2])}|{'/'.join(sup[:2])}"


def table_forms(d: dict) -> set[str]:
    """Single-word inflected forms. From "kommt an" the verb part, from "am größten" the adjective."""
    out = set()
    for f in d.get('forms', []):
        tags = f.get('tags', [])
        if 'table-tags' in tags or 'inflection-template' in tags or 'auxiliary' in tags:
            continue
        ws = f['form'].split()
        if len(ws) == 2 and ws[0] == 'am':
            ws = ws[1:]
        # "kommt an" is left out: kommt belongs to kommen, and the reader rejoins the prefix.
        if len(ws) == 1 and WORD.match(ws[0]) and len(ws[0]) > 1:
            out.add(ws[0])
    return out


def site_words() -> set[str]:
    """Single words the site's German lists use, kept whatever their frequency: text: '…', noun('…', …),
    and the lines of focus/ (Sozial+ver+sicher+ung｜…)."""
    out = set()
    for p in (ROOT / 'src/languages/de').rglob('*.ts'):
        if p.name.endswith('.test.ts') or p.name in ('dictGlosses.ts', 'loanRoots.ts'):
            continue
        text = p.read_text(encoding='utf-8')
        found = re.findall(r"\btext: '([^' ]+)'", text) + re.findall(r"\b[a-z]\w*\('([^' ]{3,})', '", text)
        found += [re.sub(r'[+|]', '', w.split('=')[0]) for w in re.findall(r'^(?:sich )?([^｜\s]+)｜', text, re.M)]
        out.update(w for w in found if WORD.match(w))
    return out


def news_words() -> set[str]:
    lines = (ROOT / 'scripts' / 'de_news_words.txt').read_text(encoding='utf-8').splitlines()
    return {l for l in lines if l and not l.startswith('#')}


def main(src: Path, freq_path: Path, out_dir: Path) -> None:
    in_news = news_words()
    freq: dict[str, int] = {}
    for line in freq_path.read_text(encoding='utf-8').splitlines():
        w, _, c = line.rpartition(' ')
        if w and c.isdigit():
            freq.setdefault(w, int(c))

    entries = []  # (lemma, pos, gender, inflection, ipa, senses, etym, flags, pieces)
    came_from: dict[int, str] = {}  # index in entries → the verb the noun was made from
    verbs: dict[str, list[str]] = {}  # verb → its pieces
    forms_of: dict[str, set[str]] = defaultdict(set)  # lemma → its inflected forms
    form_entries: dict[str, set[str]] = defaultdict(set)  # form → lemmas, from form-of entries
    with src.open(encoding='utf-8') as fh:
        for line in fh:
            d = json.loads(line)
            if d.get('lang_code') != 'de':
                continue
            word, pos = d.get('word', ''), d.get('pos')
            if not WORD.match(word) or pos not in POS:
                continue
            # AN, ARD, Lange: abbreviations and names only where the news use them
            if (pos == 'name' or word.isupper() and len(word) > 1) and word not in in_news:
                continue
            senses = d.get('senses', [])
            infl = [s for s in senses if is_inflection(s)]
            # Participles (gekocht) and old spellings (gewußt) are forms, even with a sense of their own.
            if infl and (len(infl) * 2 >= len(senses) or pos == 'verb'):
                for s in infl:
                    form_entries[word].update(base_words(s))
                continue
            glosses = senses_of(d)
            if not glosses:
                continue
            gender, inf, flags = '', '', []
            if pos == 'noun':
                gender, inf, flags = noun_info(d)
                if not gender:  # Drogen, Träume: a plural with a sense line of its own
                    continue
            elif pos == 'verb':
                inf, flags = verb_info(d)
            elif pos == 'adj':
                inf = adj_info(d)
            inf = CORRECTIONS.get((word, POS[pos]), inf)
            forms_of[word] |= table_forms(d) - {word}
            built, source = pieces(d)
            if pos == 'verb' and built:
                verbs.setdefault(word, built)
            if source and not built:
                came_from[len(entries)] = source
            entries.append((word, POS[pos], gender, inf, pick_ipa(d.get('sounds', [])), glosses, etymology(d), flags, built))

    for k, source in came_from.items():
        entries[k][8].extend(from_verb(entries[k][0], verbs.get(source, [])))

    # How many lemmas claim each lowercase form, so a shared form (die, sein) is split between them.
    claims: dict[str, int] = defaultdict(int)
    for lemma, fs in forms_of.items():
        for f in {x.lower() for x in fs} | {lemma.lower()}:
            claims[f] += 1
    lowercase_lemmas = {e[0] for e in entries if e[0][0].islower()}
    score: dict[str, float] = {}
    for lemma in {e[0] for e in entries}:
        own = lemma.lower()
        s = freq.get(own, 0) / claims.get(own, 1)
        # The list is lowercase: "aber" is mostly the conjunction, not the noun das Aber.
        if lemma[0].isupper() and own in lowercase_lemmas:
            s *= 0.2
        s += sum(freq.get(f, 0) / claims[f] for f in {x.lower() for x in forms_of[lemma]} - {own})
        score[lemma] = s
    keep_site = site_words()
    ranked = sorted((l for l in score if score[l] > 0), key=lambda l: (-score[l], l))
    chosen = set(ranked[:MAX_LEMMAS]) | ((keep_site | in_news) & set(score))
    rank = {l: k + 1 for k, l in enumerate(ranked)}
    # Words the chosen ones are made of, however rare: Körperchen for Blutkörperchen.
    parts_of: dict[str, set[str]] = defaultdict(set)
    for e in entries:
        parts_of[e[0]] |= {p.split('=')[-1] for p in e[8] if not p.startswith('-') and not p.endswith('-')} & score.keys()
    todo = set(chosen)
    while todo:
        todo = set().union(*(parts_of[l] for l in todo)) - chosen
        chosen |= todo

    rows = [e for e in entries if e[0] in chosen]
    rows.sort(key=lambda e: (rank.get(e[0], 10 ** 7), e[0]))
    out_dir.mkdir(parents=True, exist_ok=True)
    with (out_dir / 'de-dict.tsv').open('w', encoding='utf-8') as out:
        for lemma, pos, gender, inf, ipa, glosses, etym, flags, built in rows:
            out.write('\t'.join([lemma, pos, gender, inf, ipa, '；'.join(glosses), etym, ','.join(flags), str(rank.get(lemma, '')), '|'.join(built)]) + '\n')

    # Running text → dictionary form, for the forms people actually meet.
    lemmas_of: dict[str, set[str]] = defaultdict(set)
    for lemma in chosen:
        for f in forms_of.get(lemma, ()):
            lemmas_of[f].add(lemma)
    for f, ls in form_entries.items():
        lemmas_of[f] |= ls & chosen
    with (out_dir / 'de-forms.tsv').open('w', encoding='utf-8') as out:
        for f in sorted(lemmas_of):
            ls = sorted(lemmas_of[f] - {f}, key=lambda l: (rank.get(l, 10 ** 7), l))
            if ls and f.lower() in freq:
                out.write(f'{f}\t{"|".join(ls)}\n')

    missing = sorted(keep_site - set(score))
    print(f'{len(rows)} entries, {len(chosen)} lemmas; site words not in Wiktionary: {len(missing)}', file=sys.stderr)
    if missing:
        print(' '.join(missing), file=sys.stderr)


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]))
