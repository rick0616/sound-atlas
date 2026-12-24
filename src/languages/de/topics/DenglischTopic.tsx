/**
 * Denglisch: English verbs with German endings, the gender of English nouns,
 * words that only look English, phrases copied from English, and office talk,
 * with a quiz on articles and participles. Data: denglisch.ts.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import { SentenceRow, SpokenLine, TopicTabs } from '../../../components/TopicKit';
import { ARTICLE, type Gender } from '../lexicon';
import {
  CALQUES, DENG_NOUNS, DENG_VERBS, NOUN_GROUPS, OFFICE, PSEUDO, VERB_RULES, VERDICT, type DengNoun, type DengVerb,
} from './denglisch';
import { useDeck } from './useDeck';

const Der = ({ g }: { g: Gender }) => <span className={`de-art g-${g}`}>{ARTICLE[g]}</span>;

/** der Job; der / das Blog */
const Articles = ({ n }: { n: DengNoun }) => <>{n.genders.map((g, i) => <span key={g}>{i ? ' / ' : ''}<Der g={g} /></span>)}</>;

const said = (n: DengNoun) => `${ARTICLE[n.genders[0]]} ${n.text}`;

function Verbs({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        英文動詞進了德文就照德文變化，而且一律是弱變化（像 <span lang="de">machen – macht – gemacht</span>）。會猜錯的只有幾種，先看規則，再看表。
      </p>
      {(Object.keys(VERB_RULES) as DengVerb['rule'][]).map((rule) => (
        <section key={rule}>
          <h3>{VERB_RULES[rule].title}</h3>
          <p>{VERB_RULES[rule].desc}</p>
          <div className="table-wrap de-wide">
            <table>
              <thead><tr><th>動詞</th><th>er …</th><th>Partizip II</th><th>德文怎麼說</th><th>例句</th></tr></thead>
              <tbody>
                {DENG_VERBS.filter((v) => v.rule === rule).map((v) => (
                  <tr key={v.inf}>
                    <td><InlineWord lang={lang} text={v.inf} gloss={v.zh} /><div className="muted small">{v.zh}</div></td>
                    <td lang="de">{v.pres3}</td>
                    <td lang="de"><b>{v.p2}</b>{v.p2b ? <div className="muted small">{v.p2b}</div> : null}</td>
                    <td lang="de">{v.de}</td>
                    <td><SpokenLine tap lang={lang} text={v.ex.de} gloss={v.ex.zh}>{v.note ? <div className="muted small">{v.note}</div> : null}</SpokenLine></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}

function Nouns({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>英文名詞沒有性，德文一定要給一個。大多有跡可循；複數大多加 -s，加了 -s 的第三格就不再加 -n：<span lang="de">mit den Handys</span>。</p>
      {NOUN_GROUPS.map((g) => (
        <section key={g.id}>
          <h3>{g.title}</h3>
          <p>{g.rule}</p>
          <div className="table-wrap de-wide">
            <table>
              <thead><tr><th>單數</th><th>複數</th><th>意思</th><th>怎麼記</th></tr></thead>
              <tbody>
                {DENG_NOUNS.filter((n) => n.group === g.id).map((n) => (
                  <tr key={n.text}>
                    <td><Articles n={n} /> <InlineWord lang={lang} text={n.text} gloss={n.zh} /></td>
                    <td lang="de">{n.plural ? <>die {n.plural}</> : '—'}</td>
                    <td>{n.zh}</td>
                    <td>{n.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}

function Pseudo({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <h2>看起來像英文，英文卻不這樣說</h2>
      <p>這些字英文好的人反而容易聽錯，對英國人、美國人說也會鬧笑話。</p>
      <div className="table-wrap de-wide">
        <table>
          <thead><tr><th>德文</th><th>意思</th><th>英文其實說</th><th>小心</th></tr></thead>
          <tbody>
            {PSEUDO.map((p) => (
              <tr key={p.de}>
                <td><span className="row"><SpeakButton text={p.de} lang={lang.ttsLang} /><b lang="de">{p.de}</b></span></td>
                <td>{p.zh}</td>
                <td lang="en">{p.en}</td>
                <td>{p.trap}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>字是德文，說法是英文</h2>
      <p>英文直譯過來的說法。有的早就進了日常德文，有的寫在考卷上會被扣分，標籤寫了差別。</p>
      <div className="filler-list">
        {CALQUES.map((c) => (
          <div className="filler" key={c.text}>
            <div className="filler-head">
              <div className="filler-main">
                <span className="filler-word" lang="de">{c.text}</span>
                <SpeakButton text={c.text} lang={lang.ttsLang} />
                <span>{c.zh}</span>
              </div>
              <div className="filler-badges"><span className={`badge ${VERDICT[c.verdict].cls}`}>{VERDICT[c.verdict].label}</span></div>
            </div>
            <p className="small muted">← <span lang="en">{c.from}</span></p>
            <p><b>德文本來說：</b><span lang="de">{c.better}</span></p>
            <p className="muted filler-note">{c.note}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Office({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>德國辦公室裡，這種句子每天聽得到。聽懂上面那句，自己寫正式信件時用下面那句。</p>
      <div className="filler-list">
        {OFFICE.map((o) => (
          <div className="filler" key={o.deng}>
            <ul className="sentences filler-examples">
              <SentenceRow tap lang={lang} tag="Denglisch" text={o.deng} />
              <SentenceRow tap lang={lang} tag="Deutsch" text={o.de} gloss={o.zh} />
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

const GENDERS: Gender[] = ['m', 'f', 'n'];
/** Only nouns with one gender can be asked for it. */
const QUIZ_NOUNS = DENG_NOUNS.filter((n) => n.genders.length === 1);
const QUESTIONS = [...QUIZ_NOUNS.map((n) => ({ n })), ...DENG_VERBS.map((v) => ({ v }))] as ({ n: DengNoun; v?: undefined } | { v: DengVerb; n?: undefined })[];

/** The three participles in an order that does not give the right one away, but stays the same for one verb. */
const optionsOf = (v: DengVerb) => [v.p2, ...v.wrong].sort((a, b) => (a < b ? -1 : 1));

function Quiz({ lang }: { lang: LanguageModule }) {
  const deck = useDeck(QUESTIONS.length);
  const [picked, setPicked] = useState<string | null>(null);
  const { n, v } = QUESTIONS[deck.at];
  const options = n ? GENDERS.map((g) => ARTICLE[g]) : optionsOf(v);
  const right = n ? ARTICLE[n.genders[0]] : v.p2;
  return (
    <div className="tool-card quiz">
      <p className="sentence" lang="de">
        {n ? <><span className="pattern">＿＿</span> {n.text}</> : <>{v.inf} – er {v.pres3} – <span className="pattern">＿＿＿</span></>}
        {' '}<span className="muted small" lang="zh-Hant">{n ? n.zh : v.zh}</span>
      </p>
      <div className="chips de-options">
        {options.map((o) => (
          <button
            key={o} type="button" disabled={picked !== null}
            className={`chip${picked === null ? '' : o === right ? ' pitfall-good' : o === picked ? ' pitfall-bad' : ''}`}
            onClick={() => { setPicked(o); deck.answer(o === right); }}
          >
            <b lang="de">{o}</b>
          </button>
        ))}
      </div>
      {picked === null ? null : (
        <>
          <p className={`verdict ${picked === right ? 'good' : 'bad'}`}>
            {picked === right ? '✓ 對了！' : '✗ 答案是 '}<b lang="de">{n ? said(n) : v.p2}</b>
          </p>
          {n ? (
            <p>{n.why}{n.plural ? <>。複數 <span lang="de">die {n.plural}</span></> : null}</p>
          ) : (
            <p>{VERB_RULES[v.rule].desc}{v.p2b ? <>也看得到 <span lang="de">{v.p2b}</span>。</> : null}</p>
          )}
          <div className="row de-quiz-next">
            <SpeakButton text={n ? said(n) : v.ex.de} lang={lang.ttsLang} />
            {v ? <span lang="de">{v.ex.de}</span> : null}
            <button type="button" className="btn primary" onClick={() => { setPicked(null); deck.next(); }}>下一題 →</button>
          </div>
        </>
      )}
      <p className="muted small">答對 <b>{deck.score.right}</b> / {deck.score.total} 題</p>
    </div>
  );
}

export default function DenglischTopic({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        <span lang="de">Ich hab das Meeting gecancelt.</span> 這種句子在辦公室、朋友群組、網路上到處都是。難的不是認出英文，而是<b>變成德文之後</b>：動詞怎麼變、名詞是 der、die 還是 das，以及哪些字其實不是英文的意思。
      </p>
      <div className="callout">
        <p>
          最常用的 Denglisch 單字收在<Link to={`/${lang.code}/vocab/talk?theme=talk-denglisch`}>〈口語單字〉</Link>，可以整組加入單字卡。日常對話怎麼接、怎麼聽出被縮短的字，見<Link to={`/${lang.code}/topics/umgangssprache`}>〈口語德文〉</Link>。
        </p>
      </div>
      <TopicTabs
        tabs={[
          { id: 'verbs', label: `動詞變化（${DENG_VERBS.length}）`, content: <Verbs lang={lang} /> },
          { id: 'nouns', label: `der／die／das（${DENG_NOUNS.length}）`, content: <Nouns lang={lang} /> },
          { id: 'pseudo', label: '假英文與直譯', content: <Pseudo lang={lang} /> },
          { id: 'office', label: '辦公室對照', content: <Office lang={lang} /> },
          {
            id: 'quiz',
            label: '練習',
            content: (
              <>
                <h2>選冠詞、選過去分詞（{QUESTIONS.length} 題）</h2>
                <Quiz lang={lang} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
