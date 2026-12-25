/** The pages of a section (文法, 專題, 背單字…): as a list to choose from, and beside the page that is open. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface SectionItem {
  id: string;
  /** Path of the page. */
  to: string;
  title: ReactNode;
  /** One line on what is there, in the index only. */
  desc?: ReactNode;
  /** For the side list, where there is little room: the title without what follows its colon. */
  short?: ReactNode;
}

export interface SectionGroup {
  title: string;
  items: SectionItem[];
}

/** 「連接詞：jedoch、dennoch、hingegen 怎麼分」 → 「連接詞」 */
export const shortTitle = (title: string) => title.split('：')[0];

/** `list` in groups, in the order the groups first come up. */
export function groupBy<T>(list: readonly T[], of: (x: T) => string, item: (x: T) => SectionItem): SectionGroup[] {
  return [...new Set(list.map(of))].map((title) => ({ title, items: list.filter((x) => of(x) === title).map(item) }));
}

/** Everything in the section. It stands alone: the side list would say the same again. */
export function SectionIndex({ title, lead, groups }: { title: string; lead?: ReactNode; groups: SectionGroup[] }) {
  return (
    <section className="section-index">
      <h1>{title}</h1>
      {lead ? <p className="lead">{lead}</p> : null}
      {groups.map((g) => (
        <div key={g.title}>
          {groups.length > 1 ? <h2>{g.title}</h2> : null}
          <IndexLinks items={g.items} />
        </div>
      ))}
    </section>
  );
}

export function IndexLinks({ items }: { items: SectionItem[] }) {
  return (
    <div className="index-links">
      {items.map((x) => (
        <Link key={x.id} to={x.to}>
          <b>{x.title}</b>
          {x.desc ? <span>{x.desc}</span> : null}
        </Link>
      ))}
    </div>
  );
}

/** One page of the section, with the others beside it; on a phone they fold into one button. */
export function SectionPage({ title, home, groups, id, className = '', children }: {
  title: string;
  /** Path of the section's index. */
  home: string;
  groups: SectionGroup[];
  /** The page that is open. */
  id: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setOpen(false);
    // Scrolls the list alone: scrollIntoView would move the page as well.
    const [box, on] = [list.current, list.current?.querySelector<HTMLElement>('.on')];
    if (box && on) box.scrollTop = on.offsetTop - box.clientHeight / 2;
  }, [id]);
  return (
    <div className="split">
      <nav className="side-list" aria-label={title}>
        <div className="side-top">
          <Link to={home}>{title}</Link>
          <button type="button" className="side-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>換一頁</button>
        </div>
        <div className={`side-items ${open ? 'open' : ''}`} ref={list}>
          {groups.map((g) => (
            <div key={g.title}>
              {groups.length > 1 ? <h4>{g.title}</h4> : null}
              {g.items.map((x) => (
                <Link key={x.id} to={x.to} className={x.id === id ? 'on' : ''}>{x.short ?? x.title}</Link>
              ))}
            </div>
          ))}
        </div>
      </nav>
      <article className={`rule ${className}`}>{children}</article>
    </div>
  );
}
