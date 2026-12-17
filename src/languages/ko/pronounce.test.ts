import { describe, expect, it } from 'vitest';
import { analyzeKorean, pronounce } from './pronounce';
import { compose, decompose, hasBatchim } from './hangul';
import { RULES } from './rules';

const cases: Record<string, [string, string][]> = {
  'liaison 連音': [['한국어', '한구거'], ['음악', '으막'], ['밖에', '바께'], ['있어요', '이써요'], ['앉아', '안자'], ['닭이', '달기'], ['값이', '갑씨'], ['읊어', '을퍼'], ['젊어', '절머'], ['핥아', '할타'], ['강아지', '강아지']],
  'neutralization 收音代表音': [['꽃', '꼳'], ['부엌', '부억'], ['앞', '압'], ['옷', '옫'], ['낮', '낟'], ['히읗', '히읃']],
  'complex finals 雙收音': [['닭', '닥'], ['값', '갑'], ['여덟', '여덜'], ['삶', '삼'], ['몫', '목'], ['읽고', '일꼬'], ['밟다', '밥따'], ['넓다', '널따'], ['맑다', '막따']],
  'nasalization 鼻音化': [['국물', '궁물'], ['합니다', '함니다'], ['감사합니다', '감사함니다'], ['읽는다', '잉는다'], ['없는', '엄는'], ['밟는', '밤는'], ['있는', '인는'], ['좋네', '존네'], ['못 먹어', '몬 머거'], ['먹습니다', '먹씀니다']],
  'ㄹ nasalization': [['종로', '종노'], ['심리', '심니'], ['대통령', '대통녕'], ['백로', '뱅노'], ['협력', '혐녁'], ['독립', '동닙']],
  'liquidization 流音化': [['신라', '실라'], ['설날', '설랄'], ['칼날', '칼랄'], ['난로', '날로'], ['뚫는', '뚤른'], ['생산량', '생산냥'], ['의견란', '의견난']],
  'tensification 緊音化': [['학교', '학꾜'], ['국밥', '국빱'], ['앉다', '안따'], ['젊지', '점찌'], ['핥다', '할따'], ['삶과', '삼과'], ['좋소', '조쏘'], ['인기', '인끼'], ['발전', '발쩐'], ['할게요', '할께요'], ['할게', '할께'], ['기다릴게', '기다릴께'], ['갈까', '갈까'], ['올지', '올찌'], ['할지도', '할찌도'], ['먹을지도', '머글찌도'], ['알게', '알게'], ['놀지', '놀지'], ['멀지', '멀지'], ['할 수 있다', '할 쑤 읻따'], ['솔직히', '솔찌키'], ['일단', '일딴'], ['높임법', '노핌뻡'], ['압존법', '압쫀뻡'], ['맘속', '맘쏙'], ['꿈속에서', '꿈쏘게서'], ['눈빛', '눈삗'], ['별빛', '별삗'], ['밤길', '밤낄']],
  'aspiration 激音化': [['좋다', '조타'], ['많다', '만타'], ['싫다', '실타'], ['국화', '구콰'], ['입학', '이팍'], ['깨끗하다', '깨끄타다'], ['앉히다', '안치다'], ['밝히다', '발키다'], ['못 해', '모 태']],
  'h-deletion ㅎ脫落': [['좋아요', '조아요'], ['많아', '마나'], ['싫어', '시러'], ['놓아', '노아']],
  'palatalization 顎化': [['같이', '가치'], ['굳이', '구지'], ['해돋이', '해도지'], ['닫히다', '다치다'], ['묻혀', '무처'], ['밭이', '바치']],
  'n-insertion ㄴ添加': [['색연필', '생년필'], ['솜이불', '솜니불'], ['물약', '물략'], ['꽃잎', '꼰닙'], ['서울역', '서울력']],
  'vowels 母音': [['희망', '히망'], ['의사', '의사'], ['가져', '가저'], ['띄어쓰기', '띠어쓰기']],
  'neutralize before liaison': [['겉옷', '거돋'], ['맛없다', '마덥따'], ['값어치', '가버치']],
};

describe('pronounce', () => {
  for (const [group, pairs] of Object.entries(cases)) {
    describe(group, () => {
      for (const [word, expected] of pairs) {
        it(`${word} → [${expected}]`, () => expect(pronounce(word)).toBe(expected));
      }
    });
  }

  it('records the derivation in rule order', () => {
    const a = analyzeKorean('읽는다');
    expect(a.steps.map((s) => s.ruleId)).toEqual(['complex-final', 'neutralization', 'nasalization'].filter((id) => a.steps.some((s) => s.ruleId === id)));
    expect(a.steps.at(-1)?.after).toBe('잉는다');
  });

  it('romanises the pronounced form', () => {
    expect(analyzeKorean('신라').romanization).toBe('silla');
    expect(analyzeKorean('국물').romanization).toBe('gungmul');
    expect(analyzeKorean('같이').romanization).toBe('gachi');
  });

  it('passes non-Hangul through', () => {
    expect(pronounce('K-pop 좋아!')).toBe('K-pop 조아!');
  });

  it('every rule id used by the engine has teaching content', () => {
    const ids = new Set(RULES.map((r) => r.id));
    for (const pairs of Object.values(cases)) {
      for (const [w] of pairs) for (const s of analyzeKorean(w).steps) expect(ids.has(s.ruleId)).toBe(true);
    }
  });

  it('every rule example matches the engine when marked automatic', () => {
    for (const r of RULES.filter((r) => r.automatic)) {
      for (const ex of r.examples.filter((e) => !e.note?.startsWith('!'))) {
        expect(pronounce(ex.text), `${r.id}: ${ex.text}`).toBe(ex.pron.split('/')[0]);
      }
    }
  });
});

describe('hangul', () => {
  it('decomposes and composes', () => {
    expect(decompose('닭')).toEqual({ i: 'ㄷ', v: 'ㅏ', f: 'ㄺ' });
    expect(compose({ i: 'ㅎ', v: 'ㅏ', f: 'ㄴ' })).toBe('한');
    expect(hasBatchim('책')).toBe(true);
    expect(hasBatchim('나무')).toBe(false);
  });
});
