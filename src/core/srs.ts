/**
 * Spaced repetition for the word cards, close to Anki's default scheduler
 * (SM-2): four answer buttons, learning steps of 1 and 10 minutes, review
 * intervals that grow by the card's ease, and days that start at 4 a.m.
 * The state lives on the card itself (`Card.srs`), so it syncs with it.
 */

export type Grade = 1 | 2 | 3 | 4;

export const GRADE_LABEL: Record<Grade, string> = { 1: '重來', 2: '困難', 3: '良好', 4: '簡單' };

export interface Srs {
  /** `learning` covers both first-time learning and relearning after a lapse. */
  state: 'learning' | 'review';
  /** Index into the learning (or relearning) steps. */
  step: number;
  /** Review interval in days; 0 until the card first graduates. */
  interval: number;
  /** Interval multiplier for 良好, 2.5 to start, never below 1.3. */
  ease: number;
  /** When the card is next shown, ms since epoch. */
  due: number;
  reps: number;
  lapses: number;
  /** When the card was first studied: counts against the day's new-card limit. */
  first: number;
}

const MIN = 60_000;
const DAY = 86_400_000;
export const LEARN_STEPS = [1 * MIN, 10 * MIN];
export const RELEARN_STEPS = [10 * MIN];
/** Learning cards due this soon may be shown early when nothing else is left. */
export const LEARN_AHEAD = 20 * MIN;
const START_EASE = 2.5;
const MIN_EASE = 1.3;
/** A new day starts at this local hour, so a late-night session still counts as today. */
const DAY_START_HOUR = 4;

/** The start of the study day `now` falls in (local time, 4 a.m.). */
export function dayStart(now: number): number {
  const d = new Date(now);
  d.setHours(DAY_START_HOUR, 0, 0, 0);
  if (d.getTime() > now) d.setDate(d.getDate() - 1);
  return d.getTime();
}

/** Due at the start of the study day `days` days after today's. */
function inDays(now: number, days: number): number {
  const d = new Date(dayStart(now));
  d.setDate(d.getDate() + days);
  return d.getTime();
}

const relearning = (s: Srs) => s.interval > 0;

/** What Anki knows about one card (its `type`: 0 new, 1 learning, 2 review, 3 relearning). */
export interface AnkiProgress {
  type: number;
  /** In days. */
  interval: number;
  /** Ease factor in permille: 2500. */
  factor: number;
  reps: number;
  lapses: number;
  /** When it was first and last answered. */
  first: number;
  last: number;
}

/** Progress made in Anki, to go on with here; undefined for a card never studied there. */
export function fromAnki(a: AnkiProgress): Srs | undefined {
  if (!a.type) return undefined;
  const rest = { step: 0, ease: a.factor >= MIN_EASE * 1000 ? a.factor / 1000 : START_EASE, reps: a.reps, lapses: a.lapses, first: a.first };
  if (a.type === 2 && a.interval > 0) return { ...rest, state: 'review', interval: a.interval, due: inDays(a.last, a.interval) };
  const again = a.type === 3;
  return { ...rest, state: 'learning', interval: again ? Math.max(1, a.interval) : 0, due: a.last + (again ? RELEARN_STEPS : LEARN_STEPS)[0] };
}

/** The study day a card was last answered, as far as its state tells. */
export function lastStudied(s: Srs): number {
  if (s.state === 'learning') return dayStart(s.due - RELEARN_STEPS[0]);
  return inDays(s.due, -s.interval);
}

/** The card's state after answering `grade` at `now`. `undefined` is a new card. */
export function answer(prev: Srs | undefined, grade: Grade, now: number): Srs {
  const s: Srs = prev
    ? { ...prev, reps: prev.reps + 1 }
    : { state: 'learning', step: 0, interval: 0, ease: START_EASE, due: now, reps: 1, lapses: 0, first: now };

  if (s.state === 'learning') {
    const steps = relearning(s) ? RELEARN_STEPS : LEARN_STEPS;
    const step = Math.min(s.step, steps.length - 1);
    const graduate = (interval: number): Srs => ({ ...s, state: 'review', step: 0, interval, due: inDays(now, interval) });
    switch (grade) {
      case 1:
        return { ...s, step: 0, due: now + steps[0] };
      case 2: {
        // Anki: on the first step, halfway between the first two; later, repeat the step.
        const wait = step === 0 && steps.length > 1 ? (steps[0] + steps[1]) / 2 : steps[step];
        return { ...s, step, due: now + wait };
      }
      case 3:
        return step + 1 < steps.length ? { ...s, step: step + 1, due: now + steps[step + 1] } : graduate(relearning(s) ? s.interval : 1);
      case 4:
        return graduate(relearning(s) ? s.interval + 1 : 4);
    }
  }

  const ivl = s.interval;
  switch (grade) {
    case 1:
      return { ...s, state: 'learning', step: 0, lapses: s.lapses + 1, ease: Math.max(MIN_EASE, s.ease - 0.2), interval: 1, due: now + RELEARN_STEPS[0] };
    case 2: {
      const interval = Math.max(ivl + 1, Math.round(ivl * 1.2));
      return { ...s, ease: Math.max(MIN_EASE, s.ease - 0.15), interval, due: inDays(now, interval) };
    }
    case 3: {
      const interval = Math.max(ivl + 1, Math.round(ivl * s.ease));
      return { ...s, interval, due: inDays(now, interval) };
    }
    case 4: {
      const interval = Math.max(ivl + 2, Math.round(ivl * s.ease * 1.3));
      return { ...s, ease: s.ease + 0.15, interval, due: inDays(now, interval) };
    }
  }
}

/** A wait as a short label for the answer buttons: 1 分, 10 分, 1 天, 3 個月. */
export function formatWait(ms: number): string {
  const m = Math.max(1, Math.round(ms / MIN));
  if (m < 60) return `${m} 分`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} 小時`;
  const d = Math.max(1, Math.round(ms / DAY));
  if (d < 30) return `${d} 天`;
  if (d < 365) return `${Math.round(d / 30)} 個月`;
  return `${(d / 365).toFixed(1).replace(/\.0$/, '')} 年`;
}

/** What each button would do, as a label. Day intervals count whole days, not hours until 4 a.m. */
export function previews(s: Srs | undefined, now: number): Record<Grade, string> {
  const out = {} as Record<Grade, string>;
  for (const g of [1, 2, 3, 4] as Grade[]) {
    const next = answer(s, g, now);
    out[g] = next.state === 'review' ? formatWait(next.interval * DAY) : formatWait(next.due - now);
  }
  return out;
}

export interface Schedulable {
  id: string;
  createdAt: number;
  srs?: Srs;
}

export interface Queue<T> {
  /** The card to show now, or undefined when the day's work is done. */
  next?: T;
  /** Never-studied cards that may still be introduced today. */
  newCount: number;
  learningCount: number;
  reviewCount: number;
  /** When the next learning card comes due, if any is waiting. */
  nextDue?: number;
}

/**
 * What to study now: cards that are due (oldest due first), then new cards up
 * to the day's limit (oldest added first), then learning cards due within
 * LEARN_AHEAD so a session can finish without waiting out the last steps.
 * `cards` can be some of them; the day's new cards are still counted over all.
 */
export function queue<T extends Schedulable>(all: T[], now: number, newPerDay: number, cards: T[] = all): Queue<T> {
  const today = dayStart(now);
  const startedToday = all.filter((c) => c.srs && c.srs.first >= today).length;
  const fresh = cards.filter((c) => !c.srs).sort((a, b) => a.createdAt - b.createdAt);
  const newLeft = Math.max(0, Math.min(fresh.length, newPerDay - startedToday));
  const due = cards.filter((c) => c.srs && c.srs.due <= now).sort((a, b) => a.srs!.due - b.srs!.due);
  const learning = cards.filter((c) => c.srs?.state === 'learning').sort((a, b) => a.srs!.due - b.srs!.due);
  const ahead = learning.find((c) => c.srs!.due <= now + LEARN_AHEAD);
  return {
    next: due[0] ?? (newLeft ? fresh[0] : undefined) ?? ahead,
    newCount: newLeft,
    learningCount: learning.length,
    reviewCount: due.filter((c) => c.srs!.state === 'review').length,
    nextDue: learning[0]?.srs!.due,
  };
}

/** A short status for the card list: 新卡, 學習中, 今天, 明天, 12/24. */
export function statusLabel(s: Srs | undefined, now: number): string {
  if (!s) return '新卡';
  if (s.state === 'learning') return '學習中';
  const days = Math.round((dayStart(s.due) - dayStart(now)) / DAY);
  if (days <= 0) return '今天複習';
  if (days === 1) return '明天複習';
  const d = new Date(s.due);
  return `${d.getMonth() + 1}/${d.getDate()} 複習`;
}
