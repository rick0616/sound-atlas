import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dataUrl } from './dataUrl';

describe('addresses of data files', () => {
  it('change with the content', () => {
    const hash = createHash('sha256').update(readFileSync('public/data/de-site.tsv')).digest('hex').slice(0, 10);
    expect(dataUrl('de-site.tsv')).toMatch(new RegExp(`data/de-site\\.tsv\\?v=${hash}$`));
    expect(() => dataUrl('nothing.tsv')).toThrow('nothing.tsv');
  });
  it('are made nowhere else', () => {
    const sources = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && f !== 'core/dataUrl.ts');
    expect(sources.filter((f) => /BASE_URL\}data\/|['"`]data\/\$/.test(readFileSync(`src/${f}`, 'utf8')))).toEqual([]);
  });
});
