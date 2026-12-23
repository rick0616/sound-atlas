/** A word as shown on cards and in the drawer: German articles take the colour of their gender (der blue, die red, das green). */
const GENDER: Record<string, string> = { der: 'g-m', die: 'g-f', das: 'g-n' };

export function Headword({ text, lang }: { text: string; lang: string }) {
  const m = lang === 'de' ? /^(der|die|das) (.+)$/.exec(text) : null;
  return (
    <span lang={lang}>
      {m ? <><span className={`de-art ${GENDER[m[1]]}`}>{m[1]}</span> {m[2]}</> : text}
    </span>
  );
}
