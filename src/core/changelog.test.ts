import { describe, expect, it } from 'vitest';
import { changeDateTime, changelog } from './changelog';

describe('change log', () => {
  it('has unique ids, newest first', () => {
    const ids = changelog.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort((a, b) => b - a)).toEqual(ids);
  });

  it('gives every entry after 6 the time it went live, and keeps time in order', () => {
    for (const c of changelog) {
      const pattern = c.id > 6 ? /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/ : /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/;
      expect(c.date, `entry ${c.id}: write 'YYYY-MM-DD HH:mm' (Taiwan time)`).toMatch(pattern);
      expect(Number.isNaN(Date.parse(changeDateTime(c.date))), `entry ${c.id}`).toBe(false);
    }
    const times = changelog.map((c) => Date.parse(changeDateTime(c.date)));
    for (let k = 1; k < times.length; k++) expect(times[k - 1], `entry ${changelog[k - 1].id}`).toBeGreaterThanOrEqual(times[k]);
  });

  it('turns a Taiwan time into an ISO timestamp', () => {
    expect(changeDateTime('2026-12-17 18:36')).toBe('2026-12-17T18:36+08:00');
    expect(changeDateTime('2026-12-16')).toBe('2026-12-16');
  });
});
