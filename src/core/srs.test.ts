import { describe, expect, it } from 'vitest';
import { answer, dayStart, formatWait, LEARN_AHEAD, missed, previews, queue, statusLabel, type Srs } from './srs';

const MIN = 60_000;
const DAY = 86_400_000;
// 2026-03-10 15:00 local time: mid-afternoon, well away from the 4 a.m. day start.
const NOW = new Date(2026, 2, 10, 15, 0).getTime();
const TOMORROW_4AM = new Date(2026, 2, 11, 4, 0).getTime();

describe('study day', () => {
  it('starts at 4 a.m. local time', () => {
    expect(dayStart(NOW)).toBe(new Date(2026, 2, 10, 4, 0).getTime());
    // 2 a.m. still belongs to the previous day
    expect(dayStart(new Date(2026, 2, 11, 2, 0).getTime())).toBe(new Date(2026, 2, 10, 4, 0).getTime());
  });
});

describe('new and learning cards', () => {
  it('walks the 1 and 10 minute steps, then graduates to tomorrow', () => {
    const a = answer(undefined, 3, NOW);
    expect(a).toMatchObject({ state: 'learning', step: 1, reps: 1, first: NOW, due: NOW + 10 * MIN });
    const b = answer(a, 3, NOW + 10 * MIN);
    expect(b).toMatchObject({ state: 'review', interval: 1, due: TOMORROW_4AM, reps: 2 });
  });

  it('重來 goes back to the first step; 困難 on the first step waits halfway', () => {
    expect(answer(undefined, 1, NOW).due).toBe(NOW + MIN);
    expect(answer(undefined, 2, NOW).due).toBe(NOW + 5.5 * MIN);
    const a = answer(undefined, 3, NOW);
    expect(answer(a, 1, NOW)).toMatchObject({ step: 0, due: NOW + MIN });
  });

  it('簡單 graduates a new card straight to 4 days', () => {
    expect(answer(undefined, 4, NOW)).toMatchObject({ state: 'review', interval: 4 });
  });
});

describe('review cards', () => {
  const review: Srs = { state: 'review', step: 0, interval: 10, ease: 2.5, due: NOW, reps: 5, lapses: 0, first: 0 };

  it('grows the interval by the ease', () => {
    expect(answer(review, 3, NOW).interval).toBe(25);
    expect(answer(review, 2, NOW)).toMatchObject({ interval: 12, ease: 2.35 });
    expect(answer(review, 4, NOW)).toMatchObject({ interval: 33, ease: 2.65 });
  });

  it('a lapse relearns for 10 minutes, then comes back tomorrow with a lower ease', () => {
    const lapsed = answer(review, 1, NOW);
    expect(lapsed).toMatchObject({ state: 'learning', lapses: 1, ease: 2.3, interval: 1, due: NOW + 10 * MIN });
    expect(answer(lapsed, 3, NOW + 10 * MIN)).toMatchObject({ state: 'review', interval: 1, due: TOMORROW_4AM });
  });

  it('never lets the ease fall below 1.3', () => {
    expect(answer({ ...review, ease: 1.35 }, 1, NOW).ease).toBe(1.3);
  });
});

describe('a question missed in practice', () => {
  const later: Srs = { state: 'review', step: 0, interval: 30, ease: 2.5, due: NOW + 20 * DAY, reps: 6, lapses: 1, first: 5 };

  it('is asked tomorrow and leaves the new cards of the day alone', () => {
    const s = missed(undefined, NOW);
    expect(s).toMatchObject({ state: 'review', interval: 1, due: TOMORROW_4AM });
    const words = [{ id: 'w', createdAt: 1 }];
    expect(queue([{ id: 'q', createdAt: 0, srs: s }, ...words], NOW, 1)).toMatchObject({ next: words[0], newCount: 1, reviewCount: 0 });
    expect(queue([{ id: 'q', createdAt: 0, srs: s }], TOMORROW_4AM, 1)).toMatchObject({ next: { id: 'q' }, reviewCount: 1 });
    expect(answer(s, 3, TOMORROW_4AM).interval).toBe(3);
  });

  it('comes forward if it was further off, and stays put if it was due anyway', () => {
    expect(missed(later, NOW)).toMatchObject({ interval: 1, due: TOMORROW_4AM, ease: 2.3, lapses: 2, reps: 6, first: 5 });
    const soon = answer(undefined, 1, NOW);
    expect(missed(soon, NOW)).toBe(soon);
  });
});

describe('labels', () => {
  it('formats waits', () => {
    expect(formatWait(MIN)).toBe('1 分');
    expect(formatWait(3 * 60 * MIN)).toBe('3 小時');
    expect(formatWait(4 * DAY)).toBe('4 天');
    expect(formatWait(90 * DAY)).toBe('3 個月');
  });

  it('previews each button for a new card', () => {
    expect(previews(undefined, NOW)).toEqual({ 1: '1 分', 2: '6 分', 3: '10 分', 4: '4 天' });
  });

  it('describes a card in the list', () => {
    expect(statusLabel(undefined, NOW)).toBe('新卡');
    expect(statusLabel(answer(undefined, 3, NOW), NOW)).toBe('學習中');
    expect(statusLabel(answer(answer(undefined, 3, NOW), 3, NOW), NOW)).toBe('明天複習');
  });
});

describe('queue', () => {
  const card = (id: string, createdAt: number, srs?: Srs) => ({ id, createdAt, srs });
  const due = (state: Srs['state'], at: number, first = 0): Srs => ({ state, step: 0, interval: state === 'review' ? 3 : 0, ease: 2.5, due: at, reps: 1, lapses: 0, first });

  it('shows due cards first, oldest due first', () => {
    const q = queue([card('new', 1), card('b', 2, due('review', NOW - MIN)), card('a', 3, due('review', NOW - DAY))], NOW, 20);
    expect(q.next?.id).toBe('a');
    expect(q.reviewCount).toBe(2);
    expect(q.newCount).toBe(1);
  });

  it('then new cards, oldest added first, up to the daily limit', () => {
    const cards = [card('n2', 2), card('n1', 1), card('started', 0, due('review', NOW + DAY, NOW - MIN))];
    expect(queue(cards, NOW, 20).next?.id).toBe('n1');
    expect(queue(cards, NOW, 2)).toMatchObject({ newCount: 1 });
    expect(queue(cards, NOW, 1)).toMatchObject({ newCount: 0, next: undefined });
  });

  it('then learning cards due soon, so a session can finish', () => {
    const soon = card('soon', 0, due('learning', NOW + LEARN_AHEAD - MIN));
    const later = card('later', 0, due('learning', NOW + 2 * LEARN_AHEAD));
    expect(queue([soon, later], NOW, 0).next?.id).toBe('soon');
    expect(queue([later], NOW, 0)).toMatchObject({ next: undefined, nextDue: NOW + 2 * LEARN_AHEAD, learningCount: 1 });
  });
});
