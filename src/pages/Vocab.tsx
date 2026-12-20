import { Link, Navigate, useParams } from 'react-router-dom';
import type { LanguageModule, VocabGroup } from '../core/types';
import { useWordPanel } from '../components/WordPanel';
import { WordChip } from '../components/WordChip';
import { VocabQuiz } from '../components/VocabQuiz';
import { useLang } from './useLang';

const STARS = { 3: ['★★★', '很穩'], 2: ['★★', '大多數'], 1: ['★', '只是傾向'] } as const;

/** "高고 道도" → [['高','고'], ['道','도']] */
export function parsePairs(s: string | undefined): [string, string][] {
  return (s ?? '').split(/\s+/).filter(Boolean).map((tok) => {
    const [h, ...rest] = [...tok];
    return [h, rest.join('')];
  });
}

function Pairs({ lang, pairs, except }: { lang: LanguageModule; pairs: string | undefined; except?: boolean }) {
  const open = useWordPanel();
  return (
    <>
      {parsePairs(pairs).map(([h, k]) => (
        <button
          type="button" key={h + k} className={`pair ${except ? 'except' : ''}`}
          title={except ? '例外' : '點一下聽發音'}
          onClick={() => open(lang, { text: k, gloss: h, pron: k })}
        >
          <span className="pair-h">{h}</span>
          <span className="pair-k" lang={lang.code}>{k}</span>
        </button>
      ))}
    </>
  );
}

function Group({ lang, g }: { lang: LanguageModule; g: VocabGroup }) {
  return (
    <div className="vgroup">
      <div className="vgroup-head">
        <span className="cue">{g.cue}</span>
        <span className="arrow">→</span>
        <b className="res" lang={lang.code}>{g.result}</b>
        {g.stars ? <span className="stars" title={STARS[g.stars][1]}>{STARS[g.stars][0]}</span> : null}
      </div>
      {g.note ? <p className="vgroup-note">{g.note}</p> : null}
      {g.pairs ? <div className="pairs"><Pairs lang={lang} pairs={g.pairs} /></div> : null}
      {g.except ? (
        <div className="pairs"><span className="except-label">例外</span><Pairs lang={lang} pairs={g.except} except /></div>
      ) : null}
      {g.words?.length ? (
        <div className="chips">
          {g.words.map((wd) => (
            <WordChip
              key={wd.text} lang={lang}
              word={{
                text: wd.text,
                pron: wd.reading?.replace(/・/g, ''),
                gloss: [wd.hanja !== wd.text ? wd.hanja : undefined, wd.gloss].filter(Boolean).join('｜'),
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function Vocab() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const section = id ? lang.vocab.find((s) => s.id === id) : undefined;
  const idx = section ? lang.vocab.indexOf(section) : -1;
  const nextSection = idx >= 0 ? lang.vocab[idx + 1] : undefined;

  return (
    <div className="split">
      <nav className="side-list">
        <h4>背單字</h4>
        {lang.vocab.map((s, k) => (
          <Link key={s.id} to={`/${lang.code}/vocab/${s.id}`} className={s.id === id ? 'on' : ''}>
            {k + 1}. {s.title.split('：')[0]}
          </Link>
        ))}
      </nav>
      <article className="rule vocab">
        {section ? (
          <>
            <h1>{section.title}</h1>
            <p className="lead">{section.summary}</p>
            {section.body?.map((p, k) => <p key={k}>{p}</p>)}
            {section.Component ? <section.Component /> : null}
            {section.quiz ? <VocabQuiz lang={lang} /> : null}
            {section.groups?.map((g) => <Group key={g.cue} lang={lang} g={g} />)}
            {nextSection ? (
              <p className="next-link">
                下一節：<Link to={`/${lang.code}/vocab/${nextSection.id}`}>{nextSection.title}</Link>
              </p>
            ) : null}
          </>
        ) : (
          <>
            <h1>{lang.vocabIntro?.title ?? `背單字：用中文猜${lang.name}`}</h1>
            <p className="lead">{lang.vocabIntro?.lead ?? (lang.code === 'ja'
              ? '日文的音讀是從中文借來的。只要掌握「中文怎麼唸 → 日文音讀怎麼唸」的對應，看到「電話」就能猜出 でんわ、看到 がっこう 就想到「學校」。建議照順序讀。'
              : '韓文一大半的詞彙是漢字詞。只要掌握「中文怎麼唸 → 韓文怎麼唸」的對應，看到 학교 就想到「學校」、看到「電話」就能猜出 전화。建議照順序讀。')}
            </p>
            {lang.articles.filter((a) => ['sino-korean', 'kanji-on'].includes(a.id)).map((a) => (
              <p key={a.id} className="muted">
                想知道這些對應「為什麼」成立（中古漢語、台語文讀怎麼對），見專題
                <Link to={`/${lang.code}/topics/${a.id}`}>「{a.title}」</Link>。
              </p>
            ))}
            <div className="cards">
              {lang.vocab.map((s, k) => (
                <Link key={s.id} to={`/${lang.code}/vocab/${s.id}`} className="card">
                  <div className="card-title">{k + 1}. {s.title}</div>
                  <p>{s.summary}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
