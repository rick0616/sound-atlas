/** Building blocks shared by the topic pages (專題): clickable words, example sentences, filters, rows that open. */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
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

/** One choice in a row of filters or views (`<div className="pills">`). Words to look up are WordChip. */
export function Chip({ on, onClick, label, sub, title }: {
  on: boolean;
  onClick: () => void;
  label: ReactNode;
  /** Small, after the label: a count or a hint. */
  sub?: ReactNode;
  title?: string;
}) {
  return (
    <button type="button" className={`pill ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick} title={title}>
      <span>{label}</span>
      {sub != null ? <small>{sub}</small> : null}
    </button>
  );
}

type Label = string | { title: string; desc?: string };

/** 「全部」 plus one chip per category, each with its item count. `null` means all. */
export function CategoryChips<T, K extends string>({ items, of, labels, value, onChange, all = '全部', style }: {
  items: readonly T[];
  of: (item: T) => K;
  labels: Record<K, Label>;
  value: K | null;
  onChange: (k: K | null) => void;
  /** The first chip, when 「全部」 alone would not say of what (two rows of filters). */
  all?: string;
  style?: CSSProperties;
}) {
  return (
    <div className="pills" style={style}>
      <Chip on={value === null} onClick={() => onChange(null)} label={all} sub={items.length} />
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

/**
 * What stands above a list: the search box, `extra` beside it, then the filters
 * (`children`, rows of pills). The same order on every page.
 */
export function FilterBar({ q, onQ, placeholder, extra, children }: {
  q: string;
  onQ: (q: string) => void;
  placeholder: string;
  /** A checkbox or 整組加入, beside the search box. */
  extra?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="filter-bar">
      <div className="filter-row">
        <input type="search" className="filter-q" value={q} onChange={(e) => onQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
        {extra}
      </div>
      {children}
    </div>
  );
}

/** 「3 / 56 組」 while a filter is on, 「56 組」 otherwise. */
export const countLabel = (shown: number, total: number, unit = '筆') => (shown === total ? `${total} ${unit}` : `${shown} / ${total} ${unit}`);

/**
 * Something a reader needs once at most (how to use the page, what the marks
 * mean), folded to one line so that the page starts with its content.
 */
export function Fold({ label = '怎麼用這一頁', children }: { label?: ReactNode; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>{label}</summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

/** The last 全部展開／全部收合 click in an ExpandGroup; `epoch` 0 means none yet. */
const ExpandAll = createContext<{ open: boolean; epoch: number }>({ open: false, epoch: 0 });

/**
 * A long list of Expandable rows with one 全部展開／全部收合 button above it.
 * Rows start collapsed; the button opens or closes every row at once, and
 * rows that appear later (after filtering) follow the last click.
 */
export function ExpandGroup({ status, children }: {
  /** Left of the button: how many rows there are (`countLabel`). */
  status?: ReactNode;
  children: ReactNode;
}) {
  const [all, setAll] = useState({ open: false, epoch: 0 });
  return (
    <ExpandAll.Provider value={all}>
      <div className="expand-bar">
        <span className="muted small">{status}</span>
        <button type="button" className="expand-toggle" onClick={() => setAll((a) => ({ open: !a.open, epoch: a.epoch + 1 }))}>
          {all.open ? '全部收合' : '全部展開'}
        </button>
      </div>
      {children}
    </ExpandAll.Provider>
  );
}

/** Clicks that mean something else than opening the row: a word, a link, selected text. */
const isOwnClick = (e: MouseEvent) =>
  (e.target as Element).closest('button, a, input, label, [role="button"]') !== null || window.getSelection()?.isCollapsed === false;

/**
 * A list row that always shows `head` (the word, its meaning, tags) and shows
 * `children` (examples, notes) only when opened, by the arrow or anywhere on the
 * head. No arrow when there is no body.
 * The closed body stays in the page as `hidden="until-found"`, so the browser's
 * find-in-page still reaches it and opens the row.
 */
export function Expandable({ className, head, children, label = '例句與說明', id, startOpen = false }: {
  className: string;
  head: ReactNode;
  children?: ReactNode;
  /** What the arrow opens, e.g. 例句與說明; read out and shown on hover. */
  label?: string;
  /** Element id, for links that scroll to this row. */
  id?: string;
  /** Open when first shown (a link to this row, a search hit). Read once: change `key` to apply it again. */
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
  if (!hasBody) return <div className={className} id={id}>{head}</div>;
  return (
    <div className={`${className} row-fold ${open ? 'open' : ''}`} id={id}>
      <div className="row-head" onClick={(e) => { if (!isOwnClick(e)) setOpen(!open); }}>
        <div>{head}</div>
        <button type="button" className="row-arrow" aria-expanded={open} aria-label={label} title={open ? '收起' : label} onClick={() => setOpen(!open)} />
      </div>
      <div ref={body} hidden={!open}>{children}</div>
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
 * switches to the tab it found. Each tab ends with a link to the next one,
 * unless they are not read in order (`next={false}`).
 */
export function TopicTabs({ tabs, next: linkNext = true }: { tabs: TopicTab[]; next?: boolean }) {
  const [params, setParams] = useSearchParams();
  const bar = useRef<HTMLDivElement>(null);
  const active = tabs.find((t) => t.id === params.get('tab'))?.id ?? tabs[0].id;
  // On a phone the bar scrolls sideways: a link to a later tab must show that tab.
  useEffect(() => {
    const el = bar.current;
    const on = el?.querySelector<HTMLElement>('.on');
    if (el && on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [active]);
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
      <div className="topic-tabs" role="tablist" ref={bar} hidden={tabs.length < 2}>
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
          {linkNext && tabs[i + 1] ? (
            <p className="next-tab">
              <button type="button" className="expand-toggle" onClick={() => go(tabs[i + 1].id, true)}>
                下一頁：{tabs[i + 1].label} →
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
