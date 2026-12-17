/** Building blocks shared by the topic pages (專題): clickable words, example sentences, filter chips. */
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../core/types';
import { SpeakButton } from './Speak';
import { InlineWord } from './WordChip';

/** A clickable word followed by its pronunciation when that differs from the spelling: 있잖아 [읻짜나]. */
export function WordWithPron({ lang, text, gloss }: { lang: LanguageModule; text: string; gloss?: string }) {
  const pron = lang.analyze?.(text).output;
  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={text} gloss={gloss} />
      {pron && pron !== text ? <span className="chip-pron"> [{pron}]</span> : null}
    </span>
  );
}

/** Lookup page for a whole sentence, where linking and sound changes across words show. */
export const sentenceLookup = (lang: LanguageModule, text: string) =>
  `/${lang.code}/lookup?q=${encodeURIComponent(text.replace(/[.?!…]/g, ''))}`;

/**
 * One example sentence in a `<ul className="sentences">`: 🔊, the sentence, its
 * gloss, any extra lines, and a 看發音 link.
 */
export function SentenceRow({ lang, text, gloss, tag, children }: {
  lang: LanguageModule;
  text: string;
  gloss?: ReactNode;
  /** Small label above the sentence, e.g. who says it. */
  tag?: string;
  /** Extra lines under the gloss. */
  children?: ReactNode;
}) {
  return (
    <li>
      <SpeakButton text={text} lang={lang.ttsLang} />
      <div>
        {tag ? <span className="who-tag">{tag}</span> : null}
        <div lang={lang.code} className="sentence">{text}</div>
        {gloss ? <div className="muted">{gloss}</div> : null}
        {children}
      </div>
      {lang.analyze ? <Link className="small-link" to={sentenceLookup(lang, text)}>看發音</Link> : null}
    </li>
  );
}

/** A sentence with 🔊 inside a table cell or card, where a list row does not fit. */
export function SpokenLine({ lang, text, gloss, children }: { lang: LanguageModule; text: string; gloss?: ReactNode; children?: ReactNode }) {
  return (
    <div className="row" style={{ alignItems: 'flex-start' }}>
      <SpeakButton text={text} lang={lang.ttsLang} />
      <div>
        <div lang={lang.code}>{text}</div>
        {gloss ? <div className="muted small">{gloss}</div> : null}
        {children}
      </div>
    </div>
  );
}

export function Chip({ on, onClick, label, sub, title }: {
  on: boolean;
  onClick: () => void;
  label: ReactNode;
  /** Small second line: a count or a hint. */
  sub?: ReactNode;
  title?: string;
}) {
  return (
    <button type="button" className={`chip ${on ? 'on' : ''}`} onClick={onClick} title={title}>
      <b>{label}</b>
      {sub != null ? <small>{sub}</small> : null}
    </button>
  );
}

type Label = string | { title: string; desc?: string };

/** 「全部」 plus one chip per category, each with its item count. `null` means all. */
export function CategoryChips<T, K extends string>({ items, of, labels, value, onChange, style }: {
  items: readonly T[];
  of: (item: T) => K;
  labels: Record<K, Label>;
  value: K | null;
  onChange: (k: K | null) => void;
  style?: CSSProperties;
}) {
  return (
    <div className="chips" style={style}>
      <Chip on={value === null} onClick={() => onChange(null)} label="全部" sub={items.length} />
      {(Object.entries(labels) as [K, Label][]).map(([k, l]) => (
        <Chip
          key={k}
          on={value === k}
          onClick={() => onChange(k)}
          label={typeof l === 'string' ? l : l.title}
          title={typeof l === 'string' ? undefined : l.desc}
          sub={items.filter((x) => of(x) === k).length}
        />
      ))}
    </div>
  );
}

/** Case-insensitive search over an item's text fields; an empty query matches everything. */
export function textMatches(query: string, fields: (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  return !q || fields.some((f) => f?.toLowerCase().includes(q));
}
