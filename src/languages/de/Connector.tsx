/**
 * What a connector (topics/connectors.ts) needs to be told in the drawer, on a
 * card, on the lookup page and in the topic: how it is built into the sentence,
 * the everyday word for it, how common it is in the news.
 */
import { Link } from 'react-router-dom';
import { useLang } from '../../pages/useLang';
import { Sentence } from './Related';
import { setsOf } from './topics/connectorPairs';
import { CONNECTOR_GROUPS, kindLabel, KINDS, REGISTERS, type Connector } from './topics/connectors';
import { NO_TWINS, TWINS } from './topics/connectorTwins';
import { inNews, LEVELS, levelOf } from './worth';

const REGISTER_CLASS = { a: 'badge ok', b: 'badge', o: 'badge warn', g: 'badge warn' } as const;

/** How often it is in the news alone, on the scale of the other words: 優先背, 值得背, 看懂就好, 少見. */
export const newsLevel = (c: Connector) => (c.news === undefined ? undefined : levelOf({ reports: c.news, rank: 0 }));

export function NewsTag({ c }: { c: Connector }) {
  const level = newsLevel(c);
  return level ? <span className={`de-worth-tag w-${level}`} title={`新聞裡${inNews(c.news!)}`}>{LEVELS[level].label}</span> : null;
}

/** 介系詞＋Genitiv, 書面, 值得背 */
export function ConnectorTags({ c }: { c: Connector }) {
  return (
    <>
      <span className="badge" title={KINDS[c.kind].order}>{kindLabel(c)}</span>
      <span className={REGISTER_CLASS[c.register]} title={REGISTERS[c.register].desc}>{REGISTERS[c.register].label}</span>
      <NewsTag c={c} />
    </>
  );
}

/** 動詞仍在第二位。平常說 aber。也作 mit Hilfe。 */
export function ConnectorFacts({ c }: { c: Connector }) {
  return (
    <p className="small de-conn-facts">
      <span><b>位置：</b>{KINDS[c.kind].order}</span>
      {c.plain ? <span><b>平常說：</b><span lang="de">{c.plain}</span></span> : null}
      {c.also.length ? <span><b>也作：</b><span lang="de">{c.also.join('、')}</span></span> : null}
    </p>
  );
}

/** For the drawer and the back of a card. */
export function ConnectorBrief({ c }: { c: Connector }) {
  return (
    <>
      <div className="filler-badges"><ConnectorTags c={c} /></div>
      <ConnectorFacts c={c} />
      <p className="small">{c.use}</p>
    </>
  );
}

/** On the lookup page: how to use it, and the sets it gets mixed up in. */
export function ConnectorUse({ c, examples = false }: { c: Connector; examples?: boolean }) {
  const lang = useLang();
  const sets = setsOf(c);
  const to = (query: string) => `/${lang?.code ?? 'de'}/topics/connectors?${query}`;
  return (
    <div className="example-set">
      <h4>連接詞用法</h4>
      <ConnectorBrief c={c} />
      {examples ? c.examples.map((x) => <Sentence key={x.de} de={x.de} zh={x.zh} />) : null}
      {sets.map((s) => (
        <p key={s.id} className="small"><b>怎麼分：</b>{s.tip} <Link className="small-link de-conn-more" to={to(`set=${s.id}`)}>看 {s.title} 的對照 →</Link></p>
      ))}
      {sets.length ? null : (
        <Link className="small-link de-conn-more" to={to(`tab=list&group=${c.group}`)}>連接詞專題：{CONNECTOR_GROUPS.find((g) => g.id === c.group)!.title} →</Link>
      )}
    </div>
  );
}

/** On the lookup page of deshalb, weshalb: the other half in a sentence, and the way to the comparison. */
export function TwinLink({ word }: { word: string }) {
  const lang = useLang();
  const pair = TWINS.find((t) => t.d === word || t.w === word);
  const alone = NO_TWINS.filter((n) => n.word === word);
  return (
    <div className="example-set">
      <h4>da- 還是 wo-</h4>
      {pair ? (
        <>
          <p className="small"><b lang="de">{pair.d}</b> 動詞在第二位，<b lang="de">{pair.w}</b> 動詞放最後，都是「{pair.zh}」。</p>
          <Sentence de={pair.two.text} zh={pair.gloss} />
          <Sentence de={pair.one.text} />
        </>
      ) : null}
      {alone.map((n) => <p key={n.zh} className="small"><b>當「{n.zh}」時：</b>{n.instead}</p>)}
      <Link className="small-link de-conn-more" to={`/${lang?.code ?? 'de'}/topics/connectors?tab=wo-da`}>看 da- 和 wo- 的對照 →</Link>
    </div>
  );
}
