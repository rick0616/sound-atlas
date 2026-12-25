/**
 * 名詞性別預測 (docs/german-plan.md〈2e〉): type a noun and see what the rules of 2b
 * predict, how reliable that rule is in the dictionary (with its exceptions), what a
 * compound's last word says, and what the dictionary answer is.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Chip } from '../../../components/TopicKit';
import { InlineWord } from '../../../components/WordChip';
import { useLang } from '../../../pages/useLang';
import { entriesOf, lemmasFor, loadDeDict, type DeDict, type DeGender } from '../dict';
import { nounLine } from '../dictionary';
import { guessGender, nounGenders } from '../gender';
import { ARTICLE, type Gender } from '../lexicon';

const EXAMPLES: { text: string; sub: string }[] = [
  { text: 'Erfahrung', sub: '-ung' },
  { text: 'Mädchen', sub: '-chen' },
  { text: 'Lehrer', sub: '-er（動詞）' },
  { text: 'Mutter', sub: '-er 例外' },
  { text: 'Genie', sub: '-ie 例外' },
  { text: 'Arbeitszeit', sub: '複合詞 -s-' },
  { text: 'Schreibtischlampe', sub: '三段複合' },
  { text: 'Name', sub: '-e 例外' },
];

const art = (g: DeGender) => (g === 'pl' ? 'die（複數）' : ARTICLE[g]);
const arts = (gs: DeGender[]) => gs.map(art).join('／');
const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);
const pct = (r: number) => `${(r * 100).toFixed(r === 1 ? 0 : 1)}%`;

export default function GenderTool() {
  const lang = useLang();
  const [input, setInput] = useState('Erfahrung');
  const [dict, setDict] = useState<DeDict | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    loadDeDict().then((d) => live && setDict(d), () => live && setError(true));
    return () => {
      live = false;
    };
  }, []);

  const raw = input.trim().replace(/^(der|die|das)\s+/i, '');
  const valid = /^[A-Za-zÄÖÜäöüß-]{2,}$/.test(raw);
  const word = raw.charAt(0).toUpperCase() + raw.slice(1);

  const wordLink = (text: string, gloss = '') =>
    lang ? <InlineWord lang={lang} text={text} gloss={gloss} label={<span lang="de">{text}</span>} /> : <b lang="de">{text}</b>;

  let body: ReactNode;
  if (error) body = <p className="muted">德文字典載入失敗，請重新整理頁面再試。</p>;
  else if (!dict) body = <p className="muted">正在載入字典（約 2 MB）…</p>;
  else if (!raw) body = <p className="muted">輸入一個德文名詞（可以是複合詞，也可以加冠詞）。</p>;
  else if (!valid) body = <p className="muted">請只輸入一個德文名詞（字母 a–z、ä、ö、ü、ß）。</p>;
  else body = <Result d={dict} word={word} wordLink={wordLink} />;

  return (
    <div className="tool">
      <label className="field">
        <span>名詞</span>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="例如 Erfahrung、Haustür、Arbeitszeit" lang="de" />
      </label>
      <div className="pills" style={{ marginBottom: '0.9rem' }}>
        {EXAMPLES.map((ex) => (
          <Chip key={ex.text} on={word === ex.text} onClick={() => setInput(ex.text)} label={<span lang="de">{ex.text}</span>} sub={ex.sub} />
        ))}
      </div>
      {body}
      <p className="muted small" style={{ marginTop: '1rem' }}>
        規則與星等見<Link to="/de/vocab/noun-gender">〈名詞的性：看後綴〉</Link>；百分比是用內建字典（Wiktionary，約 3.2 萬個常用詞）實際算出來的：只算真的帶這個後綴的詞（Tanz 不算 -anz，Kuchen 不算 -chen），複合詞只算最後一個詞。
      </p>
    </div>
  );
}

function Result({ d, word, wordLink }: { d: DeDict; word: string; wordLink: (t: string, g?: string) => ReactNode }) {
  // An inflected form (Bücher, Kollegen) answers for its noun.
  const lemma = lemmasFor(d, word).find((l) => entriesOf(d, l).some((e) => e.pos === '名詞')) ?? word;
  const g = guessGender(d, lemma);
  const known = g.known;
  const predicted: { gender: Gender; how: string } | null = g.compound?.genders.length
    ? { gender: g.compound.genders[0], how: `最後一個詞 ${g.compound.head}` }
    : g.suffix?.applies
      ? { gender: g.suffix.group.gender, how: `後綴 -${g.suffix.group.suffix}` }
      : null;
  const ok = known && predicted ? known.genders.includes(predicted.gender) : null;
  // A compound's suffix rule is about its last word.
  const headSuffix = g.compound ? guessGender(d, g.compound.head).suffix : g.suffix;

  return (
    <div style={{ display: 'grid', gap: '0.8rem' }}>
      {lemma !== word ? <p className="muted small" style={{ margin: 0 }}>「{word}」是 <b lang="de">{lemma}</b> 的變化形，以下看 {lemma}。</p> : null}

      <div className="vgroup" style={{ margin: 0 }}>
        <div className="vgroup-head">
          <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            {known ? <span lang="de">{arts(known.genders)} </span> : predicted ? <span lang="de">{ARTICLE[predicted.gender]}? </span> : null}
            {wordLink(lemma, known?.entry.senses[0] ?? '')}
          </span>
          <span className="badge" style={{ marginLeft: 0 }}>{predicted ? `規則預測：${ARTICLE[predicted.gender]}（${predicted.how}）` : '沒有可靠的規則'}</span>
          {ok === true ? <span className="kind-badge k-same">字典：符合</span> : ok === false ? <span className="kind-badge k-sense">字典：例外</span> : null}
        </div>

        {g.compound ? (
          <div style={{ marginTop: '0.7rem' }}>
            <b>複合詞</b>：<span lang="de">{g.compound.first}</span>
            {g.compound.fuge ? <span className="mono"> + -{g.compound.fuge}-</span> : null}
            <span lang="de"> + {g.compound.head}</span>
            <span className="muted">　→ 性跟著最後一個詞 </span>
            {g.compound.genders.length ? <b lang="de">{arts(g.compound.genders)} {g.compound.head}</b> : null}
            {g.compound.fuge ? <div className="muted small">中間的 -{g.compound.fuge}- 是連接音（Fugenelement），不屬於任何一個詞，也不影響性。<Link to={`/de/topics/fugen-s?w=${encodeURIComponent(g.compound.first)}`}>什麼時候要加？</Link></div> : null}
          </div>
        ) : null}

        {headSuffix ? (
          <div style={{ marginTop: '0.7rem' }}>
            <b>後綴 -{headSuffix.group.suffix}</b> → <b lang="de">{ARTICLE[headSuffix.group.gender]}</b>{' '}
            <span title="〈名詞的性：看後綴〉的星等">{stars(headSuffix.group.stars ?? 1)}</span>
            <span className="muted">
              　字典裡 {headSuffix.stats.total} 個帶 -{headSuffix.group.suffix} 的名詞，{headSuffix.stats.matching} 個是 {ARTICLE[headSuffix.group.gender]}（{pct(headSuffix.stats.ratio)}）
            </span>
            {headSuffix.why ? <div className="small" style={{ color: 'var(--warm)' }}>這條規則用不上：{headSuffix.why}</div> : null}
            {headSuffix.group.note ? <div className="muted small">{headSuffix.group.note}</div> : null}
            {headSuffix.stats.exceptions.length ? (
              <div className="small" style={{ marginTop: '0.35rem' }}>
                例外：
                {headSuffix.stats.exceptions.slice(0, 10).map((x, i) => (
                  <span key={x.lemma}>
                    {i ? '、' : ''}
                    <span lang="de">{x.genders.map((y) => ARTICLE[y]).join('／')} </span>
                    {wordLink(x.lemma, entriesOf(d, x.lemma)[0]?.senses[0] ?? '')}
                  </span>
                ))}
                {headSuffix.stats.exceptions.length > 10 ? <span className="muted">　等 {headSuffix.stats.exceptions.length} 個</span> : null}
              </div>
            ) : (
              <div className="small muted" style={{ marginTop: '0.35rem' }}>字典裡沒有例外。</div>
            )}
          </div>
        ) : !g.compound ? (
          <p className="muted small" style={{ margin: '0.7rem 0 0' }}>
            這個詞尾沒有可靠的規則，只能記。傾向：單音節、從動詞詞幹來的名詞多為陽性（der Gang、der Fall），-t 結尾的多為陰性（die Fahrt、die Schrift）。
          </p>
        ) : null}
      </div>

      <div>
        <b>字典</b>：
        {known ? (
          <>
            <span lang="de">{nounLine(known.entry)}</span>
            {known.entry.weak ? <span className="badge" style={{ marginLeft: '0.4rem' }}>n-Deklination</span> : null}
            {known.entry.senses[0] ? <div className="muted small">{known.entry.senses.slice(0, 2).join('；')}</div> : null}
            {nounGenders(d, lemma).length > 1 ? <div className="muted small">這個詞有不只一個性，常常意思也不同（例如 der／die Leiter）。點詞可以看詳細。</div> : null}
          </>
        ) : (
          <span className="muted">內建字典沒有這個名詞，只能靠上面的規則推測。</span>
        )}
      </div>
    </div>
  );
}
