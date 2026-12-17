import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import {
  CATEGORY_LABEL,
  COLOR_REDUPS,
  PATTERN_LABEL,
  REDUPLICATED,
  SOUND_SYMBOL_GROUPS,
  type RedupCategory,
  type RedupItem,
  type RedupPattern,
} from './reduplicated';

const CATEGORIES = Object.keys(CATEGORY_LABEL) as RedupCategory[];
const PATTERNS = Object.keys(PATTERN_LABEL) as RedupPattern[];

function WordWithPron({ lang, text, gloss }: { lang: LanguageModule; text: string; gloss?: string }) {
  const pron = lang.analyze?.(text).output;
  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={text} gloss={gloss} />
      {pron && pron !== text ? <span className="chip-pron"> [{pron}]</span> : null}
    </span>
  );
}

function matchesQuery(item: RedupItem, query: string): boolean {
  const q = query.toLowerCase();
  const hay = [
    item.text,
    item.adverbStem ?? '',
    item.pair?.text ?? '',
    item.pair?.diff ?? '',
    item.meaning,
    item.note ?? '',
    item.example.text,
    item.example.gloss,
  ]
    .join('\n')
    .toLowerCase();
  return hay.includes(q);
}

function RedupCard({ lang, item }: { lang: LanguageModule; item: RedupItem }) {
  return (
    <div className="filler">
      <div className="filler-head">
        <div className="filler-main">
          <span className="filler-word" lang={lang.code}>
            <WordWithPron lang={lang} text={item.text} gloss={item.meaning} />
          </span>
          {item.adverbStem ? (
            <span className="filler-variants" lang={lang.code}>
              <small className="muted">副詞形</small>
              <InlineWord lang={lang} text={item.adverbStem} gloss={`${item.text} 的副詞形｜${item.meaning}`} />
            </span>
          ) : null}
        </div>
        <div className="filler-badges">
          <span className={`kind-badge rc-${item.category}`}>{CATEGORY_LABEL[item.category].title}</span>
          <span className="badge">{PATTERN_LABEL[item.pattern].title}</span>
        </div>
      </div>

      <p className="filler-meaning">{item.meaning}</p>

      {item.pair ? (
        <div className="redup-pair" lang={lang.code}>
          <span className="muted">對比：</span>
          <WordWithPron lang={lang} text={item.pair.text} gloss={item.pair.diff} />{' '}
          <span className="muted small">（{item.pair.diff}）</span>
        </div>
      ) : null}

      <ul className="sentences filler-examples">
        <li>
          <SpeakButton text={item.example.text} lang={lang.ttsLang} />
          <div>
            <div lang={lang.code} className="sentence">{item.example.text}</div>
            <div className="muted">{item.example.gloss}</div>
          </div>
          {lang.analyze ? (
            <Link
              className="small-link"
              to={`/${lang.code}/lookup?q=${encodeURIComponent(item.example.text.replace(/[.?!…]/g, ''))}`}
            >
              看發音
            </Link>
          ) : null}
        </li>
      </ul>

      {item.note ? <p className="muted filler-note">{item.note}</p> : null}
    </div>
  );
}

export default function Reduplicated({ lang }: { lang: LanguageModule }) {
  const [groupId, setGroupId] = useState(SOUND_SYMBOL_GROUPS[0].id);
  const [category, setCategory] = useState<RedupCategory | null>(null);
  const [pattern, setPattern] = useState<RedupPattern | null>(null);
  const [q, setQ] = useState('');

  const group = SOUND_SYMBOL_GROUPS.find((g) => g.id === groupId) ?? SOUND_SYMBOL_GROUPS[0];
  const query = q.trim();
  const list = REDUPLICATED.filter(
    (item) =>
      (!category || item.category === category) &&
      (!pattern || item.pattern === pattern) &&
      (!query || matchesQuery(item, query)),
  );
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        韓文最讓人著迷也最難靠字典死背的，是一整批把「聲音、畫面、觸感、情緒」直接寫進音節裡的<b>疊字形容詞與擬態詞</b>
        （첩어 형용사 · 의태어）。從吃播天天喊的 {w('바삭바삭하다', '酥脆')}、{w('쫄깃쫄깃하다', 'Q彈')}，
        到形容情緒的 {w('싱숭생숭하다', '心神不寧')}、{w('찝찝하다', '心裡毛毛的')}，只要抓到母音與子音的規律，就能聽聲音就猜出畫面感。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何韓文字可以聽發音並看音變拆解；點例句左邊的 🔊 可聽整句朗讀，點「看發音」會跳到發音查詢頁看整句的連音與音變。
        </p>
      </div>

      <h2>母音陰陽調和與子音三階強弱</h2>
      <p>
        韓文把母音分成<b>陽性母音</b>（ㅏ、ㅗ：輕巧、明亮、小而可愛）與<b>陰性母音</b>（ㅓ、ㅜ：龐大、沉重、昏暗或帶負面感），
        再搭配子音三階強弱（<b>平音 → 緊音 → 送氣音</b>）把力道往上拉。點下面任何一組立刻對比差別：
      </p>

      <div className="tool-card scenario-box">
        <div className="chips">
          {SOUND_SYMBOL_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`chip ${g.id === group.id ? 'on' : ''}`}
              onClick={() => setGroupId(g.id)}
            >
              <b>{g.title}</b>
              <small>{g.kind === 'vowel' ? '母音對比' : '子音強弱'}</small>
            </button>
          ))}
        </div>
        <p style={{ margin: 0 }}>{group.concept}</p>
        <div className={`redup-contrast ${group.forms.length === 3 ? 'cols-3' : ''}`}>
          {group.forms.map((f) => (
            <div key={f.text} className="redup-card">
              <div className="small muted">{f.label}</div>
              <div className="filler-word" lang={lang.code} style={{ margin: '0.2rem 0' }}>
                <WordWithPron lang={lang} text={f.text} gloss={f.nuance} />
              </div>
              <p className="small" style={{ margin: '0.25rem 0 0.5rem' }}>{f.nuance}</p>
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <SpeakButton text={f.example} lang={lang.ttsLang} />
                <div>
                  <div lang={lang.code}>{f.example}</div>
                  <div className="muted small">{f.gloss}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2>{REDUPLICATED.length} 個高頻疊字形容詞速查</h2>
      <div className="toolbar">
        <div className="chips">
          <button type="button" className={`chip ${category === null ? 'on' : ''}`} onClick={() => setCategory(null)}>
            <b>全部</b>
            <small>{REDUPLICATED.length}</small>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${category === c ? 'on' : ''}`}
              onClick={() => setCategory(c)}
              title={CATEGORY_LABEL[c].desc}
            >
              <b>{CATEGORY_LABEL[c].title}</b>
              <small>{REDUPLICATED.filter((item) => item.category === c).length}</small>
            </button>
          ))}
        </div>
        <label className="field inline">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：한글、意思、例句" />
        </label>
      </div>

      <div className="tag-bar">
        <button type="button" className={`tag ${pattern === null ? 'on' : ''}`} onClick={() => setPattern(null)}>
          全部結構
        </button>
        {PATTERNS.map((p) => (
          <button
            key={p}
            type="button"
            className={`tag ${pattern === p ? 'on' : ''}`}
            onClick={() => setPattern(p)}
            title={PATTERN_LABEL[p].desc}
          >
            {PATTERN_LABEL[p].title}
            <small>{REDUPLICATED.filter((item) => item.pattern === p).length}</small>
          </button>
        ))}
      </div>

      {category ? <p className="muted">{CATEGORY_LABEL[category].desc}</p> : null}
      {pattern ? <p className="muted">{PATTERN_LABEL[pattern].desc}</p> : null}

      <div className="filler-list">
        {list.map((item) => (
          <RedupCard key={item.id} lang={lang} item={item} />
        ))}
        {!list.length ? <p className="empty">找不到符合的疊字形容詞。</p> : null}
      </div>

      <h2>顏色疊字：把深淺與好壞「唸」出來</h2>
      <p>
        韓文的顏色形容詞也能像這樣套上母音陰陽調和，變成帶質感和畫面細節的疊字：
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>基本色</th>
              <th>陽性（明亮・可愛・料理誘人）</th>
              <th>陰性（偏暗・大片・負面感）</th>
              <th>意思與用法</th>
            </tr>
          </thead>
          <tbody>
            {COLOR_REDUPS.map((row) => (
              <tr key={row.base}>
                <td lang={lang.code}>{w(row.base, row.meaning)}</td>
                <td lang={lang.code}><WordWithPron lang={lang} text={row.bright} gloss={row.meaning} /></td>
                <td lang={lang.code}>
                  {row.dark ? (
                    <WordWithPron lang={lang} text={row.dark} gloss={row.meaning} />
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>
                  <div><b>{row.meaning}</b></div>
                  <div className="muted small">{row.note}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>用法提醒：什麼時候可以拿掉 -하다？</h2>
      <div className="callout">
        <p><b>看結構判斷：</b>ABAB 型幾乎都能把 -하다 拿掉當副詞修飾動作；AA 型和部分 ABCB 型通常不能裸用。</p>
      </div>
      <ul>
        <li>
          <b>ABAB 型可直接當副詞：</b>修飾動詞時把 -하다 拿掉就行，如「바삭바삭 굽다」（烤得酥酥脆脆）、
          「반짝반짝 빛나다」（一閃一閃發亮）；要當句尾形容詞才加 -해요（바삭바삭해요）。
        </li>
        <li>
          <b>AA 型與部分 ABCB 型必須保留 -하다 / -하게：</b>像 {w('촉촉하다')}、{w('딱딱하다')}、{w('찝찝하다')}、
          {w('아기자기하다')}、{w('싱숭생숭하다')} 通常不能單講「× 촉촉」「× 찝찝」，修飾動詞要改用 -하게（촉촉하게 바르다）。
        </li>
        <li>
          <b>修飾名詞直接用 <Link to={`/${lang.code}/grammar/adnominal`}>-한</Link>：</b>
          不管是哪一型，放到名詞前面只要把 -하다 換成 -한 即可：촉촉한 케이크（濕潤的蛋糕）、알록달록한 옷（五彩繽紛的衣服）。
        </li>
      </ul>

      <h2>疊字形容詞最常觸發的音變</h2>
      <ul>
        <li>
          <b>收音 ㄱ/ㄷ/ㅂ ＋ 하다 激音化（<Link to={`/${lang.code}/rules/aspiration`}>거센소리되기</Link>）：</b>
          尾音遇上 ㅎ 會合併送氣：
          <WordWithPron lang={lang} text="바삭바삭하다" />、
          <WordWithPron lang={lang} text="촉촉하다" />、
          <WordWithPron lang={lang} text="쫄깃쫄깃하다" />、
          <WordWithPron lang={lang} text="답답하다" />、
          <WordWithPron lang={lang} text="시끌벅적하다" />。
        </li>
        <li>
          <b>鼻音化（<Link to={`/${lang.code}/rules/nasalization`}>비음화</Link>）：</b>
          前段尾音遇到 ㄴ/ㅁ 時會鼻音化：
          <WordWithPron lang={lang} text="눅눅하다" />、
          <WordWithPron lang={lang} text="노릇노릇하다" />、
          <WordWithPron lang={lang} text="들쑥날쑥하다" />。
        </li>
        <li>
          <b>緊音化（<Link to={`/${lang.code}/rules/tensification`}>경음화</Link>）：</b>
          ㄱ/ㄷ/ㅂ 收音後面常觸發緊音，加上字本身自帶的緊音，節奏非常明顯（見 <Link to={`/${lang.code}/letters`}>40 音字母</Link>）：
          <WordWithPron lang={lang} text="폭신폭신하다" />、
          <WordWithPron lang={lang} text="알록달록하다" />。
        </li>
        <li>
          <b>連音（<Link to={`/${lang.code}/rules/liaison`}>연음</Link>）：</b>
          前段有收音、後段母音開頭時直接連過去：
          <WordWithPron lang={lang} text="어질어질하다" />、
          <WordWithPron lang={lang} text="아슬아슬하다" />。
        </li>
      </ul>
    </>
  );
}
