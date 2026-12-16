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
import Topics from './Topics';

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
          <Route path=":lang/tools" element={<Tools />} />
          <Route path=":lang/topics" element={<Topics />} />
          <Route path=":lang/topics/:id" element={<Topics />} />
        </Routes>
      </WordPanelProvider>
    </MemoryRouter>,
  );
}

describe('pages render without crashing', () => {
  const paths = [
    '/', '/ko', '/ja', '/ko/letters', '/ko/letters/ㄹ', '/ko/letters/ㅢ', '/ko/letters/ㄺ', '/ja/letters/あ',
    '/ko/lookup', '/ko/lookup?q=읽는다', '/ko/rules', '/ko/rules/liquidization', '/ko/grammar',
    '/ko/grammar/adnominal', '/ko/tools', '/ko/topics', '/ko/topics/north-south',
    '/ko/topics/history', '/ko/topics/sino-korean',
  ];
  for (const p of paths) it(p, () => expect(render(p).length).toBeGreaterThan(100));

  it('letter page lists examples by position', () => {
    const html = render('/ko/letters/ㄹ');
    expect(html).toContain('收音（받침）');
    expect(html).toContain('가을');
  });

  it('lookup shows derivation', () => {
    const html = render('/ko/lookup?q=읽는다');
    expect(html).toContain('잉는다');
    expect(html).toContain('youglish.com/pronounce/');
  });
});
