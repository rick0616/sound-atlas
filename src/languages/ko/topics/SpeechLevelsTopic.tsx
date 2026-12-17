import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import {
  HONORIFIC_KIND_LABEL,
  HONORIFIC_PAIRS,
  LEVEL_COMPARE,
  PITFALLS,
  SCENARIOS,
  SPEECH_LEVELS,
  SWITCH_PHRASES,
  type HonorificKind,
} from './speechLevels';

const HONORIFIC_KINDS = Object.keys(HONORIFIC_KIND_LABEL) as HonorificKind[];

function WordWithPron({ lang, text, gloss }: { lang: LanguageModule; text: string; gloss?: string }) {
  const pron = lang.analyze?.(text).output;
  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={text} gloss={gloss} />
      {pron && pron !== text ? <span className="chip-pron"> [{pron}]</span> : null}
    </span>
  );
}

function SentenceRow({
  lang,
  text,
  gloss,
  tag,
}: {
  lang: LanguageModule;
  text: string;
  gloss: string;
  tag?: string;
}) {
  return (
    <li>
      <SpeakButton text={text} lang={lang.ttsLang} />
      <div>
        {tag ? <span className="who-tag">{tag}</span> : null}
        <div lang={lang.code} className="sentence">{text}</div>
        <div className="muted">{gloss}</div>
      </div>
      {lang.analyze ? (
        <Link className="small-link" to={`/${lang.code}/lookup?q=${encodeURIComponent(text.replace(/[.?!…]/g, ''))}`}>
          看發音
        </Link>
      ) : null}
    </li>
  );
}

export default function SpeechLevels({ lang }: { lang: LanguageModule }) {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [kind, setKind] = useState<HonorificKind | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const pairs = kind ? HONORIFIC_PAIRS.filter((p) => p.kind === kind) : HONORIFIC_PAIRS;
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        韓語常讓人卡關的不是不會變化，而是「現在到底該講 {w('반말', '半語')} 還是 {w('존댓말', '敬語')}？」
        關鍵在於把韓語的敬語拆成<b>兩條獨立的軸</b>：一條看<b>「你跟誰說話」</b>（決定句尾用 습니다／해요／해），
        另一條看<b>「句子裡做動作的人或對象是誰」</b>（決定動詞要不要加 -(으)시- 或換成敬語詞彙）。
      </p>

      <div className="vs">
        <div className="card">
          <div className="card-title">聽者是朋友（半語）＋ 主角是媽媽（敬語）</div>
          <p>跟好朋友講話用半語句尾，但媽媽是長輩，動作還是要加 -(으)시-：</p>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text="엄마가 아직 안 오셨어." gloss="媽媽還沒來。" />
          </ul>
        </div>
        <div className="card">
          <div className="card-title">聽者是主管（敬語）＋ 主角是自己（一般）</div>
          <p>對主管要禮貌用 해요체／합쇼체，但說自己的事不能加 -(으)시-：</p>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text="저는 어제 먼저 퇴근했어요." gloss="我昨天先下班了。" />
          </ul>
        </div>
      </div>

      <h2>現在該用哪一種？情境判斷器</h2>
      <p className="muted">點一個對象或場合，看建議語體、原因和實際例句。</p>
      <div className="tool-card scenario-box">
        <div className="chips">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`chip ${s.id === scenario.id ? 'on' : ''}`}
              onClick={() => setScenarioId(s.id)}
            >
              <b>{s.label}</b>
            </button>
          ))}
        </div>
        <div className="scenario-head">
          <div>
            <h3 style={{ margin: '0.2rem 0' }}>{scenario.label}</h3>
            <div className="muted small">{scenario.who}</div>
          </div>
          <span className="scenario-rec">{scenario.recommended}</span>
        </div>
        <p style={{ margin: 0 }}>{scenario.why}</p>
        <ul className="sentences filler-examples">
          {scenario.examples.map((ex) => (
            <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss} />
          ))}
        </ul>
        <div className="scenario-caution">
          <b>提醒：</b>{scenario.caution}
        </div>
      </div>

      <h2>四種最常用語體與同句對照</h2>
      <p>
        傳統文法把韓語語體分六七種，但現代日常會主動用到的其實只有下面四種
        （{w('하게체')}、{w('하오체')} 多半只在古裝劇或少數年長者身上聽到，先認得即可）。
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>語體</th>
              <th>典型語尾</th>
              <th>語氣</th>
              <th>使用時機</th>
              <th>文法</th>
            </tr>
          </thead>
          <tbody>
            {SPEECH_LEVELS.map((l) => (
              <tr key={l.id}>
                <td><b>{l.name}</b> <small className="muted">{l.native}</small></td>
                <td className="mono">{l.endings}</td>
                <td>{l.tone}</td>
                <td>{l.when}</td>
                <td>
                  {l.grammarId && l.grammarLabel ? (
                    <Link to={`/${lang.code}/grammar/${l.grammarId}`}>{l.grammarLabel}</Link>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="muted">同一個意思在四種語體怎麼說（點任何一格可以聽發音與音變）：</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>意思</th>
              <th>합쇼체（格式敬語）</th>
              <th>해요체（禮貌口語）</th>
              <th>반말（半語）</th>
              <th>해라체（書面／獨白）</th>
            </tr>
          </thead>
          <tbody>
            {LEVEL_COMPARE.map((row) => {
              const suffix = row.question ? '?' : null;
              return (
                <tr key={row.meaning}>
                  <td><b>{row.meaning}</b></td>
                  <td lang={lang.code}>{w(row.hapsyo, `${row.meaning}（합쇼체）`)}{suffix}</td>
                  <td lang={lang.code}>{w(row.haeyo, `${row.meaning}（해요체）`)}{suffix}</td>
                  <td lang={lang.code}>{w(row.banmal, `${row.meaning}（반말）`)}{suffix}</td>
                  <td lang={lang.code}>{w(row.haera, `${row.meaning}（해라체）`)}{suffix}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>敬語不是只有句尾：詞彙與助詞替換</h2>
      <p>
        當句子裡的主角或動作對象是長輩、老師、上司或客戶時，除了在一般動詞後加上{' '}
        <Link to={`/${lang.code}/grammar/honorific-seyo`}>-(으)시-</Link>（例如 가다 → 가시다），
        有一批高頻動詞、名詞和助詞必須<b>整組換成敬語專用字</b>。
      </p>
      <div className="chips" style={{ marginBottom: '0.6rem' }}>
        <button type="button" className={`chip ${kind === null ? 'on' : ''}`} onClick={() => setKind(null)}>
          <b>全部</b>
          <small>{HONORIFIC_PAIRS.length}</small>
        </button>
        {HONORIFIC_KINDS.map((k) => (
          <button key={k} type="button" className={`chip ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>
            <b>{HONORIFIC_KIND_LABEL[k]}</b>
            <small>{HONORIFIC_PAIRS.filter((p) => p.kind === k).length}</small>
          </button>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>一般</th>
              <th>敬語／謙讓</th>
              <th>意思</th>
              <th>例句</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((p) => (
              <tr key={p.plain.join('/') + p.honorific.join('/')}>
                <td lang={lang.code}>
                  {p.plain.map((word, idx) => (
                    <Fragment key={word}>
                      {idx > 0 ? <span className="muted"> ／ </span> : null}
                      {w(word, `${p.meaning}（一般）`)}
                    </Fragment>
                  ))}
                </td>
                <td lang={lang.code}>
                  {p.honorific.map((word, idx) => (
                    <Fragment key={word}>
                      {idx > 0 ? <span className="muted"> ／ </span> : null}
                      <WordWithPron lang={lang} text={word} gloss={`${p.meaning}（敬語）`} />
                    </Fragment>
                  ))}
                </td>
                <td>{p.meaning}</td>
                <td>
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    <SpeakButton text={p.example} lang={lang.ttsLang} />
                    <div>
                      <div lang={lang.code}>{p.example}</div>
                      <div className="muted small">{p.exampleGloss}</div>
                      {p.note ? <div className="muted small">{p.note}</div> : null}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>怎麼從敬語換成半語？（말 놓기）</h2>
      <ol>
        <li><b>起手一律先用 해요체：</b>除非對方明顯是小孩子，不然認識新朋友、遇到店員或網友都先講敬語。</li>
        <li><b>同齡人也要先問一句：</b>確認彼此同年後，主動問「{w('말 놓을까요', '要換半語嗎')}？」再一起切換，最自然不尷尬。</li>
        <li><b>有年齡或輩分差時，由年長方先提議：</b>年紀小的一方通常不主動要求對哥哥姊姊或前輩講半語；等對方說「{w('말 편하게 해', '講半語就好')}」再換。</li>
        <li><b>職場與公開場合切回敬語：</b>私下很熟的同事或前輩，在開會、簡報、傳正式群組訊息或有外人在場時，都會自然切回敬語。</li>
      </ol>
      <div className="callout">
        <p>
          <b>什麼是「반존대」（半敬語）？</b>跟學長姐、熟識的前輩或網友熟到某個程度時，常會看到「句尾還保留 요，
          但語氣、詞彙和稱呼已經像朋友一樣親近」（例如「언니, 이거 진짜 맛있어<b>요</b>!」「그니까<b>요</b> ㅋㅋ」）。
          介於完全敬語與純半語之間，是很舒服的緩衝帶。
        </p>
      </div>
      <ul className="sentences">
        {SWITCH_PHRASES.map((sp) => (
          <SentenceRow key={sp.text} lang={lang} text={sp.text} gloss={sp.gloss} tag={sp.who} />
        ))}
      </ul>

      <h2>最容易踩的 5 個敬語地雷</h2>
      <div className="pitfall-list">
        {PITFALLS.map((pf) => (
          <div key={pf.id} className="pitfall">
            <div className="card-title">{pf.title}</div>
            {pf.wrong || pf.right ? (
              <div className="pitfall-pair">
                {pf.wrong ? <span className="pitfall-bad">× {pf.wrong}</span> : null}
                {pf.right ? <span className="pitfall-good">○ {pf.right}</span> : null}
              </div>
            ) : null}
            <p style={{ margin: '0.35rem 0 0' }}>{pf.body}</p>
          </div>
        ))}
      </div>

      <h2>敬語裡常遇到的音變</h2>
      <ul>
        <li>
          <b>鼻音化（<Link to={`/${lang.code}/rules/nasalization`}>비음화</Link>）：</b>
          -(스)ㅂ니다 的 ㅂ 遇到 ㄴ 一定鼻音化：
          {w('감사합니다', '謝謝')} <span className="chip-pron">[감사함니다]</span>、
          {w('알겠습니다', '知道了')} <span className="chip-pron">[알겓씀니다]</span>、
          {w('뵙겠습니다', '再見／拜見')} <span className="chip-pron">[뵙껟씀니다]</span>；
          {w('존댓말', '敬語')} 的 ㅅ 先代表音化成 ㄷ 再鼻音化唸 <span className="chip-pron">[존댄말]</span>。
        </li>
        <li>
          <b>ㅎ 脫落與激音化（<Link to={`/${lang.code}/rules/h-deletion`}>ㅎ 탈락</Link>・<Link to={`/${lang.code}/rules/aspiration`}>거센소리되기</Link>）：</b>
          {w('괜찮아요', '沒關係')} 唸 <span className="chip-pron">[괜차나요]</span>，
          但接 -습니다 時 ㅎ+ㅅ 變緊音：{w('괜찮습니다')} <span className="chip-pron">[괜찬씀니다]</span>；
          {w('편찮으시다', '身體不適')} 唸 <span className="chip-pron">[편차느시다]</span>；
          換半語的「{w('말 놓기')}」因為 ㅎ+ㄱ 跨音節激音化唸 <span className="chip-pron">[말 노키]</span>。
        </li>
        <li>
          <b>緊音化（<Link to={`/${lang.code}/rules/tensification`}>경음화</Link>）：</b>
          {w('높임법', '敬語法')} 唸 <span className="chip-pron">[노핌뻡]</span>、
          {w('압존법', '壓尊法')} 唸 <span className="chip-pron">[압쫀뻡]</span>。
        </li>
        <li>
          <b>延伸閱讀：</b>想知道日常聊天裡那些同時區分半語／敬語的高頻反應詞（{w('맞아요')}／{w('맞아')}、{w('그렇군요')}／{w('그렇구나')}、{w('있잖아요')}／{w('있잖아')}），
          見 <Link to={`/${lang.code}/topics/fillers`}>〈口語填充詞與連接詞〉</Link>。
        </li>
      </ul>
    </>
  );
}
