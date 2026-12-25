import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../components/WordPanel';
import { loadDeDict, setDeDictLoader } from '../languages/de/dict';
import { deFugen } from '../languages/de/fugen';
import { deExamples, deMore, deSite } from '../languages/de/more';
import Home from './Home';
import LangHome from './LangHome';
import Letters from './Letters';
import Lookup from './Lookup';
import Rules from './Rules';
import Grammar from './Grammar';
import Tools from './Tools';
import Lyrics from './Lyrics';
import Vocab from './Vocab';
import Topics from './Topics';
import Cards from './Cards';
import Review from './Review';
import Quotes from './Quotes';
import QuoteReview from './QuoteReview';
import Notebook from './Notebook';
import Guide from './Guide';

const store = new Map<string, string>();
Object.assign(globalThis, {
  location: { origin: "http://localhost" },
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
});

/** What is read: a sentence whose words can be tapped is many elements. */
const textOf = (html: string) => html.replace(/<[^>]*>/g, '');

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
          <Route path=":lang/lyrics" element={<Lyrics />} />
          <Route path=":lang/lyrics/:id" element={<Lyrics />} />
          <Route path=":lang/topics" element={<Topics />} />
          <Route path=":lang/topics/:id" element={<Topics />} />
          <Route path=":lang/cards" element={<Cards />} />
          <Route path=":lang/cards/review" element={<Review />} />
          <Route path=":lang/quotes" element={<Quotes />} />
          <Route path=":lang/quotes/review" element={<QuoteReview />} />
          <Route path=":lang/quotes/:id" element={<Quotes />} />
          <Route path="notebook" element={<Notebook />} />
          <Route path="notebook/:id" element={<Notebook />} />
          <Route path="guide" element={<Guide />} />
          <Route path="guide/:tab" element={<Guide />} />
        </Routes>
      </WordPanelProvider>
    </MemoryRouter>,
  );
}

/** What a reader sees: every word of an example has its own element to tap. */
const seen = (html: string) => html.replace(/<[^>]*>/g, '');

describe('pages render without crashing', () => {
  const paths = [
    '/', '/ko', '/ja', '/ko/letters', '/ko/letters/ㄹ', '/ko/letters/ㅢ', '/ko/letters/ㄺ', '/ja/letters/あ',
    '/ko/lookup', '/ko/lookup?q=읽는다', '/ko/rules', '/ko/rules/liquidization', '/ko/grammar',
    '/ko/grammar/adnominal', '/ko/tools', '/ko/vocab', '/ko/vocab/is-it-sino', '/ko/vocab/vowels',
    '/ko/vocab/finals', '/ko/vocab/consonants', '/ko/vocab/initial-law', '/ko/vocab/families',
    '/ko/vocab/false-friends', '/ko/vocab/practice', '/ja/vocab', '/ja/vocab/is-it-on', '/ja/vocab/vowels',
    '/ja/vocab/finals', '/ja/vocab/consonants', '/ja/vocab/sound-changes', '/ja/vocab/families',
    '/ja/vocab/false-friends', '/ja/vocab/practice',
    '/ko/grammar/adnominal', '/ko/tools', '/ko/topics', '/ko/topics/north-south',
    '/ko/topics/history', '/ko/topics/sino-korean', '/ko/topics/idioms', '/ko/topics/fillers',
    '/ko/topics/speech-levels', '/ko/topics/reduplicated', '/ko/topics/dialects',
    '/ja/topics', '/ja/topics/kanji-on', '/ja/topics/idioms', '/ja/topics/dialects',
    '/ja/lookup', '/ja/lookup?q=がっこう', '/ja/lookup?q=学校', '/ja/lookup?q=はし', '/ja/rules', '/ja/rules/hatsuon', '/ja/rules/accent',
    '/ko/cards', '/ko/cards/review', '/ja/cards/review', '/notebook', '/ko/lyrics', '/ko/lyrics/new', '/ko/lyrics/missing', '/ko/lookup?q=학교에서&ctx=학교에서 공부해요&tr=在學校讀書&src=test',
    '/guide', '/guide/pages', '/guide/data', '/guide/changelog', '/guide/nonsense',
    '/de', '/de/vocab', '/de/topics', '/de/grammar', '/de/lookup', '/de/cards', '/de/cards/review', '/de/vocab/affixes',
  ];
  for (const p of paths) it(p, () => expect(render(p).length).toBeGreaterThan(100));

  it('review asks for the missing word, and keeps it out of the page; a topic narrows the cards', () => {
    const srs = { state: 'review', due: 0, interval: 1, ease: 2.5, reps: 2, lapses: 0, first: 0, last: 0 };
    const card = { lang: 'ko', pron: '', roman: '', related: [], createdAt: 0, updatedAt: 0, srs };
    store.set('sound-atlas:cards', JSON.stringify([
      { ...card, id: 'q1', word: '학교', lemma: '학교', meaning: '學校', sentence: '학교에서 공부해요.', topics: ['地點'] },
      { ...card, id: 'q2', word: '물', lemma: '물', meaning: '水' },
    ]));
    store.set('sound-atlas:quiz', '{"on":true}');
    const html = render('/ko/cards/review?topic=地點');
    expect(html).toContain('填入句子裡缺的字');
    expect(seen(html)).toContain('에서 공부해요.');
    // The other words can be tapped; the one asked for, and what hangs on it, cannot.
    expect(html).toMatch(/role="button"[^>]*>공부해요</);
    expect(html).not.toMatch(/role="button"[^>]*>에서/);
    expect(html).not.toContain('학교');
    expect(html).toMatch(/複習 (?:<!-- -->)?1</);
    // A card never studied is asked as well.
    store.set('sound-atlas:cards', JSON.stringify([{ ...card, srs: undefined, id: 'q3', word: '물', lemma: '물', meaning: '水' }]));
    expect(render('/ko/cards/review')).toContain('看意思寫出這個字');
    store.set('sound-atlas:cards', JSON.stringify([{ ...card, id: 'q1', word: '학교', lemma: '학교', meaning: '學校', topics: ['地點'] }, { ...card, id: 'q2', word: '물', lemma: '물', meaning: '水' }]));
    const list = render('/ko/cards?topic=地點');
    expect(list).toContain('開始複習');
    expect(list.match(/class="card-row/g)).toHaveLength(1);
    store.clear();
  });

  it('the words of an example can be tapped, on a card the one it asks for only with the answer', () => {
    const card = { lang: 'de', pron: '', roman: '', related: [], createdAt: 0, updatedAt: 0, id: 'q1', word: 'Maßnahmen', lemma: 'Maßnahme', say: 'die Maßnahme', meaning: '措施', sentence: 'Die Regierung hat neue „Maßnahmen“ angekündigt.' };
    store.set('sound-atlas:cards', JSON.stringify([card]));
    const words = (html: string) => [...html.matchAll(/role="button"[^>]*class="tap"[^>]*>(.*?)<\/span>/g)].map((m) => seen(m[1]));
    expect(words(render('/de/cards'))).toEqual(['Die', 'Regierung', 'hat', 'neue', 'Maßnahmen', 'angekündigt']);
    const front = render('/de/cards/review');
    expect(words(front)).toEqual(['Die', 'Regierung', 'hat', 'neue', 'angekündigt']);
    expect(front).toContain('<b>Maßnahmen</b>');
    expect(seen(front)).toContain(card.sentence);
    // Japanese is split by a dictionary that is only fetched when asked for.
    store.set('sound-atlas:cards', JSON.stringify([{ ...card, lang: 'ja', word: '飲む', lemma: '飲む', say: undefined, sentence: '水を飲む。' }]));
    expect(words(render('/ja/cards'))).toEqual(['水を飲む。']);
    store.clear();
    expect(words(render('/de/lookup?q=ankündigen'))).toContain('Maßnahmen');
  });

  it('Japanese lookup shows the IPA line and asks for kana when given 漢字', () => {
    expect(render('/ja/lookup?q=さんぽ')).toContain('sampo');
    expect(render('/ja/lookup?q=学校')).toContain('看不出讀音');
  });

  it('Japanese lookup has a pitch section for single words only; Korean has none', () => {
    expect(render('/ja/lookup?q=はし')).toContain('音調（東京）');
    expect(render('/ja/lookup?q=わたしは がくせいです')).not.toContain('音調（東京）');
    expect(render('/ko/lookup?q=학교')).not.toContain('音調');
    const rule = render('/ja/rules/accent');
    expect(rule).toContain('頭高');
    expect(rule).toContain('p-hi');
  });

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

  it('lookup shows the video sentence with clickable words', () => {
    const html = render('/ko/lookup?q=학교에서&ctx=학교에서 공부해요&tr=在學校讀書&src=影片 1:23');
    expect(html).toContain('ctx-word on');
    expect(html).toContain('在學校讀書');
    expect(html).toContain('查詢詞源與聯想詞中');
  });

  it('fillers topic renders daily spoken fillers and links from grammar', () => {
    const html = render('/ko/topics/fillers');
    for (const token of ['근데', '그니까', '있잖아요', '약간', '막', '어쨌든', '솔찌키', '일딴']) {
      expect(html).toContain(token);
    }
    expect(render('/ko/grammar')).toContain('/ko/topics/fillers');
  });

  it('speech-levels topic renders honorific guide and links from grammar', () => {
    const html = render('/ko/topics/speech-levels');
    for (const token of ['합쇼체', '해요체', '반말', '말 놓기', '계시다', '있으시다', '당신', '노핌뻡', '존댄말']) {
      expect(html).toContain(token);
    }
    expect(render('/ko/grammar')).toContain('/ko/topics/speech-levels');
  });

  it('reduplicated topic renders sound symbolism lab, catalog, and pronunciations', () => {
    const html = render('/ko/topics/reduplicated');
    for (const token of [
      '바삭바삭하다', '쫄깃쫄깃하다', '울퉁불퉁하다', '알록달록하다',
      '싱숭생숭하다', '동글동글하다', '둥글둥글하다', '바삭빠사카다', '들쑹날쑤카다',
    ]) {
      expect(html).toContain(token);
    }
  });

  it('dialects topic renders all 6 dialect regions, comparison table, and false friends', () => {
    const html = render('/ko/topics/dialects');
    for (const token of [
      '경상도', '전라도', '충청도', '강원도', '제주어',
      '억수로', '거시기', '폭싹 속았수다', '괜찮아유', '어디 가노',
      '南韓六大方言區互動地圖', 'aria-pressed="true"', 'map-region-group r-gyeongsang on',
    ]) {
      expect(html).toContain(token);
    }
  });

  it('notebook receive and missing pages', () => {
    expect(render('/notebook/receive')).toContain('等待 vid-translate');
    expect(render('/notebook/missing')).toContain('找不到這則筆記');
    expect(render('/notebook')).toContain('還沒有筆記');
  });

  it('sino-korean renders clickable audio readings and phonetic guide', () => {
    const html = render('/ko/topics/sino-korean');
    expect(html).toContain('音標速查表');
    expect(html).toContain('中古漢語擬音');
    expect(html).toContain('AI 人聲擬音');
    expect(html).toContain('漢火擬音');
    expect(html).toContain('教育部真人音檔');
    expect(html).toContain('粵語「學」hok6');
  });

  it('every side list has the box its links are laid out in', () => {
    // styles.css lays out `.side-items a`; links straight inside .side-list run together on one line.
    for (const path of ['/ko/lyrics', '/ko/topics/dialects', '/de/vocab/news']) {
      const nav = render(path).match(/<nav class="side-list".*?<\/nav>/s)?.[0] ?? '';
      expect(nav, path).toContain('class="side-items');
      expect(nav.slice(0, nav.indexOf('class="side-items')).match(/<a /g)?.length ?? 0, path).toBeLessThanOrEqual(1);
    }
  });

  it('kanji-on renders clickable Middle Chinese readings and phonetic guide', () => {
    const html = render('/ja/topics/kanji-on');
    expect(html).toContain('中古漢語擬音');
    expect(html).toContain('AI 人聲擬音');
    expect(html).toContain('音標速查表');
  });

  it('German lookup breaks a word into prefix, root and suffix', () => {
    const html = render('/de/lookup?q=Unabhängigkeit');
    for (const t of ['k-pre', 'k-root', 'k-suf', '← <!-- -->hängen', '記憶', '可直翻', '詞族', '加入單字卡', 'ˈʊnʔapˌhɛŋɪçkaɪ̯t']) expect(html, t).toContain(t);
  });

  it('German lookup takes inflected forms, Chinese meanings, sentences and homographs', () => {
    expect(render('/de/lookup?q=Vorgesetzten')).toContain('</span>Vorgesetzte</span>');
    expect(render('/de/lookup?q=前提')).toContain('Voraussetzung');
    expect(render('/de/lookup?q=前提')).not.toContain('youglish');
    // A dictionary form picked in the dictionary replaces the inflected form that was typed.
    expect(render('/de/lookup?q=gehört&lemma=hören')).toContain('ˈhøːʁən');
    expect(render('/de/lookup?q=ruft')).toContain('要看句子裡的前綴');
    const sentence = render('/de/lookup?q=Die Regierung kündigt neue Maßnahmen an.');
    expect(sentence).toContain('逐詞查詢');
    expect(sentence).toContain('宣布、預告');
    expect(render('/de/lookup?q=übersetzen&lemma=' + encodeURIComponent('V:über|setzen'))).toContain('ˈyːbɐˌzɛtsən');
  });

  it('German lookup takes English meanings, without pronouncing them as German', () => {
    const html = render('/de/lookup?q=announce');
    for (const t of ['的德文', 'ankündigen', '正在查字典']) expect(html, t).toContain(t);
    expect(html).not.toContain('youglish');
    expect(render('/de/lookup?q=announce&lemma=' + encodeURIComponent('V:an|kündigen'))).toContain('youglish');
    expect(render('/de/lookup?q=become')).toContain('youglish'); // not on the site: German until the dictionary says otherwise
    const gift = render('/de/lookup?q=gift');
    for (const t of ['用英文找', '毒藥']) expect(gift, t).toContain(t);
    expect(render('/de/lookup?q=Unabhängigkeit')).not.toContain('用英文找');
  });

  it('German lookup takes phrases, and tells near-synonyms apart', () => {
    const phrase = render('/de/lookup?q=Entscheidung%20treffen');
    for (const t of ['eine Entscheidung treffen', 'make a decision', '單一動詞', '加入單字卡', '逐詞查詢']) expect(phrase, t).toContain(t);
    expect(render('/de/lookup?q=freuen&lemma=P:freuen-auf')).toContain('look forward to');
    expect(render('/de/lookup?q=zur%20Verf%C3%BCgung')).toContain('zur Verfügung stehen');
    expect(render('/de/lookup?q=Das%20Gesetz%20tritt%20morgen%20in%20Kraft.')).toContain('這裡用到的片語');
    expect(render('/de/lookup?q=make%20a%20decision')).toContain('eine Entscheidung treffen');
    expect(render('/de/lookup?q=生效')).toContain('in Kraft treten');
    expect(render('/de/lookup?q=Entscheidung')).toContain('片語與固定搭配');
    const word = render('/de/lookup?q=verz%C3%B6gern');
    for (const t of ['近義詞', '怎麼分', 'verspäten', '/de/topics/synonyms?set=delay']) expect(word, t).toContain(t);
    expect(render('/de/lookup?q=hervorheben')).toContain('意思相近');
    const noun = render('/de/lookup?q=Verz%C3%B6gerung');
    for (const t of ['近義詞', '對應的動詞怎麼分', '遲到、誤點', 'verschieben']) expect(noun, t).toContain(t);
    expect(word).toContain('名詞：');
    expect(render('/de/lookup?q=kontinuierlich')).toContain('kontinu');
  });

  it('German lookup of a word outside the lists: from the dictionary, a guess, or nothing', async () => {
    expect(render('/de/lookup?q=Schmetterling')).toContain('正在查字典');
    const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
    setDeDictLoader(async () => [read('de-dict.tsv'), read('de-forms.tsv')]);
    deMore.setLoader(async () => read('de-more.tsv'));
    deSite.setLoader(async () => read('de-site.tsv'));
    deExamples.setLoader(async () => read('de-examples.tsv'));
    await Promise.all([loadDeDict(), deMore.get(), deSite.get(), deExamples.get()]);
    const built = render('/de/lookup?q=Tier%C3%A4rztinnen');
    for (const t of ['字典拆解', '← <!-- -->Arzt', '動物']) expect(built).toContain(t);
    // In no dictionary: read from the words it is made of, or left alone.
    const fresh = render('/de/lookup?q=Haushaltsplanungen');
    for (const t of ['>推測</span>', 'Haushaltsplanung', '預算＋規劃', '再拆到最小', '應該是它的變化形']) expect(fresh).toContain(t);
    const listed = render('/de/lookup?q=Regierungssprecher');
    for (const t of ['>推測</span>', '政府＋發言人', '沒有寫它怎麼組成']) expect(listed).toContain(t);
    expect(render('/de/lookup?q=Xyzzkrt')).toContain('字典也沒有收');
    // The same page for a word of the dictionary as for one of the site.
    const only = render('/de/lookup?q=scheitern');
    for (const t of ['de-detail', '加入單字卡', '字典：']) expect(only, t).toContain(t);
    const none = render('/de/lookup?q=Legende');
    for (const t of ['這個字沒有拆解', '傳說', '取自 Wiktionary', '加入單字卡']) expect(none, t).toContain(t);
    const loan = render('/de/lookup?q=Assistenz');
    for (const t of ['外來字', '協助', 'assistieren', 'Assistent']) expect(loan, t).toContain(t);
    expect(render('/de/lookup?q=fl%C3%BCchten')).toContain('意思相近');
    // Macht is a word of its own, not only a form of machen; picked, it stays that.
    for (const url of ['/de/lookup?q=Macht', '/de/lookup?q=Macht&lemma=Macht']) expect(render(url)).toMatch(/<span class="de-art g-f">die<\/span>(?: |<!-- -->)+Macht/);
    expect(render('/de/lookup?q=gefunden')).toContain('找到');
    // Is it worth learning, and a sentence, for the site's words and the dictionary's.
    const site = render('/de/lookup?q=beantworten');
    for (const t of ['de-worth-tag', '新聞：約每', '名）', 'de-example']) expect(site, t).toContain(t);
    for (const w of ['entpacken', 'kuppeln']) expect(render(`/de/lookup?q=${w}`), w).toContain('沒有詞頻資料');
    expect(site).not.toContain('沒有詞頻資料');
    const news = render('/de/lookup?q=Schuldenbremse');
    for (const t of ['de-worth-tag', '執政聯盟為了舉債上限爭論不休。']) expect(news, t).toContain(t);
    expect(render('/de/lookup?q=fl%C3%BCchten')).toContain('tatoeba.org');
    expect(render('/de/lookup?q=%E5%BB%B6%E8%AA%A4')).toContain('de-worth-tag');
    // English that only the dictionary knows; a German phrase stays one.
    const become = render('/de/lookup?q=become');
    for (const t of ['小心長得像的', 'bekommen', 'werden']) expect(become, t).toContain(t);
    expect(become).not.toContain('youglish');
    expect(render('/de/lookup?q=interest%20rate')).toContain('Zinssatz');
    expect(render('/de/lookup?q=police')).toContain('德文也有');
    expect(render('/de/lookup?q=war')).toContain('用英文找');
    expect(render('/de/lookup?q=neue%20Regierung')).toContain('逐詞查詢');
  });

  it('news and work words list every theme with breakdown and example', () => {
    const news = seen(render('/de/vocab/news'));
    for (const t of ['政治與選舉', 'ankündigen', 'Die Regierung hat neue Maßnahmen angekündigt.', '整個主題加入單字卡（']) expect(news).toContain(t);
    expect(render('/de/vocab/work?theme=work-contract')).toContain('Vereinbarkeit');
    expect(render('/de/vocab/talk')).toContain('quatschen');
    expect(render('/de/vocab/talk?theme=talk-denglisch')).toContain('Meeting');
  });

  it('spoken German: replies by situation, particles, swallowed words, news retold, practice', () => {
    const replies = render('/de/topics/umgangssprache');
    for (const t of ['對方', 'badge', '加入單字卡', '/de/topics/denglisch']) expect(replies, t).toContain(t);
    // The lookup links to a group.
    const group = render('/de/topics/umgangssprache?group=thanks');
    expect(group).toContain('Kein Ding!');
    expect(replies).not.toContain('Kein Ding!');
    expect(textOf(render('/de/topics/umgangssprache?tab=particles'))).toContain('Komm ruhig!');
    expect(render('/de/topics/umgangssprache?tab=swallowed')).toContain('haste');
    expect(render('/de/topics/umgangssprache?tab=news')).toContain('hinkriegen');
    // The answers stay out of the page until one is given.
    const quiz = render('/de/topics/umgangssprache?tab=quiz');
    for (const t of ['Doch! Gestern Abend.', '檢查']) expect(quiz, t).toContain(t);
    for (const t of ['反駁否定句', 'Haste heute', 'Hast du heute']) expect(textOf(quiz), t).not.toContain(t);
    expect(render('/de/lookup?q=Kein%20Ding')).toContain('/de/topics/umgangssprache?group=thanks');
    // Typed, and from the drawer of a tapped sentence.
    for (const url of ['/de/lookup?q=haste', '/de/lookup?q=Haste&lemma=hast+du&ctx=Haste+mal+Feuer?']) {
      const short = render(url);
      for (const t of ['口語縮短', 'hast du', '/de/topics/umgangssprache?tab=swallowed']) expect(short, t).toContain(t);
    }
  });

  it('linking s: the questions, a word looked up, the words to learn, traps, practice', async () => {
    const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
    deFugen.setLoader(async () => read('de-fugen.tsv'));
    expect(textOf(render('/de/topics/fugen-s'))).toContain('正在載入字典');
    setDeDictLoader(async () => [read('de-dict.tsv'), read('de-forms.tsv')]);
    await Promise.all([loadDeDict(), deFugen.get()]);
    // With the dictionary here: a participle in its sentence is the verb, alone it is what the dictionary has.
    const ctx = (q: string, s: string) => textOf(render(`/de/lookup?q=${q}&ctx=${encodeURIComponent(s)}`));
    const grown = ctx('herangewachsen', 'Kinshasa ist zu einer der größten Städte Afrikas herangewachsen.');
    for (const t of ['「herangewachsen」是 heranwachsen 的變化形', '也可能是：herangewachsen', 'wuchs heran']) expect(grown, t).toContain(t);
    expect(ctx('verhindert', 'Die Polizei hat Schlimmeres verhindert.')).toContain('字典另外收了 verhindert');
    // The site has the adjective as well.
    expect(ctx('enttäuscht', 'Das Ergebnis hat viele Beobachter enttäuscht.')).toContain('「enttäuscht」是 enttäuschen 的變化形');
    expect(ctx('enttäuscht', 'Ich bin sehr enttäuscht.')).not.toContain('的變化形');
    expect(textOf(render('/de/lookup?q=herangewachsen'))).toContain('也可能是：heranwachsen');
    // A verb of the dictionary and one of the site, with sich in the sentence, without it, and alone.
    const flood = ctx('zeichnet&lemma=abzeichnen', 'In den Flutgebieten zeichnet sich keine Entspannung ab.');
    for (const t of ['sich abzeichnen', '看得出來', '不加 sich：abzeichnen']) expect(flood, t).toContain(t);
    const copy = ctx('zeichnet&lemma=abzeichnen', 'Er zeichnet das Bild ab.');
    for (const t of ['加 sich：sich abzeichnen', '看得出來']) expect(copy, t).toContain(t);
    expect(copy).not.toContain('不加 sich');
    expect(ctx('treffen', 'Wir treffen uns um acht.')).toContain('不加 sich：treffen');
    expect(ctx('treffen', 'Wir treffen eine Entscheidung.')).toContain('加 sich：sich treffen');
    expect(textOf(render('/de/lookup?q=sich%20abzeichnen'))).toContain('不加 sich：abzeichnen');
    // There is no beeilen without it.
    const hurry = textOf(render('/de/lookup?q=beeilen'));
    expect(hurry).toContain('sich beeilen');
    expect(hurry).not.toContain('加 sich：');
    const rules = textOf(render('/de/topics/fugen-s'));
    for (const t of ['Regierungs-', '一定加 s', 'Regierungschef', 'Schutzmaßnahme', '照順序問這 8 題']) expect(rules, t).toContain(t);
    const odd = textOf(render('/de/topics/fugen-s?w=Umweltsschutz'));
    for (const t of ['不是一般的寫法', '通常寫成 Umweltschutz']) expect(odd, t).toContain(t);
    const verb = textOf(render('/de/topics/fugen-s?w=Arbeitgeber'));
    for (const t of ['Arbeitgeber 本身是少數：不加', '這個字是例外']) expect(verb, t).toContain(t);
    const words = textOf(render('/de/topics/fugen-s?tab=words'));
    for (const t of ['Bundeskanzler', 'Völkerrecht', 'Hilfsmittel', '去掉 -e', 'Sicherheits-']) expect(words, t).toContain(t);
    const traps = textOf(render('/de/topics/fugen-s?tab=traps'));
    for (const t of ['Arbeit geben', 'Mitgliedstaat', '小兒科醫生', 'Arbeits- und Sozialministerium']) expect(traps, t).toContain(t);
    const quiz = textOf(render('/de/topics/fugen-s?tab=quiz'));
    expect(quiz).toContain('Regierung ＋ Krise');
    expect(quiz).not.toContain('-ung 一定加 s。');
  });

  it('connectors: sets, the whole list, word order, practice, and the lookup', () => {
    const sets = render('/de/topics/connectors');
    for (const t of ['jedoch、allerdings、dennoch、hingegen', '怎麼分', 'vielmehr', 'viel mehr']) expect(sets, t).toContain(t);
    // The first set is open, another one when the lookup links to it.
    const isOpen = (html: string, id: string) => /<div(?: hidden="")?><ul class="de-syns">/.exec(html.slice(html.indexOf(`id="set-${id}"`)))![0].startsWith('<div>');
    expect(textOf(sets)).toContain('es liegt jedoch sehr zentral');
    const linked = render('/de/topics/connectors?set=jenseits');
    expect([isOpen(sets, 'jedoch'), isOpen(sets, 'jenseits'), isOpen(linked, 'jedoch'), isOpen(linked, 'jenseits')]).toEqual([true, false, false, true]);
    const list = render('/de/topics/connectors?tab=list&group=ort');
    for (const t of ['jenseits', 'unweit', '介系詞', '加入單字卡']) expect(list, t).toContain(t);
    expect(textOf(render('/de/topics/connectors?tab=order'))).toContain('Trotz des starken Regens');
    const quiz = render('/de/topics/connectors?tab=quiz');
    for (const t of ['Andernfalls', 'Dennoch', 'Folglich']) expect(quiz, t).toContain(t);
    expect(quiz).not.toContain('照理不會客滿');
    const twins = textOf(render('/de/topics/connectors?tab=wo-da'));
    for (const t of ['weshalb die Klinik Patienten verlegen musste', 'wobei 不是 whereby', 'whereas', '看起來成對，其實不能換']) expect(twins, t).toContain(t);
    for (const [q, t] of [['wobei', 'wobei der Fahrer'], ['weswegen', 'weswegen sie ihren Flug'], ['trotzdem', 'Obwohl es regnet']]) {
      const page = render(`/de/lookup?q=${q}`);
      expect(textOf(page), q).toContain(t);
      expect(page, q).toContain('/de/topics/connectors?tab=wo-da');
    }
    // A connector only the topic has, and one of the word lists.
    for (const [q, t] of [['hingegen', 'set=jedoch'], ['jenseits', 'set=jenseits'], ['jedoch', 'set=jedoch'], ['mit%20Blick%20auf', 'set=hinsichtlich'], ['mithin', 'tab=list']]) {
      const page = render(`/de/lookup?q=${q}`);
      expect(page, q).toContain('連接詞用法');
      expect(page.replace(/&amp;/g, '&'), q).toContain(`/de/topics/connectors?${t}`);
    }
  });

  it('Denglisch: verbs, genders, false English, office talk, quiz', () => {
    expect(render('/de/topics/denglisch')).toContain('downgeloadet');
    expect(render('/de/topics/denglisch?tab=nouns')).toContain('die Anwendung');
    expect(render('/de/topics/denglisch?tab=pseudo')).toContain('Das macht Sinn.');
    expect(textOf(render('/de/topics/denglisch?tab=office'))).toContain('on hold');
    expect(render('/de/topics/denglisch?tab=quiz')).toContain('選冠詞、選過去分詞');
  });

  it('句子本: a sentence with its pattern and the way back to its page, and writing it back', () => {
    expect(render('/de')).toContain('/de/quotes');
    expect(render('/ko')).not.toContain('/ko/quotes');
    expect(render('/ko/quotes')).toContain('還沒有句子本');
    expect(render('/de/quotes')).toContain('還沒有句子');
    expect(render('/de/quotes/review')).toContain('還沒有可以練的句子');
    // What the bookmarklet sends.
    const given = render('/de/quotes?text=Es%20bleibt%20offen.&url=https%3A%2F%2Fwww.zeit.de%2Fa&title=Titel');
    for (const t of ['Es bleibt offen.', 'https://www.zeit.de/a', 'Titel']) expect(given, t).toContain(t);

    const text = 'Der Vorschlag stößt auf breite Zustimmung.';
    const quote = { id: 'q1', lang: 'de', createdAt: 0, text, translation: '提案獲得廣泛贊同。', url: 'https://www.tagesschau.de/a.html', source: 'Streit', why: ['phrase'], marks: { phrase: [2, 3, 5] }, slots: [0, 1, 4, 5] };
    store.set('sound-atlas:quotes', JSON.stringify([quote, { ...quote, id: 'q2', text: 'Es bleibt offen.', url: 'javascript:alert(1)', translation: undefined }]));
    const list = render('/de/quotes');
    expect(list).toMatch(/<a class="tag static source-tag" href="https:\/\/www\.tagesschau\.de\/a\.html#:~:text=[^"]*" target="_blank" rel="noopener noreferrer"/);
    expect(list).not.toContain('javascript:');
    for (const t of ['↗ tagesschau.de', '… stößt auf ….', '1 句還沒有中文', '開始回譯']) expect(seen(list), t).toContain(t);
    // The words it was kept for stand out, and can still be looked up.
    expect(list).toMatch(/<mark class="hl" style="[^"]*--why-phrase[^"]*">stößt<\/mark>/);
    expect(seen(list)).toContain('搭配stößt auf … Zustimmung');
    // Two of one article are listed under its title, the latest article open and the others closed.
    const more = (id: string, text: string, url: string, createdAt: number) => ({ ...quote, id, text, url, createdAt, source: undefined });
    store.set('sound-atlas:quotes', JSON.stringify([
      more('q3', 'Es bleibt offen.', quote.url, 3), quote,
      more('q4', 'Die Mieten steigen.', 'https://www.zeit.de/mieten.html', -1), more('q5', 'Das Geld fehlt.', 'https://www.zeit.de/mieten.html', -2),
    ]));
    const grouped = render('/de/quotes');
    for (const t of ['Streit', '…/mieten.html', '↗ zeit.de', '↗ 這一句', '2 句']) expect(seen(grouped), t).toContain(t);
    expect(textOf(grouped)).toContain('Es bleibt offen.');
    expect(textOf(grouped)).not.toContain('Die Mieten steigen.');
    expect(grouped.match(/aria-expanded="(?:true|false)"/g)).toEqual(['aria-expanded="true"', 'aria-expanded="false"']);
    const one = render('/de/quotes/q1');
    for (const t of ['抽出骨架', '仿寫一句自己的', '現在練這一句']) expect(one, t).toContain(t);
    expect(render('/de/quotes/none')).toContain('找不到這一句');
    const front = render('/de/quotes/review');
    expect(front).toContain('提案獲得廣泛贊同。');
    expect(seen(front)).toContain('這句要記的是搭配');
    // The question does not say its answer.
    for (const t of ['Zustimmung', 'stößt', 'tagesschau']) expect(front, t).not.toContain(t);
    // A card made from the sentence leads back to the page, too.
    store.set('sound-atlas:cards', JSON.stringify([{ id: 'c', lang: 'de', word: 'Zustimmung', lemma: 'Zustimmung', pron: '', roman: '', meaning: '贊同', related: [], createdAt: 0, sentence: text, source: 'Streit・tagesschau.de' }]));
    const cards = render('/de/cards');
    expect(cards).toContain('source-tag');
    // It is listed under its article, and can be reviewed with it; the title does not go with the question.
    expect(seen(cards)).toContain('文章：Streit');
    expect(cards.match(/class="card-row/g)).toHaveLength(1);
    expect(render('/de/cards?article=Streit')).toContain('/de/cards/review?article=Streit');
    expect(render('/de/cards?article=Anderes').match(/class="card-row/g)).toHaveLength(1);
    const review = render('/de/cards/review?article=Streit');
    expect(/<summary.*?<\/summary>/s.exec(review)![0].replace(/<!-- -->/g, '')).toMatch(/作答：[^<>]*・只複習一篇文章</);
    expect(review).toMatch(/新 (?:<!-- -->)?1</);
    expect(render('/de/cards/review?article=Anderes')).toContain('「Anderes」今天複習完了');
    store.clear();
  });
});
