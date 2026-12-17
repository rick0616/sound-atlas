import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../core/types';
import { Pitch } from '../../components/Pitch';
import { InlineWord } from '../../components/WordChip';
import { accentTypeName, moraeOf, pitchPattern } from './accent';

/** Word, reading, accent number, gloss: the examples the アクセント rule draws (checked against UniDic in accent.test.ts). */
export const ACCENT_EXAMPLES: [string, string, number, string][] = [
  ['端', 'はし', 0, '邊緣'],
  ['箸', 'はし', 1, '筷子'],
  ['橋', 'はし', 2, '橋'],
  ['飴', 'あめ', 0, '糖果'],
  ['雨', 'あめ', 1, '雨'],
  ['学校', 'がっこう', 0, '學校'],
  ['先生', 'せんせい', 3, '老師'],
  ['食べる', 'たべる', 2, '吃'],
  ['弟', 'おとうと', 4, '弟弟'],
];

/** Pitch drawings for the アクセント rule page (patterns computed by accent.ts). */
export default function AccentDemo({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <div className="table-wrap">
        <table className="pitch-table">
          <thead>
            <tr><th>詞</th><th>意思</th><th>高低（接 が）</th><th>型</th></tr>
          </thead>
          <tbody>
            {ACCENT_EXAMPLES.map(([word, kana, n, gloss]) => {
              const morae = moraeOf(kana);
              return (
                <tr key={word}>
                  <td className="big" lang={lang.code}>
                    <InlineWord lang={lang} text={word} gloss={gloss} label={<>{word}<small className="muted">（{kana}）</small></>} />
                  </td>
                  <td>{gloss}</td>
                  <td lang={lang.code}><Pitch kana={kana} morae={morae} pattern={pitchPattern(kana, n)} /></td>
                  <td>{accentTypeName(n, morae.length)} <span className="mono">[{n}]</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        想查別的詞？在<Link to={`/${lang.code}/lookup?q=はし`}>發音查詢</Link>輸入假名或漢字（單詞），結果下方會列出東京式音調。
      </p>
    </>
  );
}
