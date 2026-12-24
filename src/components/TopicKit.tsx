/** Building blocks shared by the topic pages (專題): clickable words, example sentences, filter chips. */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../core/types';
import { TapText } from './TapText';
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
export function SentenceRow({ lang, text, gloss, tag, tap, children }: {
  lang: LanguageModule;
  text: string;
  gloss?: ReactNode;
  /** Small label above the sentence, e.g. who says it. */
  tag?: string;
  /** Every word opens the drawer. */
  tap?: boolean;
  /** Extra lines under the gloss. */
  children?: ReactNode;
}) {
  return (
    <li>
      <SpeakButton text={text} lang={lang.ttsLang} />
      <div>
        {tag ? <span className="who-tag">{tag}</span> : null}
        <div lang={lang.code} className="sentence">{tap ? <TapText lang={lang} text={text} translation={typeof gloss === 'string' ? gloss : undefined} /> : text}</div>
        {gloss ? <div className="muted">{gloss}</div> : null}
        {children}
      </div>
      {lang.analyze ? <Link className="small-link" to={sentenceLookup(lang, text)}>看發音</Link> : null}
    </li>
  );
}

/** A sentence with 🔊 inside a table cell or card, where a list row does not fit. */
export function SpokenLine({ lang, text, gloss, tap, children }: { lang: LanguageModule; text: string; gloss?: ReactNode; tap?: boolean; children?: ReactNode }) {
  return (
    <div className="row" style={{ alignItems: 'flex-start' }}>
      <SpeakButton text={text} lang={lang.ttsLang} />
      <div>
        <div lang={lang.code}>{tap ? <TapText lang={lang} text={text} translation={typeof gloss === 'string' ? gloss : undefined} /> : text}</div>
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

/** The last 全部展開／全部收合 click in an ExpandGroup; `epoch` 0 means none yet. */
const ExpandAll = createContext<{ open: boolean; epoch: number }>({ open: false, epoch: 0 });

/**
 * A long list of Expandable cards with one 全部展開／全部收合 button above it.
 * Cards start collapsed; the button opens or closes every card at once, and
 * cards that appear later (after filtering) follow the last click.
 */
export function ExpandGroup({ children }: { children: ReactNode }) {
  const [all, setAll] = useState({ open: false, epoch: 0 });
  return (
    <ExpandAll.Provider value={all}>
      <div className="expand-bar">
        <button type="button" className="expand-toggle" onClick={() => setAll((a) => ({ open: !a.open, epoch: a.epoch + 1 }))}>
          {all.open ? '▴ 全部收合' : '▾ 全部展開'}
        </button>
      </div>
      {children}
    </ExpandAll.Provider>
  );
}

/**
 * A list card that always shows `head` (the word, its meaning, tags) and shows
 * `children` (examples, notes) only when opened. No toggle when there is no body.
 * The closed body stays in the page as `hidden="until-found"`, so the browser's
 * find-in-page still reaches it and opens the card.
 */
export function Expandable({ className, head, children, label = '例句與說明', id, startOpen = false }: {
  className: string;
  head: ReactNode;
  children?: ReactNode;
  /** What the toggle opens, e.g. 例句與說明. */
  label?: string;
  /** Element id, for links that scroll to this card. */
  id?: string;
  /** Open when first shown (a link to this card, a search hit). Read once: change `key` to apply it again. */
  startOpen?: boolean;
}) {
  const all = useContext(ExpandAll);
  const [open, setOpen] = useState(all.open || startOpen);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (all.epoch) setOpen(all.open);
  }, [all]);
  useEffect(() => {
    const el = body.current;
    if (!el || open) return;
    el.setAttribute('hidden', 'until-found');
    const reveal = () => setOpen(true);
    el.addEventListener('beforematch', reveal);
    return () => el.removeEventListener('beforematch', reveal);
  }, [open]);
  const hasBody = Array.isArray(children) ? children.some(Boolean) : Boolean(children);
  return (
    <div className={className} id={id}>
      {head}
      {hasBody ? (
        <>
          <div ref={body} hidden={!open}>{children}</div>
          <button type="button" className="expand-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '▴ 收起' : `▾ ${label}`}
          </button>
        </>
      ) : null}
    </div>
  );
}

export interface TopicTab {
  /** Goes in the URL as ?tab=<id>; the first tab has no ?tab. */
  id: string;
  label: ReactNode;
  content: ReactNode;
}

/**
 * Splits a long topic page into tabs. The open tab is kept in the URL
 * (?tab=<id>) so it can be linked and survives a reload. The other tabs stay
 * in the page as `hidden="until-found"`: find-in-page still reaches them and
 * switches to the tab it found. Each tab ends with a link to the next one.
 */
export function TopicTabs({ tabs }: { tabs: TopicTab[] }) {
  const [params, setParams] = useSearchParams();
  const bar = useRef<HTMLDivElement>(null);
  const active = tabs.find((t) => t.id === params.get('tab'))?.id ?? tabs[0].id;
  const go = (id: string, scroll = false) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id === tabs[0].id) next.delete('tab');
        else next.set('tab', id);
        return next;
      },
      { replace: true },
    );
    if (scroll) bar.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <>
      <div className="topic-tabs" role="tablist" ref={bar}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === active}
            className={t.id === active ? 'on' : ''}
            onClick={() => go(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <TabPanel key={t.id} active={t.id === active} onReveal={() => go(t.id)}>
          {t.content}
          {tabs[i + 1] ? (
            <p className="next-tab">
              <button type="button" className="expand-toggle" onClick={() => go(tabs[i + 1].id, true)}>
                下一個分頁：{tabs[i + 1].label} →
              </button>
            </p>
          ) : null}
        </TabPanel>
      ))}
    </>
  );
}

function TabPanel({ active, onReveal, children }: { active: boolean; onReveal: () => void; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const reveal = useRef(onReveal);
  reveal.current = onReveal;
  useEffect(() => {
    const e = el.current;
    if (!e || active) return;
    e.setAttribute('hidden', 'until-found');
    const on = () => reveal.current();
    e.addEventListener('beforematch', on);
    return () => e.removeEventListener('beforematch', on);
  }, [active]);
  return (
    <div ref={el} role="tabpanel" hidden={!active}>
      {children}
    </div>
  );
}
