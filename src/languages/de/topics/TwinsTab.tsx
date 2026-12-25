/** The tab of the connector topic on deshalb／weshalb, dabei／wobei and the English thereby／whereby. Data: connectorTwins.ts. */
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { SpeakButton } from '../../../components/Speak';
import { TapText } from '../../../components/TapText';
import { Expandable, ExpandGroup } from '../../../components/TopicKit';
import { InlineWord } from '../../../components/WordChip';
import { inNews } from '../worth';
import { ENGLISH, ENGLISH_TRAPS, NO_TWINS, TWIN_RULES, TWINS, WO_OR_WHICH, type Marked } from './connectorTwins';

/** A sentence to hear and tap, its verb in bold. */
function Line({ lang, s, gloss }: { lang: LanguageModule; s: Marked; gloss?: string }) {
  return (
    <div className="row de-twin-line">
      <SpeakButton text={s.text} lang={lang.ttsLang} />
      <div>
        <div lang="de"><TapText lang={lang} text={s.text} translation={gloss} parts={s.parts} word={s.verb} /></div>
        {gloss ? <div className="muted small">{gloss}</div> : null}
      </div>
    </div>
  );
}

export function TwinsTab({ lang }: { lang: LanguageModule }) {
  const [first] = TWINS;
  return (
    <>
      <p>
        <b lang="de">deshalb</b> 和 <b lang="de">weshalb</b> 意思一樣，差在<b>句子怎麼接</b>。da-（des-）開頭是「那件事」，自己開一個主句，動詞在第二位；wo-（wes-）開頭是關係詞，把後半句黏在前半句上，動詞放最後。
      </p>
      <div className="callout">
        <Line lang={lang} s={first.two} />
        <Line lang={lang} s={first.one} gloss={first.gloss} />
        <p><b>寫作時怎麼選：</b>結果是重點，就用 da- 另起一句。結果只是順著補充，就用 wo- 接成一句。拿不定主意時用 da-，比較好讀，動詞也不容易放錯。</p>
      </div>

      <h2>逐項比較</h2>
      <div className="de-fuge-grid">
        {TWIN_RULES.map((r) => (
          <div key={r.what}>
            <b>{r.what}</b>
            <ul className="de-syns">
              <li><b lang="de">da-</b><span>{r.d}</span></li>
              <li><b lang="de">wo-</b><span>{r.w}</span></li>
            </ul>
          </div>
        ))}
      </div>

      <h2>{TWINS.length} 對可以互換的</h2>
      <p>每一對都是同一件事的兩種寫法，粗體是動詞。次數是各種用法合計，da- 遠比 wo- 常見，所以 wo- 先求看得懂。</p>
      <ExpandGroup>
      <div className="filler-list">
        {TWINS.map((t) => (
          <Expandable className="filler" key={t.d} startOpen={t === first} label="兩種寫法" head={(
            <div className="filler-main">
              <span className="filler-word"><InlineWord lang={lang} text={t.d} gloss={t.zh} />／<InlineWord lang={lang} text={t.w} gloss={t.zh} /></span>
              <span>{t.zh}</span>
            </div>
          )}>
            <Line lang={lang} s={t.two} />
            <Line lang={lang} s={t.one} gloss={t.gloss} />
            <p className="filler-note">{t.note}</p>
            <p className="muted small">新聞裡 <span lang="de">{t.d}</span> {inNews(t.news[0])}，<span lang="de">{t.w}</span> {inNews(t.news[1])}。</p>
          </Expandable>
        ))}
      </div>
      </ExpandGroup>

      <h2>看起來成對，其實不能換</h2>
      <p>這些字有另一個意思，換成 wo-／da- 的那一半就錯了。</p>
      <div className="filler-list">
        {NO_TWINS.map((n) => (
          <div className="filler" key={n.word + n.zh}>
            <div className="filler-main">
              <span className="filler-word"><InlineWord lang={lang} text={n.word} gloss={n.zh} /></span>
              <span>{n.zh}</span>
            </div>
            <Line lang={lang} s={n.example} gloss={n.gloss} />
            <p className="filler-note">{n.instead}</p>
          </div>
        ))}
      </div>

      <h2>用 wobei 還是 bei dem</h2>
      <p>兩種都是動詞放最後，看它指的是什麼。哪個動詞配哪個介系詞，見<Link to={`/${lang.code}/topics/verb-prep`}>〈動詞＋介系詞〉</Link>。</p>
      <ul className="de-syns">
        {WO_OR_WHICH.map((x) => (
          <li key={x.of}>
            <b>{x.of}</b><span>{x.use}</span>
            <Line lang={lang} s={x.example} gloss={x.gloss} />
          </li>
        ))}
      </ul>

      <h2>英文的 thereby 和 whereby</h2>
      <p>
        英文也有同樣的一套：<b lang="en">there-</b> 對 da-，<b lang="en">where-</b> 對 wo-。分工也一樣，there- 是副詞，where- 帶子句。不同的是，英文這些字大多只剩合約和法律文件在用，德文的 da- 每天都在說。所以能用來理解結構，不能逐字翻。
      </p>
      <div className="de-fuge-grid">
        {ENGLISH.map((x) => (
          <div key={x.de}>
            <b lang="de">{x.de}</b>
            <div lang="en">{[x.there, x.where].filter((w) => w !== '—').join('／') || '（沒有）'}</div>
            <div className="small">{x.now}</div>
          </div>
        ))}
      </div>
      <h3>最容易翻錯的四個</h3>
      <div className="filler-list">
        {ENGLISH_TRAPS.map((x) => (
          <div className="filler" key={x.title}>
            <b>{x.title}</b>
            <p className="filler-note">{x.why}</p>
            <Line lang={lang} s={x.de} />
            <p className="de-twin-en" lang="en">✓ {x.en}</p>
            {x.wrong ? <p className="de-twin-en muted" lang="en">✗ <s>{x.wrong}</s></p> : null}
          </div>
        ))}
      </div>
    </>
  );
}
