/** How often a word is used and whether it is worth learning (worth.ts), as a tag and as a line. */
import type { Entry } from './breakdown';
import { deSite, useOnce } from './more';
import { inNews, inSpeech, LEVELS, worthOf, type Worth } from './worth';

const facts = (w: Worth) => `新聞：${inNews(w.reports)}・日常對話：${inSpeech(w.rank)}`;

export function WorthTag({ worth }: { worth?: Worth }) {
  return worth ? <span className={`de-worth-tag w-${worth.level}`} title={`${LEVELS[worth.level].advice}${facts(worth)}`}>{LEVELS[worth.level].label}</span> : null;
}

/** 優先背 很常見，先背這種。 新聞：約每 6 篇有 1 篇・日常對話：常用（第 4,936 名） */
export function WorthLine({ worth }: { worth?: Worth }) {
  return worth ? (
    <p className="de-worth">
      <WorthTag worth={worth} /> {LEVELS[worth.level].advice}
      <span className="muted small">{facts(worth)}{worth.shared ? '（同拼法的字一起算）' : ''}</span>
    </p>
  ) : null;
}

/** The same for a word of the site's lists, once its numbers are there. */
export function EntryWorth({ e, tag }: { e: Entry; tag?: boolean }) {
  useOnce(deSite);
  return tag ? <WorthTag worth={worthOf(e)} /> : <WorthLine worth={worthOf(e)} />;
}
