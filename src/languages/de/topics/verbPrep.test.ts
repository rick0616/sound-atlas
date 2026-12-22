import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Topics from '../../../pages/Topics';
import { WORD_SOURCES } from '../allWords';
import { german } from '../index';
import { expectUniqueIds, expectVerbIn, expectWord, isCleanSentence } from '../testKit';
import VerbPrepTopic from './VerbPrepTopic';
import {
  CASE_QUIZ_ITEMS,
  PREP_SENSES,
  VERB_PREPS,
  WO_WER_QUIZ_ITEMS,
  contrastGroups,
  prepCompound,
} from './verbPrep';

const CJK = /[\u3400-\u9fff]/;

const MANDATORY_IDS = [
  'freuen-auf',
  'freuen-ueber',
  'interessieren-fuer',
  'interessiert-an',
  'angst-vor',
  'teilnehmen-an',
  'abhaengen-von',
  'kuemmern-um',
  'warten-auf',
  'denken-an',
  'erinnern-an',
  'antworten-auf',
  'bestehen-aus',
  'bestehen-auf',
  'gewoehnen-an',
  'verlassen-auf',
  'beschweren-ueber',
  'verzichten-auf',
  'bewerben-um',
  'bewerben-bei',
  'leiden-an',
  'leiden-unter',
  'halten-von',
  'halten-fuer',
  'nachdenken-ueber',
  'sprechen-ueber',
  'sprechen-mit',
  'ankommen-auf',
];

const REQUIRED_CONTRAST_GROUPS = [
  ['freuen-auf', 'freuen-ueber'],
  ['bestehen-aus', 'bestehen-auf'],
  ['bewerben-um', 'bewerben-bei'],
  ['leiden-an', 'leiden-unter'],
  ['halten-von', 'halten-fuer'],
  ['denken-an', 'nachdenken-ueber'],
  ['sprechen-mit', 'sprechen-ueber', 'sprechen-von'],
  ['kuemmern-um', 'sorgen-um'],
  ['angst-vor', 'angst-um'],
  ['entschuldigen-bei', 'entschuldigen-fuer'],
  ['teilnehmen-an', 'beteiligen-an'],
  ['interessieren-fuer', 'interessiert-an'],
];

const ALWAYS_DAT = new Set(['mit', 'von', 'zu', 'aus', 'bei', 'nach', 'seit']);
const ALWAYS_AKK = new Set(['für', 'um', 'gegen', 'durch', 'ohne']);

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWholeWord = (sentence: string, word: string) =>
  new RegExp(`(?<![A-Za-zÄÖÜäöüß])${escapeRegExp(word)}(?![A-Za-zÄÖÜäöüß])`, 'i').test(sentence);

describe('German verb + preposition topic (AG-DE-8)', () => {
  it('has unique IDs and valid DeWord records meeting quantity minimums', () => {
    expectUniqueIds(PREP_SENSES, 'PrepSense');
    expectUniqueIds(VERB_PREPS, 'VerbPrep');

    for (const item of VERB_PREPS) {
      expectWord(item.word, `verbPrep/${item.id}`);
      expect(item.gloss.trim().length > 0 && CJK.test(item.gloss), `${item.id}: gloss must be Chinese`).toBe(true);
      for (const r of item.related ?? []) expectWord(r, `verbPrep/${item.id} related`);
    }

    const verbs = VERB_PREPS.filter((v) => v.word.pos === 'V');
    const nonVerbs = VERB_PREPS.filter((v) => v.word.pos === 'N' || v.word.pos === 'A');
    const twoObj = VERB_PREPS.filter((v) => Boolean(v.object));

    expect(VERB_PREPS.length).toBeGreaterThanOrEqual(120);
    expect(verbs.length).toBeGreaterThanOrEqual(90);
    expect(nonVerbs.length).toBeGreaterThanOrEqual(15);
    expect(twoObj.length).toBeGreaterThanOrEqual(10);
  });

  it('includes every mandatory ID and be- note on antworten-auf', () => {
    const byId = new Map(VERB_PREPS.map((v) => [v.id, v]));
    for (const id of MANDATORY_IDS) {
      expect(byId.has(id), `missing mandatory id: ${id}`).toBe(true);
    }
    const antworten = byId.get('antworten-auf')!;
    expect(antworten.note, 'antworten-auf must explain be- transitivity').toMatch(/be-/);
    expect(antworten.note, 'antworten-auf must mention beantworten').toContain('beantworten');
  });

  it('keeps word.gov, fixed-case prepositions, and PrepSense links consistent', () => {
    const byId = new Map(VERB_PREPS.map((v) => [v.id, v]));
    const senseById = new Map(PREP_SENSES.map((s) => [s.id, s]));

    for (const item of VERB_PREPS) {
      const expectedGov = `${item.prep} +${item.case === 'akk' ? 'Akk' : 'Dat'}`;
      expect(item.word.gov, `${item.id}: word.gov mismatch`).toBe(expectedGov);

      if (ALWAYS_DAT.has(item.prep)) expect(item.case, `${item.id}: ${item.prep} must take dat`).toBe('dat');
      if (ALWAYS_AKK.has(item.prep)) expect(item.case, `${item.id}: ${item.prep} must take akk`).toBe('akk');

      if (item.sense) {
        const s = senseById.get(item.sense);
        expect(s, `${item.id}: unknown sense ${item.sense}`).toBeDefined();
        expect(s!.prep, `${item.id}: sense prep mismatch`).toBe(item.prep);
        expect(s!.case, `${item.id}: sense case mismatch`).toBe(item.case);
      }
    }

    for (const s of PREP_SENSES) {
      const members = VERB_PREPS.filter((v) => v.sense === s.id);
      expect(members.length, `sense ${s.id} must have >= 4 entries`).toBeGreaterThanOrEqual(4);

      const keys = members.map((m) => m.word.morph + m.word.pos);
      expect(new Set(keys).size, `sense ${s.id} has duplicate DeGroups key (morph+pos)`).toBe(keys.length);

      for (const exId of s.exceptIds ?? []) {
        expect(byId.has(exId), `sense ${s.id}: unknown exceptId ${exId}`).toBe(true);
      }
      const exKeys = (s.exceptIds ?? []).map((id) => {
        const w = byId.get(id)!.word;
        return w.morph + w.pos;
      });
      expect(new Set(exKeys).size, `sense ${s.id} has duplicate except key (morph+pos)`).toBe(exKeys.length);
    }

    const verbs = VERB_PREPS.filter((v) => v.word.pos === 'V');
    const verbsWithSense = verbs.filter((v) => Boolean(v.sense));
    expect(verbsWithSense.length * 4, `only ${verbsWithSense.length}/${verbs.length} verbs have sense`).toBeGreaterThanOrEqual(
      verbs.length * 3,
    );
  });

  it('has symmetric contrast references with >= 12 groups including all required sets', () => {
    const byId = new Map(VERB_PREPS.map((v) => [v.id, v]));

    for (const item of VERB_PREPS) {
      for (const otherId of item.contrast ?? []) {
        expect(otherId, `${item.id}: cannot contrast with itself`).not.toBe(item.id);
        const other = byId.get(otherId);
        expect(other, `${item.id}: unknown contrast target ${otherId}`).toBeDefined();
        expect(other!.contrast ?? [], `${otherId} must link back to ${item.id}`).toContain(item.id);
      }
    }

    const groups = contrastGroups();
    expect(groups.length).toBeGreaterThanOrEqual(12);

    for (const req of REQUIRED_CONTRAST_GROUPS) {
      const found = groups.some((g) => {
        const ids = new Set(g.map((x) => x.id));
        return req.every((id) => ids.has(id));
      });
      expect(found, `missing required contrast group: ${req.join(' / ')}`).toBe(true);
    }
  });

  it('validates example sentences, prepositions/compounds, and person questions', () => {
    let compoundCount = 0;
    let personQuestionCount = 0;

    for (const item of VERB_PREPS) {
      const minEx = item.word.pos === 'V' ? 2 : 1;
      expect(item.examples.length, `${item.id}: needs >= ${minEx} examples`).toBeGreaterThanOrEqual(minEx);

      const da = prepCompound(item.prep, 'da');
      const wo = prepCompound(item.prep, 'wo');

      for (const [idx, ex] of item.examples.entries()) {
        const at = `${item.id}[${idx}]`;
        expect(ex.gloss.trim().length > 0 && CJK.test(ex.gloss), `${at}: gloss must be Chinese`).toBe(true);

        if (item.word.pos === 'V') {
          expectVerbIn(ex.sentence, item.word, ex.pieces, at);
        } else {
          expect(isCleanSentence(ex.sentence), `${at}: unclean sentence`).toBe(true);
          expect(ex.pieces.length, `${at}: noun/adj piece must be 1 segment`).toBe(1);
          expect(hasWholeWord(ex.sentence, ex.pieces[0]), `${at}: piece "${ex.pieces[0]}" not found in "${ex.sentence}"`).toBe(true);
          expect(ex.pieces[0].startsWith(item.word.text), `${at}: "${ex.pieces[0]}" must start with "${item.word.text}"`).toBe(true);
        }

        const hasPrep = hasWholeWord(ex.sentence, item.prep);
        const hasDa = hasWholeWord(ex.sentence, da);
        const hasWo = hasWholeWord(ex.sentence, wo);
        expect(hasPrep || hasDa || hasWo, `${at}: "${ex.sentence}" missing ${item.prep} / ${da} / ${wo}`).toBe(true);

        if (hasDa || hasWo) compoundCount += 1;
        if (ex.sentence.includes('?') && /\b(wen|wem)\b/i.test(ex.sentence)) personQuestionCount += 1;
      }
    }

    expect(compoundCount, `compound sentences: ${compoundCount}`).toBeGreaterThanOrEqual(20);
    expect(personQuestionCount, `person questions: ${personQuestionCount}`).toBeGreaterThanOrEqual(8);
  });

  it('computes da- and wo- compounds accurately', () => {
    expect(prepCompound('auf', 'da')).toBe('darauf');
    expect(prepCompound('auf', 'wo')).toBe('worauf');
    expect(prepCompound('an', 'da')).toBe('daran');
    expect(prepCompound('an', 'wo')).toBe('woran');
    expect(prepCompound('über', 'da')).toBe('darüber');
    expect(prepCompound('mit', 'da')).toBe('damit');
    expect(prepCompound('mit', 'wo')).toBe('womit');
    expect(prepCompound('für', 'da')).toBe('dafür');
    expect(prepCompound('für', 'wo')).toBe('wofür');
    expect(prepCompound('um', 'da')).toBe('darum');
    expect(prepCompound('aus', 'da')).toBe('daraus');
    expect(prepCompound('von', 'da')).toBe('davon');
    expect(prepCompound('nach', 'da')).toBe('danach');
    expect(prepCompound('vor', 'da')).toBe('davor');
    expect(prepCompound('in', 'da')).toBe('darin');
    expect(prepCompound('zu', 'da')).toBe('dazu');
  });

  it('validates case quiz and wo-/wer quiz datasets', () => {
    const byId = new Map(VERB_PREPS.map((v) => [v.id, v]));

    expect(CASE_QUIZ_ITEMS.length).toBeGreaterThanOrEqual(20);
    for (const q of CASE_QUIZ_ITEMS) {
      const vp = byId.get(q.verbPrepId);
      expect(vp, `case quiz unknown id: ${q.verbPrepId}`).toBeDefined();
      expect(q.prompt.split('＿').length, `case quiz prompt must have one blank: ${q.prompt}`).toBe(2);
      expect(q.gloss.trim().length > 0 && CJK.test(q.gloss)).toBe(true);
    }

    expect(WO_WER_QUIZ_ITEMS.length).toBeGreaterThanOrEqual(16);
    for (const q of WO_WER_QUIZ_ITEMS) {
      const vp = byId.get(q.verbPrepId);
      expect(vp, `wo/wer quiz unknown id: ${q.verbPrepId}`).toBeDefined();
      expect(isCleanSentence(q.answerSentence)).toBe(true);
      expect(q.answerGloss.trim().length > 0 && CJK.test(q.answerGloss)).toBe(true);
      expect(q.options.length).toBe(3);
      expect(q.options).toContain(q.correctQuestion);
      const expectedPrefix = q.isPerson
        ? `${vp!.prep} ${vp!.case === 'akk' ? 'wen' : 'wem'}`
        : prepCompound(vp!.prep, 'wo');
      expect(
        q.correctQuestion.toLowerCase().startsWith(expectedPrefix.toLowerCase()),
        `wo/wer question "${q.correctQuestion}" should start with "${expectedPrefix}"`,
      ).toBe(true);
    }
  });

  it('registers verb-prep in german module and word sources and renders /de/topics/verb-prep', () => {
    const article = german.articles.find((a) => a.id === 'verb-prep');
    expect(article).toBeDefined();
    expect(article?.title).toBe('動詞＋介系詞：sich freuen auf 還是 über');
    expect(article?.native).toBe('Verben mit Präpositionen');

    const src = WORD_SOURCES.find((s) => s.source === 'topics/verbPrep');
    expect(src).toBeDefined();
    expect(src!.words.length).toBe(VERB_PREPS.flatMap((v) => [v.word, ...(v.related ?? [])]).length);

    const html = renderToString(
      h(
        MemoryRouter,
        { initialEntries: ['/de/topics/verb-prep'] },
        h(
          WordPanelProvider,
          null,
          h(Routes, null, h(Route, { path: ':lang/topics/:id', element: h(Topics) })),
        ),
      ),
    );
    const normalized = html.replace(/<!-- -->/g, '');
    for (const token of [
      '動詞＋介系詞：sich freuen auf 還是 über',
      'Verben mit Präpositionen',
      '依介系詞',
      '對照',
      'da-／wo-',
      '練習',
      'freuen',
      'warten',
      'Angst',
      'darauf',
      'worauf',
      '/de/vocab/inseparable',
    ]) {
      expect(normalized, `rendered HTML missing token: ${token}`).toContain(token);
    }
  });

  it('omits /de/vocab/inseparable link when inseparable vocab section is absent', () => {
    const mockLang = { ...german, vocab: [] };
    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(VerbPrepTopic, { lang: mockLang })),
      ),
    );
    expect(html).not.toContain('/de/vocab/inseparable');
  });
});
