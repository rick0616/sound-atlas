import { describe, expect, it } from 'vitest';
import { germanSentences } from './sentences';

describe('germanSentences', () => {
  it('ends a sentence at its full stop, question or exclamation mark, with the quotation mark after it', () => {
    expect(germanSentences('Die Lage bleibt ernst. „Wir müssen handeln.“ Doch wie? Niemand weiß es!')).toEqual([
      'Die Lage bleibt ernst.', '„Wir müssen handeln.“', 'Doch wie?', 'Niemand weiß es!',
    ]);
    expect(germanSentences('„Wir schaffen das!“, sagte sie.')).toHaveLength(1);
  });
  it('goes on after abbreviations, initials, days and big numbers, not after a year', () => {
    for (const s of ['Das kostet ca. 30 Mio. Euro.', 'Man braucht z. B. Geduld.', 'Am 3. Mai tagt der Rat.', 'Das sagte Dr. K. Müller.', 'Es stieg auf 1.200 Euro.']) expect(germanSentences(s), s).toEqual([s]);
    expect(germanSentences('Das war 2023. Die Regierung zögert.')).toHaveLength(2);
  });
  it('keeps a heading without a full stop apart, and joins wrapped lines', () => {
    expect(germanSentences('Streit um den Haushalt\n\nDie Koalition\nringt weiter.\n\n– 12 –')).toEqual(['Streit um den Haushalt', 'Die Koalition ringt weiter.']);
  });
});
