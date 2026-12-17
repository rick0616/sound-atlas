import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { GrammarPoint, LanguageModule } from '../../core/types';
import { getLanguage } from '../../core/registry';
import { InlineWord } from '../../components/WordChip';
import { CategoryChips, Expandable, ExpandGroup, SpokenLine, sentenceLookup, textMatches } from '../../components/TopicKit';
import { GRAMMAR_JA } from '../ja/grammar';
import { GRAMMAR as GRAMMAR_KO } from '../ko/grammar';
import {
  GRAMMAR_COMPARE,
  KIND_LABEL,
  type CompareKind,
  type GrammarCompareEntry,
} from './grammarCompare';

const KIND_BADGE: Record<CompareKind, string> = {
  direct: 'k-same',
  trap: 'k-sense',
  'ja-only': 'k-form',
  'ko-only': 'fc-pause',
};

const JA_BY_ID = new Map<string, GrammarPoint>(GRAMMAR_JA.map((g) => [g.id, g]));
const KO_BY_ID = new Map<string, GrammarPoint>(GRAMMAR_KO.map((g) => [g.id, g]));

function linkedTitles(ids: string[] | undefined, map: Map<string, GrammarPoint>): string[] {
  return (ids ?? []).map((id) => map.get(id)?.title).filter((t): t is string => Boolean(t));
}

const matches = (item: GrammarCompareEntry, q: string) =>
  textMatches(q, [
    item.title,
    item.ja.pattern,
    item.ja.example.text,
    item.ja.example.zh,
    item.ko.pattern,
    item.ko.example.text,
    item.ko.example.zh,
    item.note,
    ...linkedTitles(item.jaGrammar, JA_BY_ID),
    ...linkedTitles(item.koGrammar, KO_BY_ID),
    ...(item.topics?.map((t) => t.label) ?? []),
  ]);

function CompareCard({
  item,
  ja,
  ko,
}: {
  item: GrammarCompareEntry;
  ja: LanguageModule | undefined;
  ko: LanguageModule | undefined;
}) {
  const jaLinks = (item.jaGrammar ?? [])
    .map((id) => JA_BY_ID.get(id))
    .filter((g): g is GrammarPoint => Boolean(g));
  const koLinks = (item.koGrammar ?? [])
    .map((id) => KO_BY_ID.get(id))
    .filter((g): g is GrammarPoint => Boolean(g));
  const topicLinks = item.topics ?? [];

  const head = (
    <>
      <div className="idiom-head">
        <span className={`kind-badge ${KIND_BADGE[item.kind]}`}>{KIND_LABEL[item.kind].title}</span>
        <b>{item.title}</b>
      </div>
      <div className="vs compare-patterns">
        <div>
          <small className="muted">日語</small>{' '}
          <code className="pattern" lang="ja">{item.ja.pattern}</code>
        </div>
        <div>
          <small className="muted">韓語</small>{' '}
          <code className="pattern" lang="ko">{item.ko.pattern}</code>
        </div>
      </div>
    </>
  );

  return (
    <Expandable className="idiom" head={head}>
      <div className="vs" style={{ marginTop: '0.55rem' }}>
        <div className="redup-card">
          <small className="muted">日語例句</small>
          {ja ? (
            <SpokenLine lang={ja} text={item.ja.example.text} gloss={item.ja.example.zh} />
          ) : (
            <div>
              <div lang="ja">{item.ja.example.text}</div>
              <div className="muted small">{item.ja.example.zh}</div>
            </div>
          )}
        </div>

        <div className="redup-card">
          <small className="muted">韓語例句</small>
          {ko ? (
            <SpokenLine lang={ko} text={item.ko.example.text} gloss={item.ko.example.zh}>
              {ko.analyze ? (
                <Link className="small-link" to={sentenceLookup(ko, item.ko.example.text)}>
                  看發音
                </Link>
              ) : null}
            </SpokenLine>
          ) : (
            <div>
              <div lang="ko">{item.ko.example.text}</div>
              <div className="muted small">{item.ko.example.zh}</div>
            </div>
          )}
        </div>
      </div>

      <p className="muted idiom-note">{item.note}</p>

      {jaLinks.length || koLinks.length || topicLinks.length ? (
        <div className="ext-links" style={{ marginTop: '0.55rem', alignItems: 'center' }}>
          <span className="muted small">看文法點：</span>
          {jaLinks.map((g) => (
            <Link key={`ja-${g.id}`} to={`/ja/grammar/${g.id}`}>
              日文文法：{g.title}
            </Link>
          ))}
          {koLinks.map((g) => (
            <Link key={`ko-${g.id}`} to={`/ko/grammar/${g.id}`}>
              韓文文法：{g.title}
            </Link>
          ))}
          {topicLinks.map((t) => (
            <Link key={t.to} to={t.to}>
              {t.label}
            </Link>
          ))}
        </div>
      ) : null}
    </Expandable>
  );
}

export default function GrammarCompareTopic({ lang }: { lang: LanguageModule }) {
  const ja = lang.code === 'ja' ? lang : getLanguage('ja');
  const ko = lang.code === 'ko' ? lang : getLanguage('ko');
  const [kind, setKind] = useState<CompareKind | null>(null);
  const [q, setQ] = useState('');

  const list = GRAMMAR_COMPARE.filter((item) => (!kind || item.kind === kind) && matches(item, q));

  const jw = (written: string, kana: string, gloss: string) =>
    ja ? <InlineWord lang={ja} text={kana} gloss={`${written}（${kana}）｜${gloss}`} label={written} /> : written;
  const kw = (text: string, gloss: string) =>
    ko ? <InlineWord lang={ko} text={text} gloss={gloss} /> : text;

  return (
    <>
      <p>
        會日文或韓文其中一種時，學另一種經常能直接類推骨架——像 {jw('食べたい', 'たべたい', '想吃')}／{kw('먹고 싶다', '想吃')}
        幾乎可以一格一格套過去；但表面越像的地方越容易套錯，而像日語的 {jw('あげる', 'あげる', '給（往外）')}／{jw('くれる', 'くれる', '給（給我方）')}／{jw('もらう', 'もらう', '收到')}
        三分（韓語統稱 {kw('주다', '給')}）或韓語的多層終結語體與母音縮約，則是另一邊沒有的系統。這份總覽收錄 <b>{GRAMMAR_COMPARE.length} 組</b>對照，幫你快速分辨哪些能直接搬過去、哪些得特別閃開。
      </p>

      <div className="callout">
        <p>
          <b>怎麼用：</b>上方標籤可依「可以直接套用／形似但會套錯／各自獨有」篩選；每筆先列日韓句型，點「例句與說明」展開同義例句（按 🔊 可聽整句朗讀），
          展開後附有「看文法點」連結，點過去可直接看接續表與完整例句，本頁只做結構比較而不重複講解。
        </p>
      </div>

      <div className="toolbar">
        <CategoryChips
          items={GRAMMAR_COMPARE}
          of={(item) => item.kind}
          labels={KIND_LABEL}
          value={kind}
          onChange={setKind}
        />
        <label className="field inline">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜尋：句型、助詞、例句"
          />
        </label>
      </div>

      {kind ? <p className="muted">{KIND_LABEL[kind].desc}</p> : null}
      {kind || q.trim() ? (
        <p className="muted small">顯示 {list.length} / {GRAMMAR_COMPARE.length} 筆</p>
      ) : null}

      <ExpandGroup>
        <div className="idiom-list">
          {list.map((item) => (
            <CompareCard key={item.id} item={item} ja={ja} ko={ko} />
          ))}
          {!list.length ? <p className="empty">找不到符合的文法比較項目。</p> : null}
        </div>
      </ExpandGroup>

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to="/ja/grammar">日文文法總覽</Link>：N5～N3 共 {GRAMMAR_JA.length} 個文法點（每點皆附韓語對照）</li>
        <li><Link to="/ko/grammar">韓文文法總覽</Link>：TOPIK I～II 共 {GRAMMAR_KO.length} 個文法點</li>
        <li><Link to="/ja/topics/keigo">日文敬語</Link> 與 <Link to="/ko/topics/speech-levels">韓文半語與敬語使用時機</Link>：深入比較謙讓語、內外原則與韓語語體</li>
        <li><Link to="/ja/tools">日文工具（活用表／は・が 選擇器）</Link> 與 <Link to="/ko/tools">韓文工具（助詞選擇器）</Link></li>
        <li><Link to={`/${lang.code}/topics/false-friends`}>日韓同形異義漢字詞</Link>：漢字寫法相同但詞義分歧的高頻詞對照</li>
      </ul>
    </>
  );
}
