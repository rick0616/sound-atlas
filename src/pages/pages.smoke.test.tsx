import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../components/WordPanel';
import Home from './Home';
import LangHome from './LangHome';
import Letters from './Letters';
import Lookup from './Lookup';
import Rules from './Rules';
import Grammar from './Grammar';
import Tools from './Tools';
import Vocab from './Vocab';

function render(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <WordPanelProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path=":lang" element={<LangHome />} />
          <Route path=":lang/letters" element={<Letters />} />
          <Route path=":lang/letters/:id" element={<Letters />} />
          <Route path=":lang/lookup" element={<Lookup />} />
          <Route path=":lang/rules" element={<Rules />} />
          <Route path=":lang/rules/:id" element={<Rules />} />
          <Route path=":lang/grammar" element={<Grammar />} />
          <Route path=":lang/grammar/:id" element={<Grammar />} />
          <Route path=":lang/vocab" element={<Vocab />} />
          <Route path=":lang/vocab/:id" element={<Vocab />} />
          <Route path=":lang/tools" element={<Tools />} />
        </Routes>
      </WordPanelProvider>
    </MemoryRouter>,
  );
}

describe('pages render without crashing', () => {
  const paths = [
    '/', '/ko', '/ja', '/ko/letters', '/ko/letters/ㄹ', '/ko/letters/ㅢ', '/ko/letters/ㄺ', '/ja/letters/あ',
    '/ko/lookup', '/ko/lookup?q=읽는다', '/ko/rules', '/ko/rules/liquidization', '/ko/grammar',
    '/ko/grammar/adnominal', '/ko/tools', '/ko/vocab', '/ko/vocab/is-it-sino', '/ko/vocab/vowels',
    '/ko/vocab/finals', '/ko/vocab/consonants', '/ko/vocab/initial-law', '/ko/vocab/families',
    '/ko/vocab/false-friends', '/ko/vocab/practice',
  ];
  for (const p of paths) it(p, () => expect(render(p).length).toBeGreaterThan(100));

  it('letter page lists examples by position', () => {
    const html = render('/ko/letters/ㄹ');
    expect(html).toContain('收音（받침）');
    expect(html).toContain('가을');
  });

  it('vowel page shows the 注音 → 母音 table with examples and exceptions', () => {
    const html = render('/ko/vocab/vowels');
    expect(html).toContain('ㄠ ㄧㄠ（ao, iao）');
    expect(html).toContain('高');
    expect(html).toContain('例外');
  });

  it('漢字詞 checker rejects native finals', () => {
    const html = render('/ko/vocab/is-it-sino');
    expect(html).toContain('可能是漢字音');
  });

  it('lookup shows derivation', () => {
    const html = render('/ko/lookup?q=읽는다');
    expect(html).toContain('잉는다');
    expect(html).toContain('youglish.com/pronounce/');
  });
});
