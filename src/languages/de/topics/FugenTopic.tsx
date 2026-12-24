/**
 * 複合名詞要不要加 s: the questions to ask about the first word, a checker with the
 * dictionary's own compounds, the words to learn, the traps and practice.
 * Data: fugenWords.ts; rules and counts: ../fugen.ts.
 */
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule, WordEntry } from '../../../core/types';
import { AddSet } from '../../../components/AddSet';
import { SpeakButton } from '../../../components/Speak';
import { Chip, Expandable, ExpandGroup, textMatches, TopicTabs } from '../../../components/TopicKit';
import { InlineWord } from '../../../components/WordChip';
import { deDictNow, loadDeDict } from '../dict';
import { adviseFuge, countOf, deFugen, hasS, type Advice, type LinkUse, type NounLinks } from '../fugen';
import { ADJECTIVES, BOTH, FUGE_QUIZ, FUGE_STEPS, LEARN, MEANINGS, RIGHT, VERB_COMPOUNDS, type Compound, type LearnWord } from './fugenWords';
import { useDeck } from './useDeck';

const LEARN_WORDS = LEARN.flatMap((g) => g.words);
const learnt = new Map(LEARN_WORDS.map((w) => [w.noun, w]));

/** 不加、加 -s-… */
const linkLabel = (link: string) => ({ '': '不加', '-e': '去掉 -e', '-es': '去掉 -e，加 -s-', '~': '變母音的複數' })[link] ?? `加 -${link}-`;
/** Arbeits-, Schul-, Hilfs-: how the noun looks in front of another one. */
const asFirst = (noun: string, link: string) => (link === '~' ? noun : (link.startsWith('-') ? noun.slice(0, -1) : noun) + link.replace('-e', ''));

/** Keeps -schaft and Hilfs- in one piece at the end of a line, with the punctuation after it. */
function Text({ children }: { children: string }) {
  return <>{children.split(/((?<![A-Za-zÄÖÜäöüß])-[A-Za-zÄÖÜäöüß]+-?[、，。；？]?|[A-Za-zÄÖÜäöüß]+-(?![A-Za-zÄÖÜäöüß])[、，。；？]?)/).map((t, i) => (i % 2 ? <span key={i} className="de-unit">{t}</span> : t))}</>;
}

/** A compound with its joint in colour, or a dotted line where nothing joins it. */
function Joined({ lang, c }: { lang: LanguageModule; c: Compound }) {
  return (
    <InlineWord
      lang={lang} text={c.word} gloss={c.zh}
      label={<span lang="de">{c.stem}{c.link && c.link !== '~' ? <b className="de-fuge">{c.link}</b> : <span className="de-fuge0" />}{c.rest}</span>}
    />
  );
}

function Compounds({ lang, list }: { lang: LanguageModule; list: Compound[] }) {
  return (
    <ul className="de-syns">
      {list.map((c) => <li key={c.word}><Joined lang={lang} c={c} /> <span className="muted">{c.zh}</span></li>)}
    </ul>
  );
}

function useData() {
  const [data, setData] = useState(() => ({ dict: deDictNow(), links: deFugen.now() }));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([loadDeDict(), deFugen.get()]).then(([dict, links]) => live && setData({ dict, links }), () => live && setFailed(true));
    return () => { live = false; };
  }, []);
  return { ...data, failed };
}

const TRY = [
  { text: 'Regierung', sub: '一個名詞' },
  { text: 'Verkehr Mittel', sub: '兩個字，幫你接' },
  { text: 'Arbeitgeber', sub: '動詞型' },
  { text: 'Land', sub: '兩種都有' },
  { text: 'Umweltsschutz', sub: '拼錯的' },
  { text: 'Arbeitsmarkt-', sub: '加 - 當第一個詞' },
];

function Checker({ lang }: { lang: LanguageModule }) {
  const [params] = useSearchParams();
  const [input, setInput] = useState(params.get('w') ?? 'Regierung');
  const { dict, links, failed } = useData();
  const advice = dict && links ? adviseFuge(dict, links, input) : undefined;
  let body: ReactNode;
  if (failed) body = <p className="muted">德文字典載入失敗，請重新整理頁面再試。</p>;
  else if (!dict || !links) body = <p className="muted">正在載入字典（約 2 MB）…</p>;
  else if (!advice) body = <p className="muted">輸入一個德文名詞、一個複合詞，或用空格隔開的兩個名詞（只用字母 a–z、ä、ö、ü、ß）。</p>;
  else body = <Result lang={lang} a={advice} onPick={setInput} />;
  return (
    <section>
      <h2>查一個字</h2>
      <label className="field">
        <span>第一個詞、整個複合詞，或兩個要接起來的詞</span>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="例如 Regierung、Arbeitsplatz、Verkehr Mittel" lang="de" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      </label>
      <div className="chips" style={{ marginBottom: '0.9rem' }}>
        {TRY.map((x) => <Chip key={x.text} on={input === x.text} onClick={() => setInput(x.text)} label={<span lang="de">{x.text}</span>} sub={x.sub} />)}
      </div>
      {body}
    </section>
  );
}

function Uses({ lang, uses }: { lang: LanguageModule; uses: LinkUse[] }) {
  return (
    <ul className="de-syns">
      {uses.map((u, i) => (
        <li key={u.link} className={i === 0 ? 'on' : undefined}>
          <b>{linkLabel(u.link)}</b><span className="muted">{u.count} 個</span>
          <div className="de-conn-words">{u.words.map((w) => <InlineWord key={w} lang={lang} text={w} />)}</div>
        </li>
      ))}
    </ul>
  );
}

function Result({ lang, a, onPick }: { lang: LanguageModule; a: Advice; onPick: (text: string) => void }) {
  const step = FUGE_STEPS.findIndex((s) => s.rules.includes(a.rule));
  const { ask, then, share } = FUGE_STEPS[step];
  const word = learnt.get(a.first);
  const agrees = !a.links || hasS(a.link) === a.ruleS;
  const total = a.links ? countOf(a.links) : 0;
  return (
    <div className="vgroup" style={{ margin: 0 }}>
      {a.typed && a.second ? (
        <p className="muted small" style={{ marginTop: 0 }}>
          <span lang="de">{a.typed}</span> 的接縫在 <b lang="de">{a.first}</b> 和 <b lang="de">{a.second}</b> 之間，看前面那個詞。
        </p>
      ) : null}
      <div className="vgroup-head">
        <span className="de-fuge-first"><InlineWord lang={lang} text={a.first} label={<span lang="de">{asFirst(a.first, a.link)}-</span>} /></span>
        <span className={`kind-badge ${hasS(a.link) ? 'k-sense' : 'k-same'}`}>{linkLabel(a.link)}</span>
        {word ? <span className="badge" style={{ marginLeft: 0 }}>要背的詞</span> : null}
      </div>
      {a.odd !== undefined && a.built ? (
        <p><span className="verdict bad">✗ <span lang="de">{a.typed}</span></span> 不是一般的寫法，通常寫成 <b lang="de">{a.built}</b>。</p>
      ) : a.typed && a.typedLink !== undefined && a.typedLink !== a.link ? (
        <p><b><span lang="de">{a.typed}</span> 本身是少數：{linkLabel(a.typedLink)}。</b>其他以 <span lang="de">{a.first}</span> 開頭的字多半是上面那一種。</p>
      ) : !a.typed && a.built ? (
        <p>接起來通常是 <InlineWord lang={lang} text={a.built} />。</p>
      ) : null}
      <p>
        <b>第 {step + 1} 題：</b><Text>{ask}</Text> → {then}<span className="muted">（{share}% 的詞這樣）</span>
        {agrees ? null : <><br /><b>這個字是例外</b>，{word ? '在「要背的詞」裡。' : '以下面實際的詞為準。'}</>}
      </p>
      {a.links ? (
        <>
          <p className="muted small">字典和新聞裡以 <span lang="de">{a.first}</span> 開頭的複合詞，找到 {total} 個：</p>
          <Uses lang={lang} uses={a.links.uses} />
        </>
      ) : <p className="muted small">{a.known ? '' : '字典裡沒有這個詞。'}沒有找到以它開頭的複合詞，只能照規則猜。{a.rule === 'e' ? '以 -e 結尾的字也可能要加 -n-。' : ''}</p>}
      {word?.but ? <p className="small"><b>{word.but.note}：</b>{word.but.words.map((c, i) => <Fragment key={c.word}>{i ? '、' : ''}<Joined lang={lang} c={c} />（{c.zh}）</Fragment>)}</p> : null}
      {a.typed && a.odd === undefined ? (
        <p className="small"><button type="button" className="link-btn de-conn-more" onClick={() => onPick(`${a.typed}-`)}>看 <span lang="de">{a.typed}</span>- 後面再接一個詞時要不要加</button></p>
      ) : null}
    </div>
  );
}

function Rules({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <Checker lang={lang} />
      <h2>照順序問這 {FUGE_STEPS.length} 題</h2>
      <p>
        只看接縫左邊的那個詞，問到第一個「是」就停。只靠這 {FUGE_STEPS.length} 題大約有 {RIGHT.rules}% 會對；再背完<Link to="?tab=words">「要背的詞」</Link>那 {LEARN_WORDS.length} 個，約 {RIGHT.learned}%。
      </p>
      <ExpandGroup>
        <div className="filler-list">
          {FUGE_STEPS.map((s, i) => (
            <Expandable
              key={s.rules[0]}
              className="filler"
              label="例子與例外"
              startOpen={i === 0}
              head={(
                <>
                  <span className="de-fuge-ask">{i + 1}. <Text>{s.ask}</Text></span>
                  <div className="filler-badges" style={{ marginTop: '0.35rem' }}>
                    <span className={`kind-badge ${s.s ? 'k-sense' : 'k-same'}`}>{s.then}</span>
                    <span className="muted small">{s.share}% 的詞這樣</span>
                  </div>
                </>
              )}
            >
              <p><Text>{s.why}</Text></p>
              <Compounds lang={lang} list={s.examples} />
              {s.but.map((b) => <div key={b.note}><p><b>注意：</b><Text>{b.note}</Text></p><Compounds lang={lang} list={b.words} /></div>)}
            </Expandable>
          ))}
        </div>
      </ExpandGroup>
      <h2>三個常見的誤會</h2>
      <ul>
        <li><b>「s 是第二格。」</b>不是。<span lang="de">die Regierung</span> 的第二格沒有 s，複合詞卻是 <span lang="de">Regierungskrise</span>。它只是連接兩個詞，德文叫 <span lang="de">Fugen-s</span>。</li>
        <li><b>「要看後面那個詞。」</b>幾乎不用。同一個詞當第一個詞時，接法通常都一樣：<span lang="de">Arbeitsplatz、Arbeitszeit、Arbeitsamt</span>。所以背 <b lang="de">Arbeits-</b> 這一塊就好，不用一個一個背。</li>
        <li><b>「長的字從頭看。」</b>要看最後一個接縫。<span lang="de">Arbeitsmarktpolitik</span> 的接縫在 <span lang="de">Arbeitsmarkt</span> 後面，<span lang="de">Markt</span> 不加，所以沒有 s。</li>
      </ul>
    </>
  );
}

const LEARN_ENTRY = (w: LearnWord): WordEntry => ({
  text: w.examples[0].word,
  gloss: `${w.examples[0].zh}（${w.noun} → ${asFirst(w.noun, w.examples[0].stem.length < w.noun.length ? `-e${w.link}` : w.link)}-）`,
});

/** The nouns the news puts first most often, by what follows them. */
function Frequent({ lang, all }: { lang: LanguageModule; all: Map<string, NounLinks> }) {
  const top = [...all].slice(0, 200);
  const groups = [
    { title: '加 s', of: (l: string) => hasS(l) },
    { title: '什麼都不加', of: (l: string) => l === '' },
    { title: '加 -n-、-en-、-er-、-e-', of: (l: string) => ['n', 'en', 'er', 'e', '~'].includes(l) },
    { title: '去掉 -e', of: (l: string) => l === '-e' },
  ];
  return (
    <>
      {groups.map((g) => {
        const list = top.filter(([, n]) => g.of(n.uses[0].link));
        return (
          <Fragment key={g.title}>
            <h3>{g.title}（{list.length}）</h3>
            <p className="de-fuge-freq">
              {list.map(([noun, n]) => (
                <span key={noun}><InlineWord lang={lang} text={n.uses[0].words[0]} label={<span lang="de">{asFirst(noun, n.uses[0].link)}-</span>} /></span>
              ))}
            </p>
          </Fragment>
        );
      })}
    </>
  );
}

function Words({ lang }: { lang: LanguageModule }) {
  const [q, setQ] = useState('');
  const { links, failed } = useData();
  const match = (w: LearnWord) => textMatches(q, [w.noun, w.zh, ...[...w.examples, ...(w.but?.words ?? [])].flatMap((c) => [c.word, c.zh])]);
  return (
    <>
      <p>規則猜不到、又非常常用的 {LEARN_WORDS.length} 個詞。連著後面的橫線一起背：不是背 <span lang="de">Arbeit</span>，是背 <b lang="de">Arbeits-</b>。</p>
      <div className="toolbar">
        <label className="field inline" style={{ flex: '1 1 14rem' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="例如 Land、戰爭" aria-label="搜尋要背的詞" />
        </label>
        <AddSet lang={lang} words={LEARN_WORDS.map(LEARN_ENTRY)} what="每個詞的第一個例子" />
      </div>
      {LEARN.map((g) => {
        const words = g.words.filter(match);
        return words.length ? (
          <section key={g.title}>
            <h2>{g.title}（{words.length}）</h2>
            <p className="muted">{g.note}</p>
            <div className="de-fuge-grid">
              {words.map((w) => (
                <div key={w.noun}>
                  <span className="de-fuge-first" lang="de">{w.examples[0].stem}<b className="de-fuge">{w.link}</b>-</span> <span className="muted">{w.zh}</span>
                  <Compounds lang={lang} list={w.examples} />
                  {w.but ? <><p className="small muted" style={{ marginBottom: 0 }}>{w.but.note}：</p><Compounds lang={lang} list={w.but.words} /></> : null}
                </div>
              ))}
            </div>
          </section>
        ) : null;
      })}
      <h2>最常當第一個詞的 200 個名詞</h2>
      <p>依「能組出多少複合詞」取前 200 個（字典加上約 2.2 萬篇 tagesschau 報導）。點一下看它最常見的複合詞。</p>
      {links ? <Frequent lang={lang} all={links} /> : <p className="muted">{failed ? '資料載入失敗，請重新整理頁面再試。' : '正在載入…'}</p>}
    </>
  );
}

function Traps({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <h2>後面是動詞：Arbeitgeber 沒有 s</h2>
      <p>第一個詞如果是後面那個動詞的受詞（<span lang="de">Arbeit geben</span>），多半不加 s。同一個詞接一般名詞時照樣加。</p>
      <ul className="de-syns">
        {VERB_COMPOUNDS.map((v) => (
          <li key={v.plain.word}>
            <Joined lang={lang} c={v.plain} /> <span className="muted">{v.plain.zh}</span>
            <div className="small"><span className="muted">來自</span> <span lang="de">{v.phrase}</span><span className="muted">；比較</span> <Joined lang={lang} c={v.linked} /> <span className="muted">{v.linked.zh}</span></div>
          </li>
        ))}
      </ul>
      <h2>接法不同，意思也不同</h2>
      <div className="de-fuge-grid">
        {MEANINGS.map((m) => (
          <div key={m.noun}>
            <span className="de-fuge-first" lang="de">{m.noun}</span>
            <p className="small" style={{ margin: '0.2rem 0' }}><Text>{m.tip}</Text></p>
            <Compounds lang={lang} list={m.words} />
          </div>
        ))}
      </div>
      <h2>兩種寫法都有人用</h2>
      <p>看到哪一種都不用懷疑自己。數字是約 2.2 萬篇 tagesschau 報導（2018–2023）裡出現的次數，含變化形；自己寫的時候用次數多的那一種。</p>
      <ul className="de-syns">
        {BOTH.map((b) => (
          <li key={b.s.word}>
            <span className="muted">{b.s.zh}</span>
            <div><Joined lang={lang} c={b.s} /> <span className="muted small">{b.news[0]} 次</span></div>
            <div><Joined lang={lang} c={b.plain} /> <span className="muted small">{b.news[1]} 次</span></div>
            <div className="small">{b.note}</div>
          </li>
        ))}
      </ul>
      <h2>形容詞也照同一套</h2>
      <Compounds lang={lang} list={ADJECTIVES} />
      <h2>省略後半時，s 要留著</h2>
      <p>兩個複合詞共用後半，前一個只寫到橫線，連接的 s 不能丟：</p>
      <ul className="de-syns">
        <li><span lang="de">Arbeits- und Sozialministerium</span> <span className="muted">勞動與社會部</span></li>
        <li><span lang="de">Regierungs- und Oppositionsparteien</span> <span className="muted">執政黨與在野黨</span></li>
        <li><span lang="de">Verkaufs- und Einkaufspreise</span> <span className="muted">售價與進價</span></li>
      </ul>
    </>
  );
}

function Quiz({ lang }: { lang: LanguageModule }) {
  const deck = useDeck(FUGE_QUIZ.length);
  const [picked, setPicked] = useState<string | null>(null);
  const x = FUGE_QUIZ[deck.at];
  const options = [x.right.word, ...x.wrong].sort();
  const done = picked !== null;
  return (
    <div className="tool-card quiz">
      <p className="sentence" lang="de">{x.first} ＋ {x.second}</p>
      <p className="muted">{x.zh}</p>
      <div className="de-options">
        {options.map((o) => (
          <button
            key={o} type="button" disabled={done}
            className={`chip${!done ? '' : o === x.right.word ? ' pitfall-good' : o === picked ? ' pitfall-bad' : ''}`}
            onClick={() => { setPicked(o); deck.answer(o === x.right.word); }}
          >
            <b lang="de">{o}</b>
          </button>
        ))}
      </div>
      {done ? (
        <>
          <p>{x.why}</p>
          <div className="row de-quiz-next">
            <span className={`verdict ${picked === x.right.word ? 'good' : 'bad'}`}>{picked === x.right.word ? '✓ 對了！' : <>✗ 是 <span lang="de">{x.right.word}</span></>}</span>
            <SpeakButton text={x.right.word} lang={lang.ttsLang} />
            <button type="button" className="btn primary" onClick={() => { setPicked(null); deck.next(); }}>下一題 →</button>
          </div>
        </>
      ) : null}
      <p className="muted small">答對 <b>{deck.score.right}</b> / {deck.score.total} 題</p>
    </div>
  );
}

export default function FugenTopic({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        <b lang="de">Arbeitsplatz</b> 有 s，<b lang="de">Haustür</b> 沒有；<b lang="de">Regierungskrise</b> 有，<b lang="de">Umweltkrise</b> 沒有。這個 s 看起來像隨便加的，其實大部分猜得到，關鍵在<b>第一個詞長什麼樣子</b>。
      </p>
      <div className="callout">
        <p><b>一句話版本：</b><Text>-ung、-heit、-keit、-schaft、-ion、-tät 一定加；以 s 的音或 -e 結尾的不加</Text>；有前綴的動詞名詞（<span lang="de">Vertrag、Beruf</span>）加；一個音節的多半不加，例外要背。</p>
        <p className="muted small">百分比是拿約 2.3 萬個複合詞（德文字典加上 tagesschau 報導的用字）實際數出來的。</p>
      </div>
      <TopicTabs
        tabs={[
          { id: 'rules', label: '怎麼判斷', content: <Rules lang={lang} /> },
          { id: 'words', label: `要背的詞（${LEARN_WORDS.length}）`, content: <Words lang={lang} /> },
          { id: 'traps', label: '容易弄錯', content: <Traps lang={lang} /> },
          {
            id: 'quiz',
            label: '練習',
            content: (
              <>
                <h2>接起來要怎麼寫（{FUGE_QUIZ.length} 題）</h2>
                <p>先想第一個詞屬於哪一題，再選。選完會說明用的是哪一條。</p>
                <Quiz lang={lang} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
