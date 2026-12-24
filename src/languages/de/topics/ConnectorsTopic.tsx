/**
 * 連接詞: what tells the connectors of written German apart, the whole list by
 * meaning, where the verb goes, and practice. Data: connectors.ts, connectorPairs.ts.
 */
import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { AddSet } from '../../../components/AddSet';
import { SpeakButton } from '../../../components/Speak';
import { Chip, Expandable, ExpandGroup, SentenceRow, SpokenLine, textMatches, TopicTabs } from '../../../components/TopicKit';
import { QuickAdd } from '../../../components/WordPanel';
import { InlineWord } from '../../../components/WordChip';
import { ConnectorFacts, ConnectorTags, newsLevel } from '../Connector';
import { connectorWord } from '../phrases';
import {
  CONNECTOR_QUIZ, CONNECTOR_SETS, CONVERSIONS, FIELDS, SHAPES, solved, TOGETHER, type ConnectorQuestion, type ConnectorSet,
} from './connectorPairs';
import { TwinsTab } from './TwinsTab';
import { TWIN_QUIZ, TWINS } from './connectorTwins';
import { caseLabel, CONNECTOR_GROUPS, connectorOf, CONNECTORS, KINDS, type Connector } from './connectors';
import { useDeck } from './useDeck';

/** A connector in a table or list; a tap says it and tells what it means. */
function Word({ lang, text }: { lang: LanguageModule; text: string }) {
  const c = connectorOf(text);
  const w = c && c.text === text ? connectorWord(c) : undefined;
  return <InlineWord lang={lang} text={text} gloss={w?.gloss ?? c?.gloss} />;
}

const inSet = (s: ConnectorSet, q: string) => textMatches(q, [s.title, s.tip, ...s.rows.flatMap((r) => [r.word, r.when, r.de, r.zh])]);

function Sets({ lang }: { lang: LanguageModule }) {
  const [params] = useSearchParams();
  const target = params.get('set');
  const [q, setQ] = useState('');
  useEffect(() => {
    if (target) document.getElementById(`set-${target}`)?.scrollIntoView();
  }, [target]);
  const shown = CONNECTOR_SETS.filter((s) => inSet(s, q));
  return (
    <>
      <p>每組都先給一個判斷方法，再用幾乎一樣的句子比較，差別就看得出來。例句裡的字都能點。</p>
      <div className="toolbar">
        <label className="field inline" style={{ flex: '1 1 16rem' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="輸入你分不清的字，例如 zufolge、因此" aria-label="搜尋對照組" />
        </label>
      </div>
      {q.trim() ? <p className="muted small">顯示 {shown.length} / {CONNECTOR_SETS.length} 組</p> : null}
      <ExpandGroup>
        <div className="filler-list">
          {shown.map((s) => (
            <Expandable
              key={`${s.id}${q.trim() ? ' found' : ''}`}
              id={`set-${s.id}`}
              className="filler"
              startOpen={s.id === target || (!target && s === CONNECTOR_SETS[0]) || (q.trim() !== '' && shown.length <= 3)}
              label="例句對照"
              head={(
                <>
                  <span className="filler-word" lang="de">{s.title}</span>
                  <p className="filler-note"><b>怎麼分：</b>{s.tip}</p>
                </>
              )}
            >
              <ul className="de-syns">
                {s.rows.map((r) => (
                  <li key={r.word}>
                    <Word lang={lang} text={r.word} />
                    <span>{r.when}</span>
                    <SpokenLine tap lang={lang} text={r.de} gloss={r.zh} />
                  </li>
                ))}
              </ul>
            </Expandable>
          ))}
          {!shown.length ? <p className="empty">沒有這一組。到「全部列表」找找看。</p> : null}
        </div>
      </ExpandGroup>
      <h2>連寫和分寫，意思不同</h2>
      <p>這些字分開寫就變成另一個意思，看和寫都容易錯。</p>
      <div className="filler-list">
        {TOGETHER.map((x) => (
          <div className="filler" key={x.one}>
            <ul className="de-syns">
              {([[x.one, x.oneZh, x.ex1], [x.two, x.twoZh, x.ex2]] as const).map(([word, zh, ex]) => (
                <li key={word}><b lang="de">{word}</b><span>{zh}</span><SpokenLine tap lang={lang} text={ex.de} gloss={ex.zh} /></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

const matches = (c: Connector, q: string) =>
  textMatches(q, [c.text, ...c.also, c.plain, c.gloss, c.en, c.use, ...c.examples.flatMap((x) => [x.de, x.zh])]);

/** Seldom enough in the news to leave for later. Those without a number are common words in another use. */
const isRare = (c: Connector) => ['read', 'rare'].includes(newsLevel(c) ?? '');

function ConnectorCard({ lang, c }: { lang: LanguageModule; c: Connector }) {
  return (
    <div className="filler" id={c.id}>
      <div className="filler-head">
        <div className="filler-main">
          <span className="filler-word" lang="de">{c.text}</span>
          <SpeakButton text={c.text} lang={lang.ttsLang} />
          <span>{c.gloss} <span className="en" lang="en">{c.en}</span></span>
        </div>
        <div className="filler-badges"><ConnectorTags c={c} /><QuickAdd lang={lang} word={connectorWord(c)} /></div>
      </div>
      <ConnectorFacts c={c} />
      <p className="filler-note">{c.use}</p>
      <ul className="sentences filler-examples">
        {c.examples.map((x) => <SentenceRow tap key={x.de} lang={lang} text={x.de} gloss={x.zh} />)}
      </ul>
    </div>
  );
}

function List({ lang }: { lang: LanguageModule }) {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [common, setCommon] = useState(false);
  const group = CONNECTOR_GROUPS.find((g) => g.id === params.get('group')) ?? CONNECTOR_GROUPS[0];
  const searching = q.trim() !== '';
  const pool = common ? CONNECTORS.filter((c) => !isRare(c)) : CONNECTORS;
  const list = searching ? pool.filter((c) => matches(c, q)) : pool.filter((c) => c.group === group.id);
  const open = (id: string) => {
    setQ('');
    setParams((prev) => { const next = new URLSearchParams(prev); next.set('group', id); return next; }, { replace: true });
  };
  return (
    <>
      <div className="chips">
        {CONNECTOR_GROUPS.map((g) => (
          <Chip key={g.id} on={!searching && g.id === group.id} label={g.title} sub={pool.filter((c) => c.group === g.id).length} onClick={() => open(g.id)} />
        ))}
      </div>
      <div className="toolbar">
        <label className="field inline" style={{ flex: '1 1 14rem' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋全部：德文、中文、英文" aria-label="搜尋連接詞" />
        </label>
        <label className="small">
          <input type="checkbox" checked={common} onChange={(e) => setCommon(e.target.checked)} /> 只看新聞常見的
        </label>
        <AddSet key={`${searching ? 'search' : group.id}${common}`} lang={lang} words={list.map(connectorWord)} what={searching ? '搜尋結果' : '這一組'} />
      </div>
      {searching ? <p className="muted small">找到 {list.length} 個。</p> : (
        <>
          <p>{group.intro}</p>
          <p className="muted small">B1 已經學過，這裡不再列：<span lang="de">{group.known}</span></p>
        </>
      )}
      <div className="filler-list">
        {list.map((c) => <ConnectorCard key={c.id} lang={lang} c={c} />)}
        {!list.length ? <p className="empty">找不到符合的連接詞。</p> : null}
      </div>
    </>
  );
}

const CASES: { title: string; note: string; of: (c: Connector) => boolean }[] = [
  { title: '只接 Genitiv', note: '名詞沒有冠詞、看不出第二格時，複數改用 Dativ：mangels Beweisen。', of: (c) => c.gov === '+Gen' },
  { title: 'Genitiv，沒有冠詞時用 von＋Dativ', note: 'innerhalb eines Jahres，但是 innerhalb von drei Tagen。', of: (c) => c.gov === '+Gen/von+Dat' },
  { title: 'Genitiv 或 Dativ 都行', note: 'dank、laut 兩種都對。binnen 平常接 Dativ，Genitiv 比較文雅：binnen einem Jahr、binnen eines Jahres。', of: (c) => /^\+(Gen\/\+Dat|Dat\/\+Gen)$/.test(c.gov ?? '') },
  { title: '只接 Dativ', note: 'zufolge、zuliebe 放在名詞後面。很多人把 gemäß、entgegen、entsprechend 誤接 Genitiv。', of: (c) => c.gov === '+Dat' },
  { title: '接 Akkusativ', note: '有 auf、an、um、über 的片語，格由這些小介系詞決定。', of: (c) => c.gov === '+Akk' },
];

function Order({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        意思對了，動詞卻放錯位置，是寫作最常被扣分的地方。先記一件事：德文主句的動詞永遠在<b>第二位</b>。連接詞只有三種站法：不佔位置、佔第一位、或是把動詞擠到最後。
      </p>
      <h2>同一句話，五種接法</h2>
      <p>意思都是「雨下得很大，慶典還是在戶外舉行」。看連接詞站在哪一格，動詞又在哪一格。</p>
      <div className="table-wrap">
        <table className="de-fields">
          <thead><tr><th>0</th><th>1</th><th>動詞</th><th>中間</th><th>句尾</th></tr></thead>
          <tbody>
            {FIELDS.map((f) => (
              <Fragment key={f.words}>
                <tr><td colSpan={5}><b>{KINDS[f.kind as Connector['kind']].label}</b> <span lang="de">{f.words}</span><div className="muted small">{f.note}</div></td></tr>
                <tr>{f.cells.map((x, i) => <td key={i} lang="de" className={i === 2 ? 'de-verb' : undefined}>{x}</td>)}</tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <h2>看字的長相，就能猜位置</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>長相</th><th>位置</th><th>例子</th></tr></thead>
          <tbody>
            {SHAPES.map((x) => (
              <tr key={x.shape}>
                <td lang="de">{x.shape.split(', ').map((part) => <b key={part} className="de-shape">{part}</b>)}</td>
                <td className="de-place">{x.place}</td>
                <td><span lang="de">{x.words}</span><div className="muted small">{x.why}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>同一個意思，三種結構</h2>
      <p>寫作時想換句話說，就換一種。新聞標題和公文偏愛介系詞＋名詞，說話多半用前兩種。</p>
      <div className="filler-list">
        {CONVERSIONS.map((c) => (
          <div className="filler" key={c.zh}>
            <span className="filler-word">{c.zh}</span> <span className="muted">{c.meaning}</span>
            <ul className="sentences filler-examples">
              {([['子句', c.sub], ['副詞', c.adv], ['介系詞', c.prep]] as const).map(([tag, text], i) => (
                <SentenceRow tap key={tag} lang={lang} tag={`${tag}：${c.words[i]}`} text={text} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <h2>書面介系詞接第幾格</h2>
      {CASES.map((k) => (
        <section key={k.title}>
          <h3>{k.title}</h3>
          <p className="muted small">{k.note}</p>
          <p className="de-conn-words">
            {CONNECTORS.filter(k.of).map((c) => <Word key={c.id} lang={lang} text={c.text} />)}
          </p>
        </section>
      ))}
      <p className="muted small">
        例外：<span lang="de">entlang</span> 放前面接 {caseLabel('+Gen/+Dat')}，放名詞後面接 Akkusativ；<span lang="de">qua</span> 後面的名詞不加冠詞。更多格的用法見<Link to={`/${lang.code}/grammar`}>〈文法〉</Link>。
      </p>
    </>
  );
}

function Quiz({ lang, questions }: { lang: LanguageModule; questions: ConnectorQuestion[] }) {
  const deck = useDeck(questions.length);
  const [picked, setPicked] = useState<string | null>(null);
  const x = questions[deck.at];
  const [before, after] = x.sentence.split('_');
  const done = picked !== null;
  return (
    <div className="tool-card quiz">
      <p className="sentence" lang="de">{before}<span className="pattern">{done ? x.answer : '＿＿＿'}</span>{after}</p>
      <p className="muted">{x.zh}</p>
      <div className="de-options">
        {x.options.map((o) => (
          <button
            key={o.text} type="button" disabled={done}
            className={`chip${!done ? '' : o.text === x.answer ? ' pitfall-good' : o.text === picked ? ' pitfall-bad' : ''}`}
            onClick={() => { setPicked(o.text); deck.answer(o.text === x.answer); }}
          >
            <b lang="de">{o.text}</b>
            {done ? <small>{o.text === x.answer ? '✓ ' : '✗ '}{o.why}</small> : null}
          </button>
        ))}
      </div>
      {done ? (
        <div className="row de-quiz-next">
          <span className={`verdict ${picked === x.answer ? 'good' : 'bad'}`}>{picked === x.answer ? '✓ 對了！' : '✗ 看看每個選項差在哪裡'}</span>
          <SpeakButton text={solved(x)} lang={lang.ttsLang} />
          <button type="button" className="btn primary" onClick={() => { setPicked(null); deck.next(); }}>下一題 →</button>
        </div>
      ) : null}
      <p className="muted small">答對 <b>{deck.score.right}</b> / {deck.score.total} 題</p>
    </div>
  );
}

export default function ConnectorsTopic({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        <b lang="de">jedoch</b>、<b lang="de">dennoch</b>、<b lang="de">hingegen</b> 查字典都是「但是、然而」，卻不能互換。書面德文的連接詞難在三件事：<b>意思差在哪</b>、<b>動詞放哪裡</b>、<b>後面接第幾格</b>。像 <b lang="de">jenseits</b> 其實是介系詞，後面接名詞，但是在新聞裡一樣常見、一樣難分，所以一起收。
      </p>
      <div className="callout">
        <p>
          <b>先背哪些：</b>標籤「優先背、值得背」表示新聞裡常見（數的是約 2.2 萬篇 tagesschau 報導），「看懂就好、少見」可以先跳過。常見的字如果還有別的用法，次數算不準，就不標。
        </p>
      </div>
      <TopicTabs
        tabs={[
          { id: 'sets', label: `容易搞混（${CONNECTOR_SETS.length} 組）`, content: <Sets lang={lang} /> },
          { id: 'wo-da', label: `da- 和 wo-（${TWINS.length} 對）`, content: <TwinsTab lang={lang} /> },
          { id: 'list', label: `全部列表（${CONNECTORS.length}）`, content: <List lang={lang} /> },
          { id: 'order', label: '動詞放哪裡', content: <Order lang={lang} /> },
          {
            id: 'quiz',
            label: '練習',
            content: (
              <>
                <h2>選連接詞（{CONNECTOR_QUIZ.length} 題）</h2>
                <p>有的看意思，有的看動詞位置，有的看後面的格。選完會說明每個選項為什麼對、為什麼錯。</p>
                <Quiz lang={lang} questions={CONNECTOR_QUIZ} />
                <h2>da- 還是 wo-（{TWIN_QUIZ.length} 題）</h2>
                <p>先看動詞在哪裡，再看意思。</p>
                <Quiz lang={lang} questions={TWIN_QUIZ} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
