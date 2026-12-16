import { describe, expect, it } from 'vitest';
import { northToSouth } from './dueum';

describe('두음 법칙 (North → South)', () => {
  const cases: [string, string][] = [
    ['로동', '노동'], ['력사', '역사'], ['녀자', '여자'], ['리용', '이용'], ['래일', '내일'],
    ['량심', '양심'], ['락원', '낙원'], ['뇨소', '요소'], ['렬차', '열차'], ['례절', '예절'],
    ['리승만', '이승만'], ['로동 신문', '노동 신문'], ['비률', '비율'], ['선률', '선율'],
    ['규률', '규율'], ['나렬', '나열'], ['법률', '법률'], ['확률', '확률'], ['라디오', '라디오'],
    ['뉴스', '뉴스'], ['녀석', '녀석'], ['2026년', '2026년'], ['몇 년', '몇 년'], ['련락', '연락'],
    ['로인', '노인'], ['루각', '누각'], ['뢰성', '뇌성'],
  ];
  for (const [north, south] of cases) {
    it(`${north} → ${south}`, () => expect(northToSouth(north).output).toBe(south));
  }

  it('records each step', () => {
    const r = northToSouth('력사');
    expect(r.steps).toEqual([{ from: '력', to: '역', note: '詞首 ㄹ + ㅣ／半母音 y → ㅇ' }]);
  });
});
