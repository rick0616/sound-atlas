import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('theme', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  it('dark styles hang off the toggle, not the system setting', () => {
    // a new `@media (prefers-color-scheme: dark)` block would ignore the header toggle:
    // write `:root[data-theme='dark'] { ... }` instead
    expect(css).not.toMatch(/prefers-color-scheme/);
    expect(css).toMatch(/:root\[data-theme='dark'\]/);
  });
  it('index.html sets the theme before first paint', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    expect(html).toContain("localStorage.getItem('sound-atlas:theme')");
  });
});
