import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DictEntry, LanguageModule } from '../core/types';
import { addCard, analyzeWithReading, cardKey, joinPos, useCards, type Card } from '../core/cards';
import { CardMemo, MemoField } from './CardMemo';
import { Headword } from './Headword';
import { SpeakButton } from './Speak';
import { WordChip } from './WordChip';

const ORIGIN_CLASS: Record<DictEntry['origin'], string> = {
  sino: 'o-sino', hybrid: 'o-sino', loan: 'o-loan', native: 'o-native', unknown: 'o-unknown',
};

export function DictionaryPanel({
  lang, query, lemma, onLemma, context, addCard: withCard = true,
}: {
  lang: LanguageModule;
  query: string;
  lemma?: string;
  onLemma: (l: string) => void;
  context?: { sentence?: string; translation?: string; source?: string };
  /** False where the page already offers a card for the word. */
  addCard?: boolean;
}) {
  const [entry, setEntry] = useState<DictEntry | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!lang.dictionary) return;
    let live = true;
    setEntry(null);
    setError('');
    lang.dictionary(query, lemma).then((e) => live && setEntry(e)).catch((e) => live && setError(String(e.message ?? e)));
    return () => { live = false; };
  }, [lang, query, lemma]);

  if (!lang.dictionary) return null;
  if (error) return <div className="dict-panel"><p className="banner">{error}</p></div>;
  if (!entry) return <div className="dict-panel muted">查詢詞源與聯想詞中…</div>;

  const showChars = entry.chars.length > 0 && (entry.showChars || entry.origin === 'sino' || entry.origin === 'hybrid');
  const otherWritings = entry.writingsLabel ? entry.writings : entry.writings.slice(showChars ? 1 : 0);
  return (
    <div className="dict-panel">
      <div className="dict-head">
        <div>
          <div className="muted small">字典形</div>
          <div className="lemma">
            <Headword text={entry.say ?? entry.lemma} lang={lang.code} />
            {entry.reading && entry.reading !== entry.lemma ? <span className="lemma-reading" lang={lang.code}>{entry.reading}</span> : null}
            {' '}<SpeakButton text={entry.say ?? entry.lemma} lang={lang.ttsLang} />
          </div>
          {entry.pos?.length ? <PosTags pos={entry.pos} /> : null}
          {entry.gloss ? <div className="gloss">{entry.gloss}</div> : null}
        </div>
        <span className={`origin ${ORIGIN_CLASS[entry.origin]}`}>{entry.originLabel}</span>
      </div>
      {entry.alternatives.length ? (
        <p className="muted small">
          不是這個字？試試：{entry.alternatives.map((a) => (
            <button key={a} className="link-btn" onClick={() => onLemma(a)}>{a}</button>
          ))}
        </p>
      ) : null}

      {showChars ? (
        <div className="hanja-row">
          {entry.chars.map((c, k) => (
            <div key={k} className="hanja">
              <div className="hanja-char">{c.char}</div>
              <div className="hanja-read">{c.reading}</div>
              <small>{c.meaning}</small>
            </div>
          ))}
        </div>
      ) : null}
      {otherWritings.length ? (
        <p className="muted small">{entry.writingsLabel ?? (showChars ? '同音的其他漢字詞' : '同音漢字詞')}：{otherWritings.join('、')}</p>
      ) : null}
      {entry.see?.length ? (
        <p className="dict-see">
          {entry.see.map((x) => (
            <span key={x.to}>
              <span className="muted small">{x.label}</span> <Link to={x.to}>{x.text}</Link>
            </span>
          ))}
        </p>
      ) : null}
      {entry.facts?.length ? (
        <dl className="dict-facts">
          {entry.facts.map((f) => (
            <div key={f.label + f.text}>
              <dt>{f.label}</dt>
              <dd><span lang={lang.code}>{f.text}</span>{f.note ? <small className="muted">　{f.note}</small> : null}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {entry.etymology ? <p className="etym">{entry.etymology}</p> : null}

      {entry.senses.length ? (
        <>
          <h4>{entry.sensesLabel ?? '釋義（英文 Wiktionary）'}</h4>
          <ol className="senses">
            {entry.senses.map((s, k) => <li key={k}>{s.pos ? <small className="muted">{s.pos} </small> : null}{s.text}</li>)}
          </ol>
        </>
      ) : null}

      {withCard ? <AddCard lang={lang} entry={entry} context={context} /> : null}

      {entry.related.map((g) => (
        <div key={g.title} className="example-set">
          <h4>{g.title}</h4>
          <div className="chips">{g.words.map((w) => <WordChip key={w.text + w.gloss} lang={lang} word={w} showPron={false} />)}</div>
        </div>
      ))}

      <div className="ext-links">
        {entry.sources.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer noopener">{s.label} ↗</a>)}
      </div>
      {entry.warnings.length ? <ul className="notes">{entry.warnings.map((w) => <li key={w}>{w}</li>)}</ul> : null}
    </div>
  );
}

function defaultMeaning(e: DictEntry): string {
  if (e.gloss) return e.gloss;
  const first = e.senses[0]?.text ?? '';
  return [(e.origin === 'sino' || e.origin === 'hybrid') && !e.writingsLabel ? e.writings[0] : '', first].filter(Boolean).join(' ');
}

type CardDraft = Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'meaning'>;

/** The card of a dictionary entry, for pages that show the entry their own way. */
export function AddCard({ lang, entry, context }: { lang: LanguageModule; entry: DictEntry; context?: { sentence?: string; translation?: string; source?: string } }) {
  const a = analyzeWithReading(lang, entry.lemma, entry.reading);
  const sino = entry.origin === 'sino' || entry.origin === 'hybrid';
  // The same identity as a card from the word lists or the drawer (cards.ts wordKey).
  const found = lang.cardFor?.({ text: entry.lemma, gloss: '', say: entry.say });
  // enden is not a form of das Ende.
  const info = found?.lemma === entry.lemma ? found : undefined;
  const say = info ? info.say : entry.say;
  const card: CardDraft = {
    lang: lang.code,
    word: entry.query,
    lemma: entry.lemma,
    ...(say ? { say } : {}),
    ...(info?.sense ? { sense: info.sense } : {}),
    pos: joinPos(entry.pos),
    pron: entry.pron ?? (a && !a.unread ? a.output : ''),
    roman: a && !a.unread ? a.romanization ?? '' : '',
    // Korean: the 漢字 behind the word; Japanese: another spelling (コーヒー → 珈琲).
    writing: entry.writingsLabel ? entry.writings[0] : sino ? entry.writings[0] : undefined,
    etymology: entry.built ?? (entry.origin === 'loan' || entry.origin === 'native' ? entry.originLabel
      : entry.chars.map((c) => `${c.char} ${c.meaning}`).join('／') || undefined),
    related: entry.related.flatMap((g) => g.words.slice(0, 3).map((w) => w.text)).slice(0, 8),
    sentence: context?.sentence,
    translation: context?.translation,
    source: context?.source,
    example: info?.example ?? entry.example,
  };
  return <AddCardForm card={card} initialMeaning={defaultMeaning(entry)} />;
}

/** Meaning and memo fields + "add" button; used with or without a dictionary entry. */
export function AddCardForm({ card, initialMeaning = '' }: { card: CardDraft; initialMeaning?: string }) {
  const cards = useCards(card.lang);
  const [meaning, setMeaning] = useState(initialMeaning);
  const [memo, setMemo] = useState('');
  useEffect(() => setMeaning(initialMeaning), [initialMeaning, card.lemma, card.say, card.sense]);
  useEffect(() => setMemo(''), [card.lemma, card.say, card.sense]);
  const saved = cards.find((c) => cardKey(c) === cardKey(card));

  return (
    <div className="add-card">
      <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="中文意思（卡片背面）" aria-label="卡片上的意思" />
      {saved ? (
        <Link to={`/${card.lang}/cards`} className="btn ok">已加入 ✓ 看單字卡</Link>
      ) : (
        <button type="button" className="btn primary" onClick={() => addCard({ ...card, meaning: meaning.trim(), ...(memo.trim() ? { memo: memo.trim() } : {}) })}>＋ 加入單字卡</button>
      )}
      {saved ? <CardMemo key={saved.id} card={saved} open /> : <MemoField value={memo} onChange={setMemo} />}
    </div>
  );
}

/** Part-of-speech tags: 名詞 動詞 (a word can be more than one). */
export function PosTags({ pos }: { pos: string | string[] }) {
  const list = typeof pos === 'string' ? pos.split('・').filter(Boolean) : pos;
  return <span className="pos-tags">{list.map((p) => <span key={p} className="pos-tag">{p}</span>)}</span>;
}
