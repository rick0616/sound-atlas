/**
 * Small dictionary for explaining words in running text (lyrics).
 * Focus: the vocabulary K-pop lyrics lean on (pronouns, feelings, night/sky/
 * light imagery, motion verbs) plus everything in words.ts.
 *
 * Format: lemma|繁中釋義|詞性[|不規則]
 *   詞性  n 名詞、pron 代名詞、adv 副詞、det 冠形詞、intj 感嘆詞、v 動詞、a 形容詞
 *   不規則 b ㅂ、d ㄷ、s ㅅ、r 르、h ㅎ（規則變化不用標；ㄹ 脫落、ㅡ 脫落、하다 自動處理）
 * Add lines freely; morph.test.ts checks that every line parses.
 */
import { WORDS } from './words';

export type Pos = 'n' | 'pron' | 'adv' | 'det' | 'intj' | 'v' | 'a';
export type Irregular = 'b' | 'd' | 's' | 'r' | 'h';

export interface DictEntry {
  lemma: string;
  gloss: string;
  pos: Pos;
  irr?: Irregular;
}

export const POS_LABEL: Record<Pos, string> = {
  n: '名詞', pron: '代名詞', adv: '副詞', det: '冠形詞', intj: '感嘆詞', v: '動詞', a: '形容詞',
};

const RAW = `
나|我|pron
너|你|pron
저|我（謙稱）；那|pron
우리|我們|pron
그대|你（詩意、歌詞常用）|pron
당신|你；您|pron
그|他；那個|pron
그녀|她|pron
누구|誰|pron
뭐|什麼|pron
무엇|什麼|pron
이것|這個|pron
이거|這個（口語）|pron
그것|那個|pron
그거|那個（口語）|pron
저거|那個（遠）|pron
것|東西；…的事|n
거|東西；…的事（것 的口語）|n
여기|這裡|pron
거기|那裡|pron
어디|哪裡|pron
자신|自己|n
너희|你們|pron
언제|什麼時候|adv
왜|為什麼|adv
어떻게|怎麼|adv
다|全部；都|adv
모두|大家；全部|adv
모든|所有的|det
이|這（個）|det
무슨|什麼樣的|det
어떤|怎樣的；某個|det
이런|這樣的|det
그런|那樣的|det
다시|再次|adv
또|又|adv
이제|現在；從今以後|adv
지금|現在|adv
오늘|今天|n
오늘밤|今晚|n
내일|明天|n
어제|昨天|n
매일|每天|adv
항상|總是|adv
언제나|無論何時；總是|adv
늘|總是|adv
계속|一直|adv
영원히|永遠地|adv
영원|永遠|n
절대|絕對|adv
정말|真的|adv
진짜|真的|adv
너무|太；非常|adv
더|更|adv
가장|最|adv
제일|最|adv
조금|一點|adv
좀|一點；稍微|adv
많이|很多|adv
같이|一起|adv
함께|一起|adv
혼자|獨自|adv
서로|互相|adv
천천히|慢慢地|adv
빨리|快|adv
아직|還；尚未|adv
벌써|已經|adv
이미|已經|adv
곧|馬上|adv
그냥|就那樣；只是|adv
그만|到此為止；停下|adv
결국|終究|adv
마치|好像|adv
점점|漸漸|adv
살짝|輕輕地|adv
꼭|一定；緊緊地|adv
깊이|深深地|adv
가득|滿滿地|adv
안|不（否定）；裡面|adv
못|不能（否定）|adv
단|只；唯一（단 하나：唯一一個）|adv
잘|好好地；很會|adv
왜냐면|因為|adv
처음|第一次；起初|n
수|方法；可能（-(으)ㄹ 수 있다）|n
때문|因為（N／-기 때문에）|n
잠|睡眠|n
꿈속|夢裡|n
맘속|心裡|n
한번|一次；試著（한번 해 봐）|adv
마지막|最後|n
사랑|愛|n
마음|心|n
맘|心（마음 的縮略）|n
가슴|胸口；內心|n
심장|心臟|n
눈|眼睛；雪|n
눈물|眼淚|n
눈빛|眼神|n
입술|嘴唇|n
손|手|n
손끝|指尖|n
목소리|聲音（人聲）|n
소리|聲音|n
노래|歌|n
춤|舞|n
꿈|夢|n
밤|夜晚|n
낮|白天|n
아침|早上|n
하늘|天空|n
별|星星|n
달|月亮|n
해|太陽；年|n
빛|光|n
바람|風；願望|n
비|雨|n
바다|海|n
파도|浪|n
우주|宇宙|n
세상|世界；世上|n
세계|世界|n
시간|時間|n
순간|瞬間|n
기억|記憶|n
추억|回憶|n
미래|未來|n
운명|命運|n
이유|理由|n
말|話|n
이름|名字|n
길|路|n
끝|盡頭；結束|n
시작|開始|n
속|裡面；心裡|n
앞|前面|n
뒤|後面|n
위|上面|n
옆|旁邊|n
곁|身邊|n
모습|樣子；身影|n
얼굴|臉|n
향기|香氣|n
색|顏色|n
불|火；燈|n
불빛|燈光|n
그림자|影子|n
세레나데|小夜曲（serenade）|n
리듬|節奏|n
무대|舞台|n
하루|一天|n
날|日子；天|n
사람|人|n
자유|自由|n
진실|真相|n
거짓말|謊言|n
비밀|秘密|n
약속|約定|n
느낌|感覺|n
기분|心情|n
숨|呼吸；氣息|n
몸|身體|n
온몸|全身|n
무게|重量|n
소원|願望|n
용기|勇氣|n
걸음|腳步|n
발걸음|腳步|n
템포|節拍速度（tempo）|n
멜로디|旋律|n
은하수|銀河|n
아래|下面|n
품|懷抱|n
꽃|花|n
꽃잎|花瓣|n
하다|做|v
사랑하다|愛|v
원하다|想要|v
좋아하다|喜歡|v
말하다|說|v
생각하다|想|v
기억하다|記得|v
시작하다|開始|v
노래하다|唱歌|v
약속하다|約定|v
느끼다|感覺|v
알다|知道|v
모르다|不知道|v|r
보다|看|v
가다|去|v
오다|來|v
주다|給|v
받다|收到|v
만나다|見面|v
기다리다|等待|v
떠나다|離開|v
돌아오다|回來|v
돌아가다|回去|v
달리다|奔跑|v
뛰다|跑；跳|v
걷다|走路|v|d
듣다|聽|v|d
부르다|叫；唱|v|r
춤추다|跳舞|v
추다|跳（舞）|v
웃다|笑|v
울다|哭|v
잡다|抓住|v
놓다|放；放開|v
놓치다|錯過；沒抓住|v
잃다|失去|v
찾다|找|v
믿다|相信|v
숨다|躲藏|v
숨기다|隱藏|v
멈추다|停下|v
빛나다|發光；閃耀|v
떨리다|顫抖；心跳加速|v
흔들리다|搖晃；動搖|v
흔들다|搖動|v
끌리다|被吸引|v
빠지다|陷入；掉進|v
들다|進入；舉起|v
열다|打開|v
닫다|關上|v
살다|活；住|v
죽다|死|v
날다|飛|v
타다|搭乘；燃燒|v
불타다|燃燒|v
깨다|醒；打破|v
자다|睡覺|v
꾸다|做（夢）|v
피다|（花）開|v
지다|輸；（花、太陽）落下|v
되다|成為|v
만들다|製作|v
바꾸다|改變|v
변하다|改變|v
남다|留下|v
남기다|留下（他動）|v
지키다|守護|v
안다|擁抱|v
안기다|被擁抱|v
다가오다|靠近|v
다가가다|走近|v
느껴지다|感覺得到|v
보이다|看得見；被看到|v
들리다|聽得見|v
있다|有；在|v
없다|沒有；不在|a
싶다|想（-고 싶다）|a
않다|不（-지 않다）|v
버리다|丟掉；（-아 버리다）…掉|v
마시다|喝|v
먹다|吃|v
쓰다|寫；用|v
읽다|讀|v
배우다|學|v
감다|閉（眼）|v
뜨다|睜開；浮起|v
이끌다|引領|v
따르다|跟隨|v
끝나다|結束|v
끝내다|結束（他動）|v
지나다|經過|v
지나가다|過去；經過|v
돌다|轉|v
돌리다|轉動|v
그리다|畫；思念|v
그리워하다|思念|v
헤매다|徘徊；迷失|v
벗어나다|逃離；擺脫|v
터지다|爆開；破裂|v
깨뜨리다|打破|v
시들다|枯萎|v
데려가다|帶走|v
피어나다|綻放|v
담다|裝；盛|v
넘치다|滿溢|v
채우다|填滿|v
어리다|年幼；稚嫩|a
서투르다|生疏；笨拙|a|r
별빛|星光|n
달다|甜|a
짓다|蓋；做出（表情）|v|s
낫다|比較好；痊癒|a|s
좋다|好|a
싫다|討厭|a
예쁘다|漂亮|a
아름답다|美麗|a|b
귀엽다|可愛|a|b
무겁다|沉重|a|b
가볍다|輕|a|b
어렵다|難|a|b
쉽다|容易|a|b
뜨겁다|熱；燙|a|b
차갑다|冰冷|a|b
외롭다|孤單|a|b
그립다|想念|a|b
두렵다|害怕|a|b
새롭다|新|a|b
어둡다|暗|a|b
가깝다|近|a|b
춥다|冷|a|b
덥다|熱|a|b
달콤하다|甜蜜|a
행복하다|幸福|a
특별하다|特別|a
완벽하다|完美|a
위험하다|危險|a
조용하다|安靜|a
따뜻하다|溫暖|a
이상하다|奇怪|a
슬프다|悲傷|a
아프다|痛|a
기쁘다|開心|a
바쁘다|忙|a
크다|大|a
작다|小|a
많다|多|a
적다|少|a
길다|長|a
짧다|短|a
높다|高|a
낮다|低|a
깊다|深|a
멀다|遠|a
빠르다|快|a|r
다르다|不同|a|r
같다|一樣；像|a
밝다|明亮|a
괜찮다|沒關係；還不錯|a
미치다|瘋；達到|v
그렇다|那樣|a|h
이렇다|這樣|a|h
어떻다|怎麼樣|a|h
빨갛다|紅|a|h
하얗다|白|a|h
까맣다|黑|a|h
파랗다|藍|a|h
`;

function parse(raw: string): DictEntry[] {
  return raw
    .trim()
    .split('\n')
    .map((line) => {
      const [lemma, gloss, pos, irr] = line.split('|');
      return { lemma, gloss, pos: pos as Pos, ...(irr ? { irr: irr as Irregular } : {}) };
    });
}

export const LYRIC_DICT: DictEntry[] = parse(RAW);

/** Irregular stems among words.ts verbs (everything else there is regular). */
const WORD_IRREGULAR: Record<string, Irregular> = { 춥다: 'b' };
const ADJECTIVES = new Set(['깨끗하다', '넓다', '늦다', '따뜻하다', '똑똑하다', '많다', '맛있다', '밝다', '싫다', '싸다', '예쁘다', '없다', '젊다', '좋다', '짜다', '짧다', '춥다', '크다']);

/** words.ts entries folded in, so the two lists never disagree. */
function fromWords(): DictEntry[] {
  return WORDS.filter((w) => !w.text.includes(' ') && !w.text.endsWith('니다')).map((w) => {
    if (w.text.length > 1 && w.text.endsWith('다') && w.text !== '바다') {
      const irr = WORD_IRREGULAR[w.text];
      return { lemma: w.text, gloss: w.gloss, pos: ADJECTIVES.has(w.text) ? 'a' : 'v', ...(irr ? { irr } : {}) };
    }
    return { lemma: w.text, gloss: w.gloss, pos: 'n' as Pos };
  });
}

export const DICT: DictEntry[] = (() => {
  const seen = new Set<string>();
  const out: DictEntry[] = [];
  for (const e of [...LYRIC_DICT, ...fromWords()]) {
    const key = `${e.lemma}|${e.pos === 'v' || e.pos === 'a' ? 'verb' : 'other'}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
})();
