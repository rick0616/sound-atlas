/**
 * Is a word worth learning? Judged by how often it turns up in the news (tagesschau.de
 * reports of 2018–2023) and in speech (film subtitles); numbers from scripts/build_de_freq.py.
 * News words are rare in films and the other way round, so the better of the two counts.
 */
import { sameSpelling, type Entry } from './breakdown';
import { deSite, moreOf, type Often } from './more';

/** Reports the numbers were counted in. */
export const REPORTS = 21847;

/**
 * From must-know to skip. Words both sources hardly have are not all rare: `work` is one needed at work or
 * in daily life, `talk` one of the spoken words, which subtitles tone down.
 */
export type Level = 'basic' | 'first' | 'good' | 'read' | 'rare' | 'work' | 'talk' | 'plain';

export const LEVELS: Record<Level, { label: string; advice: string }> = {
  basic: { label: '基礎字', advice: '最常用的一千字之一，多半早就會了。' },
  first: { label: '優先背', advice: '很常見，先背這種。' },
  good: { label: '值得背', advice: '常見，B2～C1 該會。' },
  work: { label: '值得背', advice: '新聞和影集少見，但工作或生活上用得到。' },
  talk: { label: '口語字', advice: '新聞和字幕少見，但聊天常聽到。先求聽得懂，要不要用看場合。' },
  plain: { label: '看懂就好', advice: '不常見，不過拆開就懂，不用特別背。' },
  read: { label: '看懂就好', advice: '不算常見，讀到時看得懂就好。' },
  rare: { label: '少見', advice: '新聞和影集都很少見，可以先跳過，除非你剛好用得到。' },
};

/** Neither reports nor films have much of an office or a street in them: `work`, like the words of the workplace lists. */
export const NEEDED = new Set(`
  Reklamation reklamieren beanstanden Anregung Erörterung abweichend Widerruf widerrufen Weigerung heraussuchen empfehlenswert Praktikum Praktikant Absolvent
  Eintrag Eingabe Übergabe Abnahme Übersicht Überschrift Abschrift Anschrift Tagung Honorar Vorschuss entnehmen verrechnen ausschreiben einschreiben
  leistungsfähig funktionsfähig anspruchsvoll planmäßig Relevanz aushelfen aufschieben hinterfragen umdenken Einsicht umtauschen vorbestellen
  Zwischenstand Kundenbetreuung Vertragsabschluss Brötchen Bäckerei Umzug Anfahrt Abfahrt Ausfahrt Einfahrt Zufahrt Durchgang entsorgen verpacken
`.trim().split(/\s+/));

/** Best first, for sorting. */
const ORDER: Level[] = ['basic', 'first', 'good', 'work', 'talk', 'read', 'plain', 'rare'];

export interface Worth extends Often {
  level: Level;
  /** Other words are spelled the same and counted together with this one: der / das Verdienst. */
  shared?: boolean;
}

export function levelOf({ reports, rank }: Often): 'basic' | 'first' | 'good' | 'read' | 'rare' {
  const said = rank || Infinity;
  if (said <= 1000) return 'basic';
  // One report in 50, 200, 1,000.
  if (reports >= 440 || said <= 2500) return 'first';
  if (reports >= 110 || said <= 6000) return 'good';
  if (reports >= 22 || said <= 15000) return 'read';
  return 'rare';
}

/** Undefined while the numbers are not loaded, and for the few words nobody counted. */
export function worthOf(e: Entry): Worth | undefined {
  const often = deSite.now()?.often.get(e.w.text);
  const work = e.focus?.area === 'work' || NEEDED.has(e.w.text);
  if (!often) return undefined;
  const level = levelOf(often);
  const seldom = level === 'read' || level === 'rare';
  return {
    ...often,
    level: seldom && work ? 'work' : seldom && e.focus?.area === 'talk' ? 'talk' : seldom && e.focus?.clarity === 3 ? 'plain' : level,
    ...(sameSpelling(e).some((x) => x !== e && x.w.text === e.w.text) ? { shared: true } : {}),
  };
}

/** For a word only the dictionary has; not for names, which nobody learns by how common they are. */
export function dictWorth(lemma: string, pos: string | undefined): Worth | undefined {
  const often = pos === '專有名詞' ? undefined : moreOf(lemma, pos)?.often;
  return often && { ...often, level: levelOf(often) };
}

/** 「約每 55 篇有 1 篇」 */
export function inNews(reports: number): string {
  if (!reports) return '沒出現';
  const every = Math.round(REPORTS / reports);
  if (every <= 1) return '幾乎每篇都有';
  return `約每 ${(every < 100 ? every : Math.round(every / 10) * 10).toLocaleString('en-US')} 篇有 1 篇`;
}

/** 「常用（第 4,936 名）」 */
export function inSpeech(rank: number): string {
  if (!rank) return '幾乎沒有';
  const how = rank <= 2500 ? '很常用' : rank <= 6000 ? '常用' : rank <= 15000 ? '偶爾用' : '少用';
  return `${how}（第 ${rank.toLocaleString('en-US')} 名）`;
}

/** Most worth learning first: by level, then by how often in the news. */
export const byWorth = (a: Entry, b: Entry): number => {
  const [x, y] = [worthOf(a), worthOf(b)];
  const at = (w?: Worth) => (w ? ORDER.indexOf(w.level) : ORDER.length);
  return at(x) - at(y) || (y?.reports ?? 0) - (x?.reports ?? 0) || (x?.rank || Infinity) - (y?.rank || Infinity) || 0;
};
