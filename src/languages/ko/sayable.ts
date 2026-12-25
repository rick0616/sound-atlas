/**
 * Korean text as it is said, for the voice in core/piper: numbers and units are written out, and
 * then the pronunciation engine spells the sounds (신라 → 실라). The voice left alone has no sound
 * changes for many words (색연필, 십리), and reads 3시 as 삼 시 and 2.4 as 이 사.
 */
import { pronounce } from './pronounce';

const DIGIT = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const PLACE = ['', '십', '백', '천'];
const GROUP = ['', '만', '억', '조'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];

/** 육 after another part of the number is 뉵: 십육 [심뉵]. */
function sino(n: number): string {
  if (!n) return DIGIT[0];
  const groups: string[] = [];
  for (let g = 0, rest = n; rest; g++, rest = Math.floor(rest / 10000)) {
    const four = rest % 10000;
    if (!four) continue;
    let out = '';
    for (let p = 3; p >= 0; p--) {
      const d = Math.floor(four / 10 ** p) % 10;
      if (!d) continue;
      out += (d === 1 && p ? '' : d === 6 && out ? '뉵' : DIGIT[d]) + PLACE[p];
    }
    groups.unshift((out === '일' && g === 1 ? '' : out) + GROUP[g]);
  }
  return groups.join(' ');
}

/** The numbers things are counted with, 1 to 99: 한, 열두, 스무. A y after them is said with ㄴ or ㄹ: 열여섯 [열려섣]. */
function native(n: number): string {
  if (n === 20) return '스무';
  const ten = TENS[Math.floor(n / 10)];
  const one = ONES[n % 10];
  return ten + (ten && one.startsWith('여') ? (/[열물]$/.test(ten) ? '려' : '녀') + one.slice(1) : one);
}

const letters = (s: string) => [...s].map((d) => (d === '0' ? '공' : DIGIT[Number(d)])).join('');

/** Counted with 한, 두, 세. 개월, 번 출구 and 대 of an age (20대) are not. Written together, 여섯권, the engine has [여섣꿘]. */
const COUNTED = /^ ?(?:시간|시(?![가-힣]*[장민])|개(?!월|년|국)|명|사람|살|마리|잔|병|권|장|달(?!러)|대|송이|벌|켤레|그릇|군데|가지|번(?! ?(?:출구|버스|문제|선수|타자|홈|국도|방|창구))|곳|줄|통|채|척|그루|판|모금|조각|끼|바퀴|배)/;

const UNITS: [RegExp, string][] = [
  [/(\d) ?%/g, '$1 퍼센트'], [/(\d) ?km(?![A-Za-z])/g, '$1 킬로미터'], [/(\d) ?kg(?![A-Za-z])/g, '$1 킬로그램'], [/(\d) ?cm(?![A-Za-z])/g, '$1 센티미터'],
  [/(\d) ?mm(?![A-Za-z])/g, '$1 밀리미터'], [/(\d) ?ml(?![A-Za-z])/gi, '$1 밀리리터'], [/(\d) ?m(?![A-Za-z])/g, '$1 미터'], [/(\d) ?g(?![A-Za-z])/g, '$1 그램'],
  [/(\d) ?(?:℃|°C)/g, '$1 도'], [/₩ ?([\d,.]+)/g, '$1원'], [/\$ ?([\d,.]+)/g, '$1달러'], [/€ ?([\d,.]+)/g, '$1유로'],
];

const NAMES: Record<string, string> = {
  A: '에이', B: '비', C: '씨', D: '디', E: '이', F: '에프', G: '지', H: '에이치', I: '아이', J: '제이', K: '케이', L: '엘', M: '엠',
  N: '엔', O: '오', P: '피', Q: '큐', R: '알', S: '에스', T: '티', U: '유', V: '브이', W: '더블유', X: '엑스', Y: '와이', Z: '제트',
};

/** Numbers, units and capital letters in 한글. */
export function writtenOut(text: string): string {
  let t = text.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  for (const [from, to] of UNITS) t = t.replace(from, to);
  return t
    // 010-1234-5678
    .replace(/(?<!\d)0\d+(?:-\d+)+/g, (s) => s.split('-').map(letters).join(' '))
    .replace(/(\d{1,2}):(\d{2})(?!\d)/g, (_, h: string, m: string) => `${h}시${Number(m) ? ` ${Number(m)}분` : ''}`)
    // 3~4시: 세 시에서 네 시
    .replace(/(\d+) ?[~〜∼–] ?(\d+)( ?[가-힣]{1,2})?/g, (_, a: string, b: string, unit = '') => `${a}${COUNTED.test(unit) ? unit : ''}에서 ${b}${unit}`)
    .replace(/(?<![\d.])6월/g, '유월').replace(/(?<![\d.])10월/g, '시월')
    .replace(/(\d+)(?:\.(\d+))?/g, (all: string, whole: string, part: string | undefined, at: number, line: string) => {
      const after = line.slice(at + all.length);
      const n = Number(whole);
      if (part) return `${sino(n)} 쩜 ${letters(part).replace(/공/g, '영')}`;
      if (/^0\d/.test(whole) || n >= 1e16) return letters(whole);
      const counted = n >= 1 && n < 100 && COUNTED.test(after) && !(/^ ?시(?!간)/.test(after) && n > 12) && !(/^ ?대/.test(after) && n % 10 === 0);
      return counted ? native(n) : sino(n);
    })
    .replace(/(?<![A-Za-z])[A-Z]{1,6}(?![A-Za-z])/g, (s) => [...s].map((c) => NAMES[c]).join(''));
}

export const sayable = (text: string) => pronounce(writtenOut(text));
