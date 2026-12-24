/** Splitting pasted German text into sentences, for the 句子本 (core/quotes.ts). */

/** Written with a full stop and rarely the end of a sentence; usw. and etc. are left out, as they often are. */
const ABBREVIATION = /^(?:bzw|ca|dr|prof|nr|mio|mrd|abs|art|str|evtl|ggf|inkl|exkl|vgl|jh|chr|sog|hr|fr|dipl|ing|geb|gest|max|min|tel|std|sek|jan|feb|aug|sept?|okt|nov|dez|bsp|allg|bes|dt|engl|gem|insb|mind|bzgl|zzgl|lt|st)$/iu;

/** z. B., K. Müller, am 3. Mai: a full stop after one letter, an abbreviation or a day goes on; one after a year ends. */
const goesOn = (before: string) => {
  const last = /[\p{L}\p{N}]+$/u.exec(before)?.[0] ?? '';
  return /^\p{L}$/u.test(last) || /^\d{1,2}$/.test(last) || ABBREVIATION.test(last);
};

export function germanSentences(text: string): string[] {
  const out: string[] = [];
  // A blank line ends a heading that has no full stop.
  for (const block of text.split(/\n\s*\n/)) {
    let from = 0;
    for (const m of block.matchAll(/([.!?…]+)["“”«»‘’)\]]*\s+(?=["„“»«‚‘(\[]?[\p{Lu}\p{N}])/gu)) {
      if (m[1] === '.' && goesOn(block.slice(from, m.index))) continue;
      const end = m.index + m[0].length;
      out.push(block.slice(from, end));
      from = end;
    }
    out.push(block.slice(from));
  }
  return out.map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => /\p{L}/u.test(s));
}
