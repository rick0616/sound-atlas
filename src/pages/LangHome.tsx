import { Link, Navigate } from 'react-router-dom';
import { useLang } from './useLang';

export default function LangHome() {
  const lang = useLang();
  if (!lang) return <Navigate to="/" replace />;
  const blocks = [
    { to: 'letters', title: '字母', desc: lang.letterGroups.map((g) => `${g.title} ${g.letters.length}`).join('、'), on: lang.letterGroups.length > 0 },
    { to: 'lookup', title: lang.WordDetail ? '單字查詢' : '發音查詢', desc: lang.WordDetail ? '輸入單字、變化形、句子，或中文、英文意思，看首・根・尾的拆解、詞族和發音。' : '輸入任何詞或句子，看實際發音與每一步音變。', on: !!lang.analyze },
    { to: 'rules', title: '音變規則', desc: `${lang.rules.length} 條規則，附例字與圖表。`, on: lang.rules.length > 0 },
    { to: 'vocab', title: '背單字', desc: lang.vocabIntro?.summary ?? (lang.code === 'ja' ? '用中文猜音讀：注音韻母→音讀、韻尾、聲母的對應規則，字族與假朋友。' : '用中文猜韓文：注音韻母→韓文母音、收音、子音的對應規則，字族與假朋友。'), on: lang.vocab.length > 0 },
    { to: 'grammar', title: '文法', desc: `${lang.grammar.length} 個文法點，例句可點播。`, on: lang.grammar.length > 0 },
    { to: 'lyrics', title: '歌詞', desc: lang.code === 'ja' ? '載入日文歌詞：自動斷詞、標假名，每個詞可點，看原形、活用、發音與文法。' : '載入 K-pop 歌詞：每個詞可點，看原形、詞尾、發音與文法。', on: !!lang.analyze && !!lang.explain },
    { to: 'quotes', title: '句子本', desc: '把新聞、雜誌裡寫得好的句子收進來，抽出骨架、仿寫，再看中文寫回去。小標籤點回原文。', on: !!lang.sentences },
    { to: 'topics', title: '專題', desc: lang.articles.map((a) => a.title).join('、'), on: lang.articles.length > 0 },
    { to: 'tools', title: '工具', desc: lang.tools.map((t) => t.title).join('、'), on: lang.tools.length > 0 },
  ];
  return (
    <section>
      <h1>{lang.nativeName} <span className="muted">{lang.name}</span></h1>
      <p className="lead">{lang.tagline}</p>
      {lang.status === 'planned' ? (
        <p className="banner">這個語言還在規劃中，內容陸續加入。</p>
      ) : null}
      <div className="cards">
        {blocks.filter((b) => b.on).map((b) => (
          <Link key={b.to} to={`/${lang.code}/${b.to}`} className="card">
            <div className="card-title">{b.title}</div>
            <p>{b.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
