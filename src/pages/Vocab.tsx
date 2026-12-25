import { Link, Navigate, useParams } from 'react-router-dom';
import type { LanguageModule, VocabGroup } from '../core/types';
import { SectionIndex, SectionPage, shortTitle } from '../components/SectionNav';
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
  const nextSection = section ? lang.vocab[lang.vocab.indexOf(section) + 1] : undefined;
  const home = `/${lang.code}/vocab`;
  const groups = [{
    title: '背單字',
    items: lang.vocab.map((s, k) => ({ id: s.id, to: `${home}/${s.id}`, title: `${k + 1}. ${s.title}`, short: `${k + 1}. ${shortTitle(s.title)}`, desc: s.summary })),
  }];

  if (!section) {
    const why = lang.articles.find((a) => ['sino-korean', 'kanji-on'].includes(a.id));
    return (
      <SectionIndex
        title={lang.vocabIntro?.title ?? `背單字：用中文猜${lang.name}`} groups={groups}
        lead={lang.vocabIntro?.lead ?? (
          <>
            {lang.code === 'ja'
              ? '日文的音讀是從中文借來的。掌握「中文怎麼唸 → 音讀怎麼唸」的對應，看到「電話」就能猜出 でんわ。建議照順序讀。'
              : '韓文一大半的詞彙是漢字詞。掌握「中文怎麼唸 → 韓文怎麼唸」的對應，看到「電話」就能猜出 전화。建議照順序讀。'}
            {why ? <>想知道這些對應為什麼成立，見專題<Link to={`/${lang.code}/topics/${why.id}`}>「{why.title}」</Link>。</> : null}
          </>
        )}
      />
    );
  }
  return (
    <SectionPage title="背單字" home={home} groups={groups} id={section.id} className="vocab">
      <h1>{section.title}</h1>
      <p className="lead">{section.summary}</p>
      {section.body?.map((p, k) => <p key={k}>{p}</p>)}
      {section.Component ? <section.Component /> : null}
      {section.quiz ? <VocabQuiz lang={lang} /> : null}
      {section.groups?.map((g) => <Group key={g.cue} lang={lang} g={g} />)}
      {nextSection ? (
        <p className="next-link">
          下一節：<Link to={`${home}/${nextSection.id}`}>{nextSection.title}</Link>
        </p>
      ) : null}
    </SectionPage>
  );
}
