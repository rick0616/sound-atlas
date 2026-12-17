import { describe, expect, it } from 'vitest';
import { analyzeJapanese } from './pronounce';
import { RULES_JA } from './rules';

const ipa = (s: string) => analyzeJapanese(s).phonetic;
const out = (s: string) => analyzeJapanese(s).output;
const roman = (s: string) => analyzeJapanese(s).romanization;

/** [kana, IPA] per rule. */
const cases: Record<string, [string, string][]> = {
  plain: [['あさ', 'asa'], ['ねこ', 'neko'], ['さくら', 'sakɯɾa'], ['しゃしん', 'ɕaɕiɴ'], ['りょこう', 'ɾʲokoː']],
  particles: [['こんにちは', 'koɲɲitɕiwa'], ['わたしは がくせいです', 'wataɕiwa gakɯ̥seːdesɯ̥'], ['どこへ', 'dokoe'], ['ほんを よむ', 'hoɰ̃o jomɯ'], ['はは', 'haha']],
  long: [['がっこう', 'gakkoː'], ['とうきょう', 'toːkʲoː'], ['おかあさん', 'okaːsaɴ'], ['おおきい', 'oːkʲiː'], ['えいが', 'eːga'], ['ゆうき', 'jɯːkʲi'], ['ラーメン', 'ɾaːmeɴ'], ['コーヒー', 'koːçiː'], ['おもう', 'omoɯ'], ['もう', 'moː']],
  sokuon: [['きって', 'kʲi̥tte'], ['ざっし', 'zaɕɕi'], ['いっぱい', 'ippai'], ['まっちゃ', 'mattɕa'], ['みっつ', 'mʲittsɯ'], ['ベッド', 'beddo'], ['あっ', 'aʔ']],
  hatsuon: [['さんぽ', 'sampo'], ['しんぶん', 'ɕimbɯɴ'], ['おんな', 'onna'], ['かんじ', 'kaɲdʑi'], ['てんき', 'teŋkʲi'], ['ほん', 'hoɴ'], ['ほんや', 'hoɰ̃ja'], ['せんせい', 'seɰ̃seː'], ['きんえん', 'kʲiɰ̃eɴ'], ['ほん が', 'hoŋ ga']],
  devoicing: [['です', 'desɯ̥'], ['すき', 'sɯ̥kʲi'], ['ひと', 'çi̥to'], ['でした', 'deɕi̥ta'], ['きっぷ', 'kʲi̥ppɯ'], ['しゅくだい', 'ɕɯ̥kɯdai'], ['ちいさい', 'tɕiːsai'], ['くつした', 'kɯ̥tsɯɕi̥ta']],
  loanwords: [['ファン', 'ɸaɴ'], ['パーティー', 'paːtiː'], ['ウィキ', 'wikʲi'], ['シェフ', 'ɕeɸɯ']],
};

describe('Japanese pronunciation', () => {
  for (const [name, pairs] of Object.entries(cases)) {
    it(name, () => {
      for (const [kana, expected] of pairs) expect(ipa(kana), kana).toBe(expected);
    });
  }

  it('shows particles and long vowels in kana, keeping the script', () => {
    expect(out('わたしは がくせいです')).toBe('わたしわ がくせーです');
    expect(out('とうきょう')).toBe('とーきょー');
    expect(out('ほんを')).toBe('ほんお');
    expect(out('ラーメン')).toBe('ラーメン');
    expect(out('サンポ')).toBe('サンポ');
  });

  it('romanizes by pronunciation in modified Hepburn', () => {
    expect(roman('がっこう')).toBe('gakkō');
    expect(roman('こんにちは')).toBe('konnichiwa');
    expect(roman('せんせい')).toBe('sensei');
    expect(roman('おにいさん')).toBe('oniisan');
    expect(roman('きんえん')).toBe("kin'en");
    expect(roman('ほんや')).toBe("hon'ya");
    expect(roman('まっちゃ')).toBe('matcha');
    expect(roman('ざっし')).toBe('zasshi');
    expect(roman('ラーメン')).toBe('rāmen');
    expect(roman('とうきょう')).toBe('tōkyō');
    expect(roman('ちゃ')).toBe('cha');
    expect(roman('ファン')).toBe('fan');
  });

  it('records the rule behind each change', () => {
    const steps = analyzeJapanese('さんぽ').steps;
    expect(steps).toEqual([expect.objectContaining({ ruleId: 'hatsuon', before: 'んぽ', after: '[mpo]' })]);
    expect(analyzeJapanese('あさ').steps).toEqual([]);
  });

  it('does not devoice two morae in a row or a vowel that is lengthened', () => {
    expect(analyzeJapanese('すう').steps.some((s) => s.ruleId === 'devoicing')).toBe(false);
    expect(ipa('くつした')).toBe('kɯ̥tsɯɕi̥ta');
  });

  it('returns 漢字 unread with a hint', () => {
    const a = analyzeJapanese('学校');
    expect(a.unread).toBe('学 校');
    expect(a.output).toBe('学校');
    expect(a.phonetic).toBeUndefined();
    expect(a.notes[0]).toContain('がっこう');
  });

  it('every rule id used by the engine has teaching content', () => {
    const ids = new Set(RULES_JA.map((r) => r.id));
    for (const pairs of Object.values(cases)) {
      for (const [w] of pairs) for (const s of analyzeJapanese(w).steps) expect(ids.has(s.ruleId), s.ruleId).toBe(true);
    }
  });

  it('every rule example matches the engine when marked automatic', () => {
    for (const r of RULES_JA.filter((r) => r.automatic)) {
      for (const ex of r.examples.filter((e) => !e.note?.startsWith('!'))) {
        expect(ipa(ex.text), `${r.id}: ${ex.text}`).toBe(ex.pron);
        expect(analyzeJapanese(ex.text).steps.some((s) => s.ruleId === r.id) || r.id === 'long-vowels', `${r.id}: ${ex.text} does not use the rule`).toBe(true);
      }
    }
  });
});
