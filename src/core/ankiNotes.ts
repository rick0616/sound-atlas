/**
 * Reading Anki notes back: the text files Anki exports (「純文字筆記」), and what
 * is in a note's fields, whether the note came from this site (`cardFields`,
 * `toAnkiTSV` in cards.ts) or from a deck of the learner's own. ankiImport.ts
 * makes cards of them.
 */
import { ANKI_FIELDS } from './cards';
import type { Srs } from './srs';
import { topicsFromTags } from './topics';

/** One Anki note as read: its fields are HTML. */
export interface RawNote {
  /** Note type; '' when the file does not say. */
  type: string;
  /** Field names, which text files do not have. */
  names?: string[];
  fields: string[];
  tags: string[];
  srs?: Srs;
  /** From a file exported without HTML. */
  plain?: boolean;
}

/** What a note says about its word, as plain text. */
export interface AnkiWord {
  /** The front: 학교, die Erfahrung. */
  word: string;
  sense?: string;
  pron?: string;
  roman?: string;
  pos?: string;
  meaning: string;
  definition?: string;
  memo?: string;
  writing?: string;
  etymology?: string;
  related?: string[];
  sentence?: string;
  /** The word as it stands in the sentence, where Anki has it in bold. */
  form?: string;
  translation?: string;
  source?: string;
  tags: string[];
  /** What the tags say it is about. */
  topics?: string[];
  srs?: Srs;
  /** Sent to Anki from this site. */
  own?: boolean;
}

/** Notes of one type, whose fields the learner matches to a card's. */
export interface NoteGroup {
  type: string;
  names?: string[];
  notes: RawNote[];
}

export interface AnkiNotes {
  own: AnkiWord[];
  groups: NoteGroup[];
  /** Notes from this site that lost their layout: exported without HTML. */
  unread: number;
}

// ------------------------------------------------------------------ text

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const decode = (s: string) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => {
  if (name) return NAMED[name] ?? (typeof DOMParser === 'undefined' ? all : new DOMParser().parseFromString(all, 'text/html').documentElement.textContent ?? all);
  const code = parseInt(hex ?? dec, hex ? 16 : 10);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});

/** The text of an Anki field: tags, sounds and pictures left out, cloze deletions filled in, one line per block. */
export function fieldText(html = ''): string {
  return decode(
    html
      .replace(/\s*[\r\n]+\s*/g, ' ')
      .replace(/<(style|script|rt|rp)\b.*?<\/\1>/gi, '')
      .replace(/\[(?:sound|anki):[^\]]*\]/g, '')
      .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, '$1')
      .replace(/<br\b[^>]*>|<\/?(?:div|p|li|ul|ol|tr|table|h\d|hr|blockquote)\b[^>]*>/gi, '\n')
      .replace(/<\/?[a-z!][^>]*>/gi, ''),
  ).replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
}

const oneLine = (html?: string, join = ' ') => fieldText(html).split('\n').join(join);

/** Anki's furigana, with a space in front of the 漢字 it belongs to: 水を 飲[の]む. */
const FURIGANA = / ?([\u3400-\u9fff々〆ヶ]+)\[([ぁ-ゖァ-ヺー]+)[^\]]*\]/g;
const written = (s: string) => s.replace(FURIGANA, '$1');
const reading = (s: string) => s.replace(FURIGANA, '$2');

/** What is in bold, when that is one word of the sentence. */
function boldForm(html = ''): string | undefined {
  const bold = new Set([...html.matchAll(/<(b|strong)\b[^>]*>(.*?)<\/\1>/gi)].map((m) => written(oneLine(m[2]))).filter(Boolean));
  const [form] = bold;
  return bold.size === 1 && form.length < written(oneLine(html)).length ? form : undefined;
}

// ------------------------------------------------------------------ notes from this site

type OwnFields = Partial<Record<(typeof ANKI_FIELDS)[number], string>>;

/** The fields of a note `toAnkiTSV` made: Front and Back, told apart by their layout. */
function fromBasic([front = '', back = '']: string[], tagged: boolean): OwnFields | undefined {
  const word = /^<div[^>]*font-size:\s*2em[^>]*>(.*?)<\/div>(.*)$/is.exec(front);
  if (!word || !(tagged || /^(?:<div>(?:\[|<b>|詞源：|聯想：)|$)/.test(back))) return undefined;
  const part = (re: RegExp) => re.exec(back)?.[1];
  return {
    Word: word[1],
    Sentence: word[2],
    Pronunciation: part(/^<div>(\[.*?)<\/div>/is),
    Meaning: part(/<div><b>(.*?)<\/b><\/div>/is),
    Etymology: part(/<div>詞源：(.*?)<\/div>/is),
    Related: part(/<div>聯想：(.*?)<\/div>/is),
    Translation: part(/<div style="[^"]*(?:#777|119, ?119, ?119)[^"]*">(.*?)<\/div>/is),
    Source: part(/<div style="[^"]*(?:#999|153, ?153, ?153)[^"]*">(.*?)<\/div>/is),
  };
}

const TAG = 'sound-atlas';

/** The fields of a note this site made, 'unread' when they cannot be told apart, undefined for any other note. */
function ownFields(n: RawNote): OwnFields | 'unread' | undefined {
  const tagged = n.tags.includes(TAG);
  const byOrder = () => Object.fromEntries(ANKI_FIELDS.map((f, k) => [f, n.fields[k]])) as OwnFields;
  if (n.names) {
    const at = (f: string) => n.names!.indexOf(f);
    if (ANKI_FIELDS.every((f) => at(f) >= 0)) return Object.fromEntries(ANKI_FIELDS.map((f) => [f, n.fields[at(f)]])) as OwnFields;
    return fromBasic(n.fields, tagged);
  }
  const basic = fromBasic(n.fields, tagged);
  if (basic) return basic;
  if (!tagged) return /^\[.*\] <span class="?rm\b/.test(n.fields[1] ?? '') && n.fields.length >= ANKI_FIELDS.length ? byOrder() : undefined;
  if (n.plain && !n.fields.slice(2).some(Boolean)) return 'unread';
  return n.fields.length >= ANKI_FIELDS.length ? byOrder() : undefined;
}

function ownWord(f: OwnFields, n: RawNote): AnkiWord {
  // Built by cardFields: word （sense）, [pron] roman, 〔pos〕meaning + 解釋 + 記憶救星, 漢字 + etymology.
  const [, word, sense] = /^(.*\S) （([^）]*)）$/.exec(oneLine(f.Word)) ?? [, oneLine(f.Word)];
  const [, pron, roman] = /^\[(.*)\] ?(.*)$/.exec(oneLine(f.Pronunciation)) ?? [];
  const [head, ...memo] = fieldText(f.Meaning).split(/\n?記憶救星：/);
  const [, pos, meaning, definition] = /^(?:〔([^〕]*)〕)?(.*?)(?:(?:^|\n)解釋：([^\n]*))?$/s.exec(head)!;
  const hj = /^\s*<span class="?hj"?>(.*?)<\/span>(.*)$/is.exec(f.Etymology ?? '');
  const etymology = oneLine(hj ? hj[2] : f.Etymology);
  const text = {
    sense, pron, roman, pos, definition,
    memo: memo.join('記憶救星：'),
    writing: oneLine(hj?.[1]), etymology,
    sentence: oneLine(f.Sentence), form: boldForm(f.Sentence),
    translation: oneLine(f.Translation), source: oneLine(f.Source),
  };
  const topics = topicsFromTags(n.tags, true);
  return {
    word, meaning: meaning.split('\n').join('；'),
    ...Object.fromEntries(Object.entries(text).filter(([, v]) => v)),
    related: oneLine(f.Related).split('、').filter(Boolean),
    tags: n.tags, ...(topics.length ? { topics } : {}), ...(n.srs ? { srs: n.srs } : {}), own: true,
  };
}

/** Sort notes into those this site made and, by note type, the learner's own. */
export function sortNotes(notes: RawNote[]): AnkiNotes {
  const out: AnkiNotes = { own: [], groups: [], unread: 0 };
  for (const n of notes) {
    const own = ownFields(n);
    if (own === 'unread') out.unread++;
    else if (own) {
      const w = ownWord(own, n);
      if (w.word) out.own.push(w);
    } else {
      const g = out.groups.find((x) => x.type === n.type);
      if (g) g.notes.push(n);
      else out.groups.push({ type: n.type, ...(n.names ? { names: n.names } : {}), notes: [n] });
    }
  }
  return out;
}

// ------------------------------------------------------------------ the learner's own notes

export const ROLES = [
  ['word', '單字'], ['pron', '讀音'], ['meaning', '意思'], ['meaning2', '另一種語言的意思'], ['definition', '原文解釋'], ['sentence', '例句'], ['translation', '例句翻譯'], ['memo', '記憶救星'],
] as const;
export type Role = (typeof ROLES)[number][0];
/** Which field (by position) holds what. */
export type Mapping = Partial<Record<Role, number>>;

export const fieldCount = (g: NoteGroup) => g.names?.length ?? Math.max(0, ...g.notes.map((n) => n.fields.length));

/** Tried in this order, so 例句翻譯 is not taken for an 例句 or a meaning. */
const NAMES: [Role | null, RegExp][] = [
  [null, /audio|sound|image|picture|\bsort|index|\bid$|^#|音檔|圖片|音声|画像/i],
  ['translation', /(?:sentence|example|例句|例文|예문|beispiel).*(?:trans|mean|eng|chin|翻|中|訳|뜻|übersetzung)|(?:trans|mean).*(?:sentence|example)/i],
  ['sentence', /sentence|example|context|例句|例文|예문|beispiel|satz/i],
  ['pron', /reading|kana|furigana|pronun|\bipa\b|romaji|發音|发音|讀音|读音|假名|読み|よみ|발음|aussprache/i],
  ['memo', /mnemonic|memo|hint|記憶|记忆|聯想/i],
  ['definition', /defini|erklärung|erläuterung|解釋|解释|定義|語釈|풀이|정의/i],
  ['meaning', /meaning|defini|gloss|transl|english|chinese|意思|釋義|释义|中文|英文|意味|뜻|bedeutung|übersetzung/i],
  ['word', /word|vocab|expression|term|lemma|korean|hangul|japanese|kanji|german|deutsch|wort|單字|单词|單詞|韓文|日文|德文|漢字|단어|한국어|単語/i],
];

const SCRIPTS: Record<string, RegExp> = { Kore: /[가-힣]/, Jpan: /[ぁ-ゖァ-ヺ]/, Latn: /[a-zäöüß]/i };
const HAN = /[\u3400-\u9fff]/;
const KANA_ONLY = /^[ぁ-ゖァ-ヺー・\s]+$/;

/**
 * A first guess at which field is which, from their names and from what is in
 * them. `lang` is the language being learnt (ko, ja, de); notes with nothing in
 * its script get no word, so a Japanese note type is not taken for Korean cards.
 */
export function guessMapping(g: NoteGroup, lang: string): Mapping {
  const count = fieldCount(g);
  const sample = g.notes.slice(0, 200).map((n) => n.fields.map((f) => oneLine(f)));
  const cols = Array.from({ length: count }, (_, k) => sample.map((r) => r[k]).filter(Boolean));
  const share = (k: number, test: (s: string) => boolean) => (cols[k].length ? cols[k].filter(test).length / cols[k].length : 0);
  /** Field `k` is longer than `w` and has the start of its word in it (먹다 – 밥을 먹었어요): a sentence for it. */
  const holds = (w: number, k: number) => {
    const rows = sample.filter((r) => r[w] && r[k]);
    const start = (s: string) => { const last = written(s).toLowerCase().split(' ').pop()!; return last.slice(0, Math.ceil(last.length / 2)); };
    return rows.filter((r) => r[k].length > r[w].length && written(r[k]).toLowerCase().includes(start(r[w]))).length >= Math.max(1, rows.length / 2);
  };

  const map: Mapping = {};
  const taken = new Set<number>();
  const put = (role: Role, k: number | undefined) => { if (k !== undefined && map[role] === undefined) { map[role] = k; taken.add(k); } };
  const free = () => cols.map((_, k) => k).filter((k) => !taken.has(k) && cols[k].length);
  const script = SCRIPTS[new Intl.Locale(lang).maximize().script ?? ''];
  const foreign = (k: number) => (script ? share(k, (s) => script.test(s)) : 1);
  /** Could hold words of the language; Japanese ones may be all 漢字 (学校), which beside Korean are Chinese. */
  const kanji = lang === 'ja' && !cols.some((_, k) => share(k, (s) => SCRIPTS.Kore.test(s)) >= 0.6);
  const fits = (k: number) => foreign(k) >= 0.2 || (kanji && share(k, (s) => HAN.test(s)) >= 0.5);
  g.names?.forEach((name, k) => {
    const hit = NAMES.find(([, re]) => re.test(name));
    if (!hit) return;
    const [role] = hit;
    if (!role) taken.add(k);
    else if (role === 'meaning' && map.meaning !== undefined) put('meaning2', k);
    else if (role !== 'word' || fits(k)) put(role, k);
  });
  if (map.word === undefined) {
    const own = free().filter((k) => foreign(k) >= 0.6);
    const kana = lang === 'ja' ? own.find((k) => share(k, (s) => KANA_ONLY.test(reading(s))) >= 0.8) : undefined;
    const han = kana === undefined ? undefined : free().find((k) => k < kana && share(k, (s) => HAN.test(s)) >= 0.5);
    put('word', han ?? own.find((k) => !own.some((w) => holds(w, k))) ?? free().find(fits));
    if (han !== undefined) put('pron', kana);
  }
  const { word } = map;
  if (word === undefined) return {};
  put('sentence', free().find((k) => foreign(k) >= 0.6 && holds(word, k)));
  const { sentence = -1 } = map;
  // Beside a Chinese meaning a definition is one in the language itself; alone, it is the meaning.
  if (map.meaning === undefined && map.definition !== undefined && !free().some((k) => (sentence < 0 || k < sentence) && foreign(k) < 0.6 && share(k, (s) => HAN.test(s)) >= 0.5)) {
    map.meaning = map.definition;
    delete map.definition;
  }
  const chinese = (ks: number[]) => ks.find((k) => share(k, (s) => HAN.test(s)) >= 0.5 && foreign(k) < 0.6) ?? ks[0];
  // The meaning stands before the sentence, whose translation follows it.
  put('meaning', chinese(free().filter((k) => k < sentence)) ?? chinese(free()));
  if (free().includes(sentence + 1) && sentence >= 0) put('translation', sentence + 1);
  return map;
}

/** The words in notes of the learner's own, read as the mapping says; notes without a word are left out. */
export function mappedWords(g: NoteGroup, map: Mapping): AnkiWord[] {
  const { word } = map;
  if (word === undefined) return [];
  return g.notes.flatMap((n) => {
    const at = (r: Role) => (map[r] === undefined ? '' : n.fields[map[r]] ?? '');
    const front = oneLine(n.fields[word]);
    if (!front) return [];
    const furigana = reading(front) !== written(front) ? reading(front) : '';
    const topics = topicsFromTags(n.tags, false);
    const text = {
      definition: oneLine(at('definition')),
      pron: reading(oneLine(at('pron'))).replace(/^\[(.*)\]$/, '$1') || furigana,
      memo: fieldText(at('memo')),
      sentence: written(oneLine(at('sentence'))),
      form: boldForm(at('sentence')),
      translation: oneLine(at('translation')),
    };
    return [{
      word: written(front), meaning: [at('meaning'), at('meaning2')].map((f) => oneLine(f, '；')).filter(Boolean).join('；'),
      ...Object.fromEntries(Object.entries(text).filter(([, v]) => v)),
      tags: n.tags, ...(topics.length ? { topics } : {}), ...(n.srs ? { srs: n.srs } : {}),
    }];
  });
}

// ------------------------------------------------------------------ text files

const SEPARATORS: Record<string, string> = { tab: '\t', comma: ',', semicolon: ';', space: ' ', pipe: '|', colon: ':' };

/** Rows of a separated file; a cell in quotes may hold separators, line breaks and doubled quotes. */
function readRows(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let i = 0;
  while (i < text.length) {
    let cell = '';
    if (text[i] === '"') {
      for (i++; i < text.length; i++) {
        if (text[i] !== '"') cell += text[i];
        else if (text[i + 1] === '"') { cell += '"'; i++; } else { i++; break; }
      }
    }
    const from = i;
    while (i < text.length && text[i] !== sep && text[i] !== '\n') i++;
    row.push(cell + text.slice(from, i).replace(/\r$/, ''));
    if (text[i] === sep) {
      i++;
      if (i === text.length) row.push('');
      if (i < text.length) continue;
    }
    i++;
    rows.push(row);
    row = [];
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

/** Notes from a file Anki exported as 純文字筆記 (or 純文字卡片), from `toAnkiTSV`, or from any CSV. */
export function parseAnkiText(file: string): RawNote[] {
  let text = file.replace(/^\ufeff/, '');
  const head: Record<string, string> = {};
  for (let m; (m = /^#([a-z ]+):(.*?)\r?(?:\n|$)/i.exec(text)); text = text.slice(m[0].length)) head[m[1].toLowerCase()] = m[2];
  const named = head.separator?.toLowerCase();
  const first = text.slice(0, text.indexOf('\n') < 0 ? undefined : text.indexOf('\n'));
  const sep = named ? SEPARATORS[named] ?? head.separator[0] : ['\t', ';', ','].find((s) => first.includes(s)) ?? '\t';
  const plain = head.html === 'false';

  const column = (name: string) => (head[`${name} column`] ? Number(head[`${name} column`]) - 1 : -1);
  const at = { type: column('notetype'), tags: column('tags') };
  const special = new Set([at.type, at.tags, column('deck'), column('guid')]);
  const names = head.columns?.split(sep).filter((_, k) => !special.has(k));
  const rows = readRows(text, sep);
  return rows.map((r) => {
    const fields = r.filter((_, k) => !special.has(k));
    return {
      type: r[at.type] ?? head.notetype ?? '',
      ...(names ? { names } : {}),
      fields: plain ? fields.map(escape) : fields,
      tags: `${r[at.tags] ?? ''} ${head.tags ?? ''}`.split(/\s+/).filter(Boolean),
      ...(plain ? { plain } : {}),
    };
  });
}
