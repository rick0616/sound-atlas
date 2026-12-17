import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../core/types';
import { getLanguage } from '../../core/registry';
import { InlineWord } from '../../components/WordChip';
import { CategoryChips, Expandable, ExpandGroup, SentenceRow, textMatches } from '../../components/TopicKit';
import { FALSE_FRIENDS, KIND_LABEL, type FalseFriend, type FalseFriendKind } from './falseFriends';

const KIND_BADGE: Record<FalseFriendKind, string> = {
  diff: 'k-sense',
  overlap: 'fc-hedge',
  'diff-word': 'k-form',
  'zh-diff': 'fc-pause',
};

const matches = (item: FalseFriend, q: string) =>
  textMatches(q, [
    item.concept,
    item.ja.kanji,
    item.ja.kana,
    item.ja.gloss,
    item.ja.example.text,
    item.ja.example.gloss,
    item.ko.hanja,
    item.ko.hangul,
    item.ko.gloss,
    item.ko.example.text,
    item.ko.example.gloss,
    item.zh,
    item.note,
  ]);

/** Per-character readings when Japanese and Korean Hanzi line up one-to-one. */
function Aligned({ item }: { item: FalseFriend }) {
  if (!item.ja.align) return null;
  const koChars = [...item.ko.hanja];
  const jaChars = [...item.ja.kanji];
  const kana = item.ja.align;
  const hangul = [...item.ko.hangul];
  if (
    koChars.length !== jaChars.length ||
    kana.length !== jaChars.length ||
    hangul.length !== koChars.length
  ) {
    return null;
  }
  return (
    <table className="align">
      <tbody>
        <tr>
          {koChars.map((c, k) => (
            <td key={k} className="big">
              {c === jaChars[k] ? c : <>{c}<small className="muted">／{jaChars[k]}</small></>}
            </td>
          ))}
        </tr>
        <tr>
          {hangul.map((c, k) => (
            <td key={k}>{c}</td>
          ))}
        </tr>
        <tr>
          {kana.map((c, k) => (
            <td key={k}>{c}</td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function FalseFriendCard({
  item,
  ja,
  ko,
}: {
  item: FalseFriend;
  ja: LanguageModule | undefined;
  ko: LanguageModule | undefined;
}) {
  const headline =
    item.kind === 'diff-word'
      ? item.concept ?? `${item.ja.kanji}／${item.ko.hanja}`
      : item.ko.hanja === item.ja.kanji
        ? item.ko.hanja
        : `${item.ko.hanja}／${item.ja.kanji}`;

  const head = (
    <>
      <div className="idiom-head">
        <span className={`kind-badge ${KIND_BADGE[item.kind]}`}>{KIND_LABEL[item.kind].title}</span>
        <b>{headline}</b>
      </div>

      <div className="idiom-langs">
        <div>
          <small className="muted">日語</small>
          <div className="idiom-form" lang="ja">
            {ja ? (
              <InlineWord
                lang={ja}
                text={item.ja.kana}
                gloss={`${item.ja.kanji}（${item.ja.kana}）｜${item.ja.gloss}`}
                label={item.ja.kanji}
              />
            ) : (
              item.ja.kanji
            )}
            <small className="muted">{item.ja.kana}</small>
          </div>
          <div>{item.ja.gloss}</div>
        </div>

        <div>
          <small className="muted">韓語</small>
          <div className="idiom-form" lang="ko">
            {ko ? (
              <InlineWord
                lang={ko}
                text={item.ko.hangul}
                gloss={`${item.ko.hanja}｜${item.ko.gloss}`}
              />
            ) : (
              item.ko.hangul
            )}
            <small className="muted">{item.ko.hanja}</small>
          </div>
          <div>{item.ko.gloss}</div>
        </div>

        <div>
          <small className="muted">中文（台灣）</small>
          {item.zh ? (
            <div>{item.zh}</div>
          ) : item.concept ? (
            <div className="muted">台灣稱「{item.concept}」</div>
          ) : (
            <div className="muted">—</div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <Expandable className="idiom" head={head} label="逐字讀音・例句">
      <Aligned item={item} />

      <ul className="sentences filler-examples">
        {ja ? (
          <SentenceRow lang={ja} text={item.ja.example.text} gloss={item.ja.example.gloss} tag="日語例句" />
        ) : null}
        {ko ? (
          <SentenceRow lang={ko} text={item.ko.example.text} gloss={item.ko.example.gloss} tag="韓語例句" />
        ) : null}
      </ul>

      <p className="muted idiom-note">{item.note}</p>
    </Expandable>
  );
}

export default function FalseFriendsTopic({ lang }: { lang: LanguageModule }) {
  const ja = lang.code === 'ja' ? lang : getLanguage('ja');
  const ko = lang.code === 'ko' ? lang : getLanguage('ko');
  const [kind, setKind] = useState<FalseFriendKind | null>(null);
  const [q, setQ] = useState('');

  const list = FALSE_FRIENDS.filter((item) => (!kind || item.kind === kind) && matches(item, q));

  const jw = (kanji: string, kana: string, gloss: string) =>
    ja ? <InlineWord lang={ja} text={kana} gloss={`${kanji}（${kana}）｜${gloss}`} label={kanji} /> : kanji;
  const kw = (hangul: string, hanja: string, gloss: string) =>
    ko ? <InlineWord lang={ko} text={hangul} gloss={`${hanja}｜${gloss}`} /> : hangul;

  return (
    <>
      <p>
        日語和韓語的漢字詞大部分都是「同形同義」，像 {jw('学校', 'がっこう', '學校')}／{kw('학교', '學校', '學校')}、
        {jw('平和', 'へいわ', '和平')}／{kw('평화', '平和', '和平')}、{jw('紹介', 'しょうかい', '介紹')}／{kw('소개', '紹介', '介紹')}，
        會其中一邊就能直接猜到另一邊。真正需要特別記下來的，是這 <b>{FALSE_FRIENDS.length} 組</b>容易誤踩的例外：
        兩邊字一樣意思卻完全不同、核心義有部分重疊、同一個概念用了不同漢字詞，或是日韓一致但和台灣中文不一樣的「雙語共通假朋友」。
      </p>

      <div className="callout">
        <p>
          <b>怎麼用：</b>點日語或韓語的詞可以直接聽發音並打開分析抽屜；例句旁的 🔊 會朗讀整句。
          同形詞下方附有逐字讀音對照，可搭配<Link to="/ko/topics/sino-korean">韓國漢字音</Link>與
          <Link to="/ja/topics/kanji-on">日語音讀</Link>一起看。
        </p>
      </div>

      <div className="toolbar">
        <CategoryChips
          items={FALSE_FRIENDS}
          of={(item) => item.kind}
          labels={KIND_LABEL}
          value={kind}
          onChange={setKind}
        />
        <label className="field inline">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜尋：漢字、한글、かな、意思、例句"
          />
        </label>
      </div>

      {kind ? <p className="muted">{KIND_LABEL[kind].desc}</p> : null}
      {kind || q.trim() ? (
        <p className="muted small">顯示 {list.length} / {FALSE_FRIENDS.length} 筆</p>
      ) : null}

      <ExpandGroup>
        <div className="idiom-list">
          {list.map((item) => (
            <FalseFriendCard key={item.id} item={item} ja={ja} ko={ko} />
          ))}
          {!list.length ? <p className="empty">找不到符合的詞條。</p> : null}
        </div>
      </ExpandGroup>

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to={`/${lang.code}/topics/idioms`}>中日韓四字成語</Link>：三國通用、字面不同與意思不同的成語對照</li>
        <li><Link to="/ko/vocab/false-friends">韓文背單字：假朋友速覽</Link>：搭配漢字音速記規則一次複習</li>
        <li><Link to="/ja/vocab/false-friends">日文背單字：假朋友速覽</Link>：音讀速記裡的常見假朋友清單</li>
        <li><Link to="/ko/topics/sino-korean">漢字音與中古漢語</Link>：從中古漢語看韓國漢字音規律</li>
        <li><Link to="/ja/topics/kanji-on">漢字音讀：吳音・漢音・唐音</Link>：看同一個漢字在日語為何有好幾種讀音</li>
      </ul>
    </>
  );
}
