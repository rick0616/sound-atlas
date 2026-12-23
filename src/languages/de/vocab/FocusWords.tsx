/** 新聞單字 and 職場單字: words by theme, each with its breakdown, memory path and example. */
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { addCard, cardFromInfo, sameCard, useCards } from '../../../core/cards';
import { SpeakButton } from '../../../components/Speak';
import { Chip } from '../../../components/TopicKit';
import { useLang } from '../../../pages/useLang';
import { Blocks, ClarityTag, Example, forms, Memory } from '../Breakdown';
import { CLARITY, entries, isBuilt, wordInfo, type Entry } from '../breakdown';
import { Article } from '../DeWordChip';
import { FOCUS_THEMES } from '../focus';
import type { Clarity, FocusArea } from '../focus/format';
import { afterArticle, headword } from '../lexicon';

const HIDE_KEY = 'sound-atlas:de-hide-zh';

function Row({ e, hide }: { e: Entry; hide: boolean }) {
  const lang = useLang()!;
  // With the Chinese hidden, one tap shows this word's.
  const [seen, setSeen] = useState(false);
  const cards = useCards(lang.code);
  const card = cardFromInfo(lang, wordInfo(e.w.text, e.key)!);
  const saved = cards.some((c) => sameCard(c, card));
  const covered = hide && !seen;
  return (
    <div className="de-word" id={e.w.text}>
      <div className="de-word-head">
        <Link className="de-word-text" lang="de" to={`/de/lookup?${new URLSearchParams({ q: e.w.text, lemma: e.key })}`} title="看詞族與發音">
          <Article w={e.w} />{e.w.refl ? 'sich ' : ''}{afterArticle(e.w)}
        </Link>
        <SpeakButton text={headword(e.w)} lang={lang.ttsLang} />
        <ClarityTag level={e.focus!.clarity} />
        <span className="de-word-add">
          {saved ? <span className="muted small">已在單字卡 ✓</span> : (
            <button type="button" className="link-btn small" onClick={() => addCard(card)}>＋ 單字卡</button>
          )}
        </span>
      </div>
      {covered ? (
        <button type="button" className="de-cover" onClick={() => setSeen(true)}>想一下，再點開看意思</button>
      ) : (
        <>
          <div className="de-word-gloss">{e.w.gloss}</div>
          {forms(e.w) ? <div className="muted small" lang="de">{forms(e.w)}</div> : null}
          {isBuilt(e.parts) ? <Blocks parts={e.parts} small /> : null}
          <Memory e={e} />
          <Example e={e} />
        </>
      )}
    </div>
  );
}

function FocusWords({ area }: { area: FocusArea }) {
  const lang = useLang();
  const [params, setParams] = useSearchParams();
  const [hide, setHide] = useState(() => localStorage.getItem(HIDE_KEY) === '1');
  const [level, setLevel] = useState<Clarity | null>(null);
  const cards = useCards('de');
  const themes = FOCUS_THEMES.filter((t) => t.area === area);
  const theme = themes.find((t) => t.id === params.get('theme')) ?? themes[0];
  if (!lang) return null;
  const inTheme = entries().filter((e) => e.focus?.theme === theme.id);
  const list = level === null ? inTheme : inTheme.filter((e) => e.focus!.clarity === level);
  const missing = list
    .map((e) => cardFromInfo(lang, wordInfo(e.w.text, e.key)!))
    .filter((c) => !cards.some((x) => sameCard(x, c)));
  return (
    <>
      <div className="chips">
        {themes.map((t) => (
          <Chip
            key={t.id} on={t.id === theme.id} label={t.title}
            sub={entries().filter((e) => e.focus?.theme === t.id).length}
            onClick={() => { setLevel(null); setParams({ theme: t.id }, { replace: true }); }}
          />
        ))}
      </div>
      <h2>{theme.title} <small className="muted" lang="de">{theme.native}</small></h2>
      {theme.note ? <p className="muted">{theme.note}</p> : null}
      <div className="toolbar de-focus-tools">
        <label className="small">
          <input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); localStorage.setItem(HIDE_KEY, e.target.checked ? '1' : '0'); }} /> 先遮住中文
        </label>
        <span className="de-levels">
          {([3, 2, 1, 0] as Clarity[]).filter((l) => inTheme.some((e) => e.focus!.clarity === l)).map((l) => (
            <button
              key={l} type="button" className={`de-clarity c-${l} ${level === l ? 'on' : ''}`} aria-pressed={level === l}
              title={CLARITY[l].desc} onClick={() => setLevel(level === l ? null : l)}
            >
              {CLARITY[l].label} {inTheme.filter((e) => e.focus!.clarity === l).length}
            </button>
          ))}
        </span>
        {missing.length ? (
          <button type="button" className="btn" onClick={() => [...missing].reverse().forEach(addCard)}>＋ 這 {missing.length} 個字全部加入單字卡</button>
        ) : <Link className="btn ok" to="/de/cards">都在單字卡裡了 ✓</Link>}
      </div>
      <div className="de-words">
        {list.map((e) => <Row key={`${e.key}${hide}`} e={e} hide={hide} />)}
      </div>
    </>
  );
}

export const FocusNews = () => <FocusWords area="news" />;
export const FocusWork = () => <FocusWords area="work" />;
