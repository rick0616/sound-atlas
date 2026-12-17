import { useEffect, useRef, useState, type ReactNode } from 'react';
import { hasMcAudio } from '../core/mcAudio';
import { baxterToIpa } from '../core/phonetics';
import {
  speakCantonese,
  speakMiddleChinese,
  speakTaiwanese,
} from '../core/phoneticSynth';

export interface AudioWordProps {
  children: ReactNode;
  onPlay: () => unknown;
  title?: string;
  className?: string;
}

/**
 * Clickable inline reading button that triggers native TTS, pre-rendered neural/MOE audio,
 * or lazy-loaded eSpeak-NG synthesis with a subtle busy state on first WASM load.
 */
export function AudioWord({ children, onPlay, title = '點一下聽發音', className }: AudioWordProps) {
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const handleClick = () => {
    const res = onPlay();
    if (res && typeof (res as Promise<unknown>).then === 'function') {
      setBusy(true);
      Promise.resolve(res).finally(() => {
        if (mounted.current) setBusy(false);
      });
    }
  };

  return (
    <button
      type="button"
      className={`iw audio-word${busy ? ' busy' : ''}${className ? ` ${className}` : ''}`}
      title={title}
      onClick={handleClick}
    >
      {children}
      {busy ? <small className="audio-wait" aria-hidden="true"> …</small> : null}
    </button>
  );
}

/** Clickable Baxter Middle Chinese token with IPA tooltip and neural audio / eSpeak-NG fallback. */
export function McWord({
  mc,
  label,
  className,
}: {
  mc: string;
  label?: ReactNode;
  className?: string;
}) {
  const ipa = baxterToIpa(mc);
  const srcNote = hasMcAudio(mc) ? 'AI 人聲擬音・漢火擬音' : '瀏覽器語音模擬';
  return (
    <AudioWord
      onPlay={() => speakMiddleChinese(mc)}
      title={`中古漢語擬音 [${ipa}]（${srcNote}）`}
      className={className}
    >
      {label ?? mc}
    </AudioWord>
  );
}

type GuideTab = 'mc' | 'nan' | 'yue';

interface GuideEx {
  ch: string;
  reading: string;
  moe?: string;
}

function ExampleChips({
  kind,
  items,
}: {
  kind: GuideTab;
  items: GuideEx[];
}) {
  return (
    <span className="guide-ex">
      {items.map((ex) => {
        const label = (
          <>
            {ex.ch} <span className="mono">{ex.reading}</span>
          </>
        );
        if (kind === 'mc') {
          return <McWord key={`${ex.ch}-${ex.reading}`} mc={ex.reading} label={label} className="guide-pill" />;
        }
        if (kind === 'nan') {
          return (
            <AudioWord
              key={`${ex.ch}-${ex.reading}`}
              onPlay={() => speakTaiwanese(ex.ch, ex.reading, ex.moe)}
              title={`台語「${ex.ch}」${ex.reading}${ex.moe ? '（教育部真人音檔）' : '（語音模擬）'}`}
              className="guide-pill"
            >
              {label}
            </AudioWord>
          );
        }
        return (
          <AudioWord
            key={`${ex.ch}-${ex.reading}`}
            onPlay={() => speakCantonese(ex.ch, ex.reading)}
            title={`粵語「${ex.ch}」${ex.reading}`}
            className="guide-pill"
          >
            {label}
          </AudioWord>
        );
      })}
    </span>
  );
}

const MC_INITIAL_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  {
    sym: 'p / t / k / ts',
    desc: '不送氣清音（注音 ㄅ / ㄉ / ㄍ / ㄗ，不是英文吐氣音）',
    ex: [{ ch: '法', reading: 'pjop' }, { ch: '東', reading: 'tuwng' }, { ch: '金', reading: 'kim' }],
  },
  {
    sym: 'ph / th / kh / tsh',
    desc: '送氣清音（有 h 才送氣：ㄆ / ㄊ / ㄎ / ㄘ）',
    ex: [{ ch: '天', reading: 'then' }, { ch: '七', reading: 'tshit' }],
  },
  {
    sym: 'b / d / g / dz / z',
    desc: '全濁聲母（聲帶要震動，近台語「馬 b / 我 g」或英語 b/d/g/z）',
    ex: [{ ch: '佛', reading: 'bjut' }, { ch: '大', reading: 'dajH' }, { ch: '自', reading: 'dzijH' }],
  },
  {
    sym: "'",
    desc: '影母（喉塞音）：母音前喉嚨先頓一下再唸',
    ex: [{ ch: '一', reading: "'jit" }, { ch: '惡', reading: "'ak" }],
  },
  {
    sym: 'ng',
    desc: '疑母：把「昂」或 sing 尾音放到字首（同台語 ngóo、粵語 ngo5）',
    ex: [{ ch: '我', reading: 'ngaX' }, { ch: '月', reading: 'ngjwot' }],
  },
  {
    sym: 'ny',
    desc: '日母：n 與 y 同時貼上顎（近早期「日/人」、日語吳音 に）',
    ex: [{ ch: '人', reading: 'nyin' }, { ch: '日', reading: 'nyit' }],
  },
  {
    sym: 'x / h',
    desc: 'x 曉母＝重喉音「ㄏ」；h 匣母＝帶震動的濁「ㄏ」（不是英文 silent h）',
    ex: [{ ch: '漢', reading: 'xanH' }, { ch: '學', reading: 'haewk' }, { ch: '行', reading: 'haeng' }],
  },
  {
    sym: 'sr / tsr / tr / nr',
    desc: 'r 代表捲舌：sr 近「ㄕ」，nr 近捲舌「ㄋ」（不唸英文 r）',
    ex: [{ ch: '生', reading: 'sraeng' }, { ch: '女', reading: 'nrjoX' }],
  },
  {
    sym: 'tsy / dzy / sy',
    desc: 'y 表示顎化：接近「ㄐ / 濁 ㄐ / ㄒ」（或英語 ch / j / sh）',
    ex: [{ ch: '正', reading: 'tsyengH' }, { ch: '十', reading: 'dzyip' }],
  },
];

const MC_RIME_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  {
    sym: '字中 j / 字尾 -j',
    desc: '不是英文 j！字中是介音「ㄧ」，字尾是韻尾「-i」',
    ex: [{ ch: '京', reading: 'kjaeng' }, { ch: '來', reading: 'loj' }],
  },
  {
    sym: 'w / -w',
    desc: '字中是介音「ㄨ」，字尾或 ng 前偏「ㄨ / ㄡ」',
    ex: [{ ch: '國', reading: 'kwok' }, { ch: '頭', reading: 'duw' }, { ch: '牛', reading: 'ngjuw' }],
  },
  {
    sym: 'ae / ea',
    desc: 'ae 近英語 cat 的 [æ]；ea 近「ㄝ」[ɛ]',
    ex: [{ ch: '家', reading: 'kae' }, { ch: '八', reading: 'peat' }],
  },
  {
    sym: '-p / -t / -k',
    desc: '入聲收尾（只做口型不吐氣）：閉唇 / 頂齒齦 / 卡舌根',
    ex: [{ ch: '十', reading: 'dzyip' }, { ch: '八', reading: 'peat' }, { ch: '學', reading: 'haewk' }],
  },
  {
    sym: '-m / -n / -ng',
    desc: '三套鼻音韻尾分明（閉唇 -m、舌尖 -n、舌根 -ng）',
    ex: [{ ch: '三', reading: 'sam' }, { ch: '人', reading: 'nyin' }, { ch: '江', reading: 'kaewng' }],
  },
  {
    sym: '無標 / X / H',
    desc: '無標＝平聲或入聲；X＝上聲；H＝去聲（大寫 X、H 不唸出聲）',
    ex: [{ ch: '三', reading: 'sam' }, { ch: '李', reading: 'liX' }, { ch: '大', reading: 'dajH' }],
  },
];

const NAN_SOUND_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  {
    sym: 'p / t / k / ts',
    desc: '不送氣「ㄅ / ㄉ / ㄍ / ㄗ」（接 i 時 ts 偏「ㄐ」）',
    ex: [{ ch: '八', reading: 'pat', moe: '48(1)' }, { ch: '大', reading: 'tāi', moe: '187(1)' }, { ch: '家', reading: 'ka', moe: '5879(1)' }],
  },
  {
    sym: 'ph / th / kh / tsh',
    desc: '送氣「ㄆ / ㄊ / ㄎ / ㄘ」（接 i 時 tsh 偏「ㄑ」）',
    ex: [{ ch: '天', reading: 'thian', moe: '783(1)' }, { ch: '七', reading: 'tshit', moe: '40(1)' }],
  },
  {
    sym: 'b / g / j / ng',
    desc: '濁音（文 b、月 g、日 j）；ng 可放字首或單獨成音節，如「五」',
    ex: [{ ch: '文', reading: 'bûn', moe: '796(1)' }, { ch: '月', reading: 'gua̍t', moe: '802(1)' }, { ch: '日', reading: 'ji̍t', moe: '801(1)' }, { ch: '五', reading: 'ngóo', moe: '566(1)' }],
  },
  {
    sym: 'oo vs o',
    desc: 'oo 嘴唇撮圓唸「ㄛ」；單寫 o 較扁，偏「ㄜ / ㄛ」之間',
    ex: [{ ch: '我', reading: 'ngóo', moe: '3140(1)' }, { ch: '好', reading: 'hó' }],
  },
  {
    sym: '-nn / -h',
    desc: '-nn 是鼻化母音（不唸出 n）；-h 是喉嚨突然煞車（不吐氣）',
    ex: [{ ch: '衫', reading: 'sann' }, { ch: '白', reading: 'pe̍h' }],
  },
  {
    sym: '-p / -t / -k',
    desc: '入聲收尾（閉唇 / 頂齒齦 / 卡舌根，短促不吐氣）',
    ex: [{ ch: '十', reading: 'si̍p', moe: '55(1)' }, { ch: '一', reading: 'it', moe: '2(1)' }, { ch: '學', reading: 'ha̍k', moe: '11608(1)' }],
  },
];

const NAN_TONE_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  { sym: '第 1 聲（無調號）', desc: '高平調，像華語一聲', ex: [{ ch: '三', reading: 'sam', moe: '162(1)' }, { ch: '東', reading: 'tong', moe: '4188(1)' }] },
  { sym: '第 2 聲（´ 尖音）', desc: '高降調，乾脆往下掉', ex: [{ ch: '我', reading: 'ngóo', moe: '3140(1)' }, { ch: '李', reading: 'lí', moe: '3217(1)' }] },
  { sym: '第 3 聲（` 抑音）', desc: '低降調，低沉往下', ex: [{ ch: '漢', reading: 'hàn', moe: '10609(1)' }] },
  { sym: '第 4 聲（無號＋入聲尾）', desc: '中短促音，-p/-t/-k/-h 煞住', ex: [{ ch: '法', reading: 'huat', moe: '4263(1)' }, { ch: '國', reading: 'kok', moe: '7071(1)' }] },
  { sym: '第 5 聲（^ 帽子）', desc: '低升調，接近華語二聲', ex: [{ ch: '南', reading: 'lâm', moe: '4701(1)' }, { ch: '來', reading: 'lâi', moe: '3529(1)' }] },
  { sym: '第 7 聲（¯ 橫線）', desc: '中平調，比第 1 聲低一點', ex: [{ ch: '大', reading: 'tāi', moe: '187(1)' }, { ch: '萬', reading: 'bān', moe: '9861(1)' }] },
  { sym: '第 8 聲（̍ 一豎＋入聲尾）', desc: '高而短促的入聲', ex: [{ ch: '學', reading: 'ha̍k', moe: '11608(1)' }, { ch: '日', reading: 'ji̍t', moe: '801(1)' }] },
];

const YUE_SOUND_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  {
    sym: 'b / d / g vs p / t / k',
    desc: 'b d g＝不送氣「ㄅ/ㄉ/ㄍ」；p t k＝送氣「ㄆ/ㄊ/ㄎ」',
    ex: [{ ch: '八', reading: 'baat3' }, { ch: '大', reading: 'daai6' }],
  },
  {
    sym: 'c / z',
    desc: 'c 不是 k，是送氣「ㄘ/ㄑ」；z 是不送氣「ㄗ/ㄐ」',
    ex: [{ ch: '七', reading: 'cat1' }, { ch: '知', reading: 'zi1' }],
  },
  {
    sym: 'j',
    desc: '不是英文 j！是滑音 y /「ㄧ」',
    ex: [{ ch: '一', reading: 'jat1' }, { ch: '人', reading: 'jan4' }],
  },
  {
    sym: 'gw / kw / ng',
    desc: 'gw/kw 圓唇「ㄍㄨ/ㄎㄨ」；ng 可放字首或單獨成音節',
    ex: [{ ch: '國', reading: 'gwok3' }, { ch: '我', reading: 'ngo5' }, { ch: '五', reading: 'ng5' }],
  },
  {
    sym: 'aa vs a',
    desc: 'aa 是長大嘴「ㄚ」；單寫 a 較短、在「啊/呃」之間',
    ex: [{ ch: '三', reading: 'saam1' }, { ch: '心', reading: 'sam1' }],
  },
  {
    sym: 'yu / oe / eo',
    desc: 'yu＝撮口「ㄩ」；oe/eo＝圓唇唸「ㄝ」（近德語 ö）',
    ex: [{ ch: '月', reading: 'jyut6' }, { ch: '女', reading: 'neoi5' }],
  },
  {
    sym: '-p / -t / -k',
    desc: '同台語，閉口/頂齒/卡喉短促收尾（不吐氣）',
    ex: [{ ch: '十', reading: 'sap6' }, { ch: '一', reading: 'jat1' }, { ch: '六', reading: 'luk6' }],
  },
];

const YUE_TONE_ROWS: { sym: string; desc: string; ex: GuideEx[] }[] = [
  { sym: '1（高平 55 / 高陰入）', desc: '像國語一聲，或高音短促入聲', ex: [{ ch: '三', reading: 'saam1' }, { ch: '一', reading: 'jat1' }] },
  { sym: '2（中高升 35）', desc: '像國語二聲「咦？」往上揚', ex: [{ ch: '水', reading: 'seoi2' }, { ch: '九', reading: 'gau2' }] },
  { sym: '3（中平 33 / 低陰入）', desc: '不高不低的平調', ex: [{ ch: '漢', reading: 'hon3' }, { ch: '法', reading: 'faat3' }] },
  { sym: '4（低降 21）', desc: '壓得很低、往下沉下去', ex: [{ ch: '人', reading: 'jan4' }, { ch: '南', reading: 'naam4' }] },
  { sym: '5（低升 23）', desc: '從低處微微往上抬', ex: [{ ch: '我', reading: 'ngo5' }, { ch: '李', reading: 'lei5' }] },
  { sym: '6（低平 22 / 陽入）', desc: '低低的平調，或低沉短促入聲', ex: [{ ch: '大', reading: 'daai6' }, { ch: '學', reading: 'hok6' }] },
];

export interface PhoneticGuideProps {
  defaultTab?: GuideTab;
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  id?: string;
}

export function PhoneticGuide({
  defaultTab = 'mc',
  collapsible = false,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  id = 'phonetic-guide',
}: PhoneticGuideProps) {
  const [tab, setTab] = useState<GuideTab>(defaultTab);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <section id={id} className="guide-box">
      <div className="guide-head">
        <div>
          <h3 style={{ margin: 0 }}>音標速查表</h3>
          <p className="muted small" style={{ margin: '0.2rem 0 0' }}>
            點例字可以聽（中古漢語為 AI 人聲擬音，台語優先用教育部真人音檔）。
          </p>
        </div>
        {collapsible ? (
          <button
            type="button"
            className="btn"
            aria-expanded={isOpen}
            onClick={() => setOpen(!isOpen)}
          >
            {isOpen ? '收起音標表 ▲' : '展開音標表 ▼'}
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <div className="guide-body">
          <div className="chips guide-tabs" role="tablist" aria-label="音標系統切換">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'mc'}
              className={`chip ${tab === 'mc' ? 'on' : ''}`}
              onClick={() => setTab('mc')}
            >
              <b>中古漢語（Baxter）</b>
              <small>切韻轉寫・AI 人聲</small>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'nan'}
              className={`chip ${tab === 'nan' ? 'on' : ''}`}
              onClick={() => setTab('nan')}
            >
              <b>台語（台羅 Tâi-lô）</b>
              <small>聲母／韻尾／8 聲調</small>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'yue'}
              className={`chip ${tab === 'yue' ? 'on' : ''}`}
              onClick={() => setTab('yue')}
            >
              <b>粵語（粵拼 Jyutping）</b>
              <small>陷阱字母／6 調值</small>
            </button>
          </div>

          {tab === 'mc' ? (
            <>
              <div className="callout">
                <p>
                  <b>看懂 Baxter（1992）只要記三件事：</b>
                  ① <span className="mono">p / t / k / ts</span> 不送氣（<span className="mono">ph / th / kh / tsh</span> 才送氣）；
                  ② 字尾大寫 <span className="mono">X / H</span> 是上聲／去聲調號，<b>不唸出聲</b>；
                  ③ 它記錄的是《切韻》的音類，不是確切音值；高本漢、王力、鄭張尚芳等各家擬音不同。
                </p>
              </div>
              <h4>聲母（開頭子音）</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>符號</th><th>怎麼發音</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {MC_INITIAL_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td className="mono" style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="mc" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h4>介音、韻尾與四聲</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>符號</th><th>怎麼發音</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {MC_RIME_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td className="mono" style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="mc" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="muted small">
                <b>中古音模型與延伸工具：</b>{' '}
                <a href="https://github.com/hanhuo-org/niyin" target="_blank" rel="noreferrer">漢火擬音（Hanfire Niyin，Apache-2.0）</a>
                {' · '}
                <a href="https://middle-chinese-tts.vercel.app/" target="_blank" rel="noreferrer">Middle Chinese Voice（唐詩中古音朗讀）</a>
                {' · '}
                <a href="https://nk2028.shn.hk/tshet-uinh-deriver/" target="_blank" rel="noreferrer">切韻音系自動推導器（切換各家擬音）</a>
              </p>
            </>
          ) : null}

          {tab === 'nan' ? (
            <>
              <h4>聲母、特殊母音與韻尾</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>符號</th><th>怎麼發音</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {NAN_SOUND_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td className="mono" style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="nan" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h4>頭頂調號對照（台語本調）</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>調號</th><th>調高感受</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {NAN_TONE_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="nan" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="muted small">
                台語真人發音來自{' '}
                <a href="https://sutian.moe.edu.tw/" target="_blank" rel="noreferrer">教育部臺灣台語常用詞辭典</a>
                （CC BY-ND 3.0 TW）；個別詞目缺檔或離線時自動改用瀏覽器語音模擬。
              </p>
            </>
          ) : null}

          {tab === 'yue' ? (
            <>
              <h4>最容易照英文唸錯的字母</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>符號</th><th>怎麼發音</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {YUE_SOUND_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td className="mono" style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="yue" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h4>九聲六調（字尾數字 1–6）</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>數字</th><th>音高感受</th><th>點例字聽聲音</th></tr></thead>
                  <tbody>
                    {YUE_TONE_ROWS.map((r) => (
                      <tr key={r.sym}>
                        <td style={{ whiteSpace: 'nowrap' }}>{r.sym}</td>
                        <td>{r.desc}</td>
                        <td><ExampleChips kind="yue" items={r.ex} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="muted small">
                延伸學習：
                <a href="https://jyutping.org/" target="_blank" rel="noreferrer">粵拼官網互動表</a>
                {' · '}
                <a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/" target="_blank" rel="noreferrer">中大《粵語審音配詞字庫》</a>
              </p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
