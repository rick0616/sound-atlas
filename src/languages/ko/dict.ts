/**
 * Small dictionary for explaining words in running text (lyrics).
 * Focus: the vocabulary K-pop lyrics lean on (pronouns, feelings, night/sky/
 * light imagery, motion verbs) plus everything in words.ts.
 *
 * Format: lemma|繁中釋義|詞性[|不規則]
 *   詞性  n 名詞、pron 代名詞、num 數詞、adv 副詞、det 冠形詞、intj 感嘆詞、v 動詞、a 形容詞
 *   不規則 b ㅂ、d ㄷ、s ㅅ、r 르、h ㅎ（規則變化不用標；ㄹ 脫落、ㅡ 脫落、하다 自動處理）
 * Add lines freely; morph.test.ts checks that every line parses.
 */
import { WORDS } from './words';

export type Pos = 'n' | 'pron' | 'num' | 'adv' | 'det' | 'intj' | 'v' | 'a';
export type Irregular = 'b' | 'd' | 's' | 'r' | 'h';

export interface DictWord {
  lemma: string;
  gloss: string;
  pos: Pos;
  irr?: Irregular;
}

export const POS_LABEL: Record<Pos, string> = {
  n: '名詞', pron: '代名詞', num: '數詞', adv: '副詞', det: '冠形詞', intj: '感嘆詞', v: '動詞', a: '形容詞',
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
사라지다|消失|v
잠기다|沉浸；被鎖上|v
잠그다|鎖上|v
괴롭히다|折磨；使痛苦|v
괴롭다|痛苦；難受|a|b
잊다|忘記|v
잊어버리다|忘掉|v
잊히다|被遺忘|v
잊혀지다|被遺忘|v
짙다|濃；深（顏色、霧）|a
감싸다|包覆；包圍|v
감추다|藏起來|v
드러내다|顯露|v
껴안다|緊緊擁抱|v
속삭이다|低語|v
외치다|呼喊|v
소리치다|大叫|v
부서지다|碎裂|v
무너지다|崩塌|v
흩어지다|散開|v
녹다|融化|v
녹이다|使融化|v
스며들다|滲入|v
번지다|蔓延；暈開|v
퍼지다|擴散|v
물들다|被染上|v
물들이다|染上|v
반짝이다|閃爍|v
비추다|照亮|v
비치다|映照；照進|v
밝히다|照亮；表明|v
꺼지다|熄滅|v
켜다|打開（燈）|v
태우다|燃燒；載|v
식다|冷卻|v
젖다|濕|v
적시다|浸濕|v
흐르다|流|v|r
흘리다|流（淚）；灑落|v
떨어지다|掉落；分開|v
떨다|發抖|v
설레다|心動；悸動|v
두근거리다|心怦怦跳|v
끌다|拉；吸引|v
당기다|拉|v
밀다|推|v
던지다|丟|v
날리다|使飛；吹散|v
날아가다|飛走|v
날아오르다|飛起|v|r
오르다|上升|v|r
내리다|下（雨、車）|v
올라가다|上去|v
내려가다|下去|v
건너다|渡過|v
넘다|越過|v
넘어서다|超越|v
향하다|朝向|v
다가서다|靠近|v
따라오다|跟來|v
쫓다|追|v
도망가다|逃跑|v
헤어지다|分手；分開|v
이별하다|離別|v
만지다|摸|v
닿다|碰到；抵達|v
스치다|擦過|v
마주치다|相遇；對上|v
바라보다|凝視|v
쳐다보다|盯著看|v
지켜보다|注視；守望|v
깨우다|叫醒|v
깨어나다|醒來|v
꿈꾸다|做夢；夢想|v
숨쉬다|呼吸|v
견디다|忍耐|v
버티다|撐住|v
참다|忍住|v
기대다|依靠|v
속이다|欺騙|v
기억나다|想起來|v
그치다|停止（雨、哭）|v
이어지다|連接；延續|v
열리다|被打開|v
닫히다|被關上|v
갇히다|被關住|v
풀다|解開|v
풀리다|被解開|v
묶다|綁|v
가두다|關住|v
놓아주다|放開|v
보내다|送；度過；放手|v
지내다|過日子|v
다치다|受傷|v
고치다|修理；改正|v
웃기다|好笑；逗笑|v
빼앗다|奪走|v
훔치다|偷|v
가지다|擁有；拿|v
갖다|擁有（가지다 的縮略）|v
얻다|得到|v
잃어버리다|弄丟|v
들려주다|說給…聽|v
알려주다|告訴|v
가르치다|教|v
부딪히다|撞上|v
비다|空|v
아득하다|遙遠；渺茫|a
희미하다|模糊|a
선명하다|鮮明|a
눈부시다|耀眼|a
찬란하다|燦爛|a
아련하다|朦朧；隱約|a
시리다|冰冷刺痛|a
아찔하다|暈眩|a
짜릿하다|刺激；酥麻|a
수줍다|害羞|a|b
부끄럽다|害羞；丟臉|a|b
서럽다|委屈；悲傷|a|b
지루하다|無聊|a
신비롭다|神秘|a|b
소중하다|珍貴|a
영원하다|永恆|a
가득하다|充滿|a
낯설다|陌生|a
익숙하다|熟悉|a
어색하다|尷尬|a
궁금하다|好奇|a
간절하다|懇切；迫切|a
쓸쓸하다|冷清；寂寞|a
고요하다|寂靜|a
날카롭다|尖銳|a|b
부드럽다|柔軟；溫柔|a|b
서툴다|生疏（서투르다 的縮略）|a
어느새|不知不覺間|adv
문득|忽然|adv
갑자기|突然|adv
조용히|安靜地|adv
가만히|靜靜地|adv
살며시|悄悄地|adv
몰래|偷偷地|adv
자꾸|老是；一直|adv
마냥|一味地；盡情|adv
그저|只是|adv
오직|只有|adv
여전히|依然|adv
드디어|終於|adv
어쩌면|或許|adv
아마|大概|adv
분명|分明；一定|adv
제발|拜託|adv
이대로|就這樣|adv
그대로|照原樣|adv
끝없이|無止盡地|adv
멀리|遠遠地|adv
가까이|靠近地|adv
마구|胡亂地；猛烈地|adv
훨씬|…得多|adv
너무나|非常|adv
텅|空蕩蕩|adv
마주|面對面|adv
온|全部的|det
새|新的|det
어느|哪個；某個|det
저기|那裡（遠）|pron
이곳|這裡|pron
그곳|那裡|pron
둘|二；兩個|n
단둘|只有兩個人|n
너머|另一邊；之外|n
사이|之間|n
틈|縫隙|n
가운데|中間|n
불꽃|火花；煙火|n
물결|波浪|n
안개|霧|n
노을|晚霞|n
새벽|凌晨|n
저녁|傍晚|n
그늘|陰影|n
발자국|腳印|n
날개|翅膀|n
눈동자|瞳孔；眼眸|n
숨결|氣息|n
설렘|心動|n
떨림|顫抖；悸動|n
두려움|恐懼|n
그리움|思念|n
외로움|孤獨|n
기쁨|喜悅|n
슬픔|悲傷|n
아픔|痛|n
웃음|笑|n
울음|哭|n
목|脖子；喉嚨|n
어깨|肩膀|n
머리|頭；頭髮|n
머리카락|頭髮|n
`;

function parse(raw: string): DictWord[] {
  return raw
    .trim()
    .split('\n')
    .map((line) => {
      const [lemma, gloss, pos, irr] = line.split('|');
      return { lemma, gloss, pos: pos as Pos, ...(irr ? { irr: irr as Irregular } : {}) };
    });
}

export const LYRIC_DICT: DictWord[] = parse(RAW);

/** Irregular stems among words.ts verbs (everything else there is regular). */
const WORD_IRREGULAR: Record<string, Irregular> = { 춥다: 'b' };
/** words.ts entries that are not nouns (the rest without -다 are). */
const WORD_POS: Record<string, Pos> = { 네: 'intj', 예: 'intj', 안녕하세요: 'intj', 몇: 'det', 하나: 'num', 삼: 'num', 여덟: 'num', 천: 'num' };
const ADJECTIVES = new Set(['깨끗하다', '넓다', '늦다', '따뜻하다', '똑똑하다', '많다', '맛있다', '밝다', '싫다', '싸다', '예쁘다', '없다', '젊다', '좋다', '짜다', '짧다', '춥다', '크다']);

/** words.ts entries folded in, so the two lists never disagree. */
function fromWords(): DictWord[] {
  // Conjugated forms (괜찮아요 → 괜찮다) are not dictionary words; greetings (안녕하세요) are.
  return WORDS.filter((w) => !w.text.includes(' ') && !w.text.endsWith('니다') && (!w.text.endsWith('요') || WORD_POS[w.text])).map((w) => {
    if (w.text.length > 1 && w.text.endsWith('다') && w.text !== '바다') {
      const irr = WORD_IRREGULAR[w.text];
      return { lemma: w.text, gloss: w.gloss, pos: ADJECTIVES.has(w.text) ? 'a' : 'v', ...(irr ? { irr } : {}) };
    }
    return { lemma: w.text, gloss: w.gloss, pos: WORD_POS[w.text] ?? 'n' };
  });
}

export const DICT: DictWord[] = (() => {
  const seen = new Set<string>();
  const out: DictWord[] = [];
  for (const e of [...LYRIC_DICT, ...fromWords()]) {
    const key = `${e.lemma}|${e.pos === 'v' || e.pos === 'a' ? 'verb' : 'other'}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
})();

/** Parts of speech of a dictionary form in the built-in list (사랑 名詞, 사랑하다 動詞). */
export function posOf(lemma: string): string[] {
  return [...new Set(DICT.filter((e) => e.lemma === lemma).map((e) => POS_LABEL[e.pos]))];
}
