import { Navigate } from 'react-router-dom';
import { IndexLinks } from '../components/SectionNav';
import { useLang } from './useLang';

export default function LangHome() {
  const lang = useLang();
  if (!lang) return <Navigate to="/" replace />;
  const { vocabIntro } = lang;
  const blocks = [
    { id: 'letters', title: '字母', desc: lang.letterGroups.map((g) => `${g.title} ${g.letters.length}`).join('、'), on: lang.letterGroups.length > 0 },
    { id: 'lookup', title: lang.WordDetail ? '單字查詢' : '發音查詢', desc: lang.WordDetail ? '輸入單字、變化形、句子，或中文、英文意思，看拆解、詞族和發音。' : '輸入任何詞或句子，看實際發音與每一步音變。', on: !!lang.analyze },
    { id: 'rules', title: '音變規則', desc: `${lang.rules.length} 條規則，附例字與圖表。`, on: lang.rules.length > 0 },
    { id: 'vocab', title: '背單字', desc: vocabIntro?.summary ?? `用中文猜${lang.code === 'ja' ? '音讀' : '韓文'}：母音、收音、子音的對應規則，字族與假朋友。`, on: lang.vocab.length > 0 },
    { id: 'grammar', title: '文法', desc: `${lang.grammar.length} 個文法點，例句可點播。`, on: lang.grammar.length > 0 },
    { id: 'lyrics', title: '歌詞', desc: `載入${lang.code === 'ja' ? '日文' : ' K-pop '}歌詞，每個詞可點，看原形、發音與文法。`, on: !!lang.analyze && !!lang.explain },
    { id: 'quotes', title: '句子本', desc: '收下寫得好的句子，抽出骨架、仿寫，再看中文寫回去。', on: !!lang.sentences },
    { id: 'topics', title: '專題', desc: `${lang.articles.length} 篇：${[...new Set(lang.articles.map((a) => a.group))].join('、')}。`, on: lang.articles.length > 0 },
    { id: 'tools', title: '工具', desc: lang.tools.map((t) => t.title).join('、'), on: lang.tools.length > 0 },
  ];
  return (
    <section className="section-index">
      <h1>{lang.nativeName} <small className="muted">{lang.name}</small></h1>
      <p className="lead">{lang.tagline}</p>
      {lang.status === 'planned' ? (
        <p className="banner">這個語言還在規劃中，內容陸續加入。</p>
      ) : null}
      <IndexLinks items={blocks.filter((b) => b.on).map((b) => ({ ...b, to: `/${lang.code}/${b.id}` }))} />
    </section>
  );
}
