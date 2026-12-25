import { useState } from 'react';
import { getLanguage } from '../../../core/registry';
import { InlineWord } from '../../../components/WordChip';
import { Chip } from '../../../components/TopicKit';
import { FORMS, conjugate, guessClass, type FormInfo, type WordClass } from '../conjugate';

const CLASS_LABELS: Record<WordClass, string> = {
  godan: '五段動詞',
  ichidan: '一段動詞',
  suru: 'サ變動詞（する）',
  kuru: 'カ變動詞（くる）',
  'i-adj': 'い形容詞',
  'na-adj': 'な形容詞（語幹）',
};

const ALL_CLASSES: WordClass[] = ['godan', 'ichidan', 'suru', 'kuru', 'i-adj', 'na-adj'];

const EXAMPLES: { text: string; sub: string }[] = [
  { text: 'かく', sub: '書く・五段' },
  { text: 'いく', sub: '行く・促音例外' },
  { text: 'かえる', sub: '帰る／変える' },
  { text: 'たべる', sub: '食べる・一段' },
  { text: 'べんきょうする', sub: '勉強する・サ變' },
  { text: 'くる', sub: '来る・カ變' },
  { text: 'たかい', sub: '高い・い形容詞' },
  { text: 'しずか', sub: '静か・な形容詞' },
];

const HIRAGANA = /^[ぁ-ゖー]+$/;

export default function ConjugationTool() {
  const [input, setInput] = useState('かく');
  const [manualClass, setManualClass] = useState<WordClass | null>(null);

  const lang = getLanguage('ja');
  const normalized = input.trim();
  const isHiragana = HIRAGANA.test(normalized);
  const guesses = isHiragana ? guessClass(normalized) : [];
  const cls = manualClass ?? guesses[0] ?? 'godan';
  const otherGuesses = guesses.filter((c) => c !== cls);

  const rows = isHiragana
    ? FORMS.map((info) => ({ info, value: conjugate(normalized, cls, info.id) })).filter(
        (r): r is { info: FormInfo; value: string } => r.value !== null,
      )
    : [];

  return (
    <div className="tool">
      <div className="vs">
        <label className="field">
          <span>辭書形（平假名）</span>
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setManualClass(null);
            }}
            placeholder="例如 かく、たべる、たかい、しずか"
            lang="ja"
          />
        </label>

        <label className="field">
          <span>類別</span>
          <select
            value={cls}
            onChange={(e) => setManualClass(e.target.value as WordClass)}
            style={{
              font: 'inherit',
              fontSize: '1rem',
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--line)',
              background: 'var(--panel)',
              color: 'var(--ink)',
            }}
          >
            {ALL_CLASSES.map((c) => (
              <option key={c} value={c}>
                {CLASS_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {otherGuesses.length > 0 ? (
        <p className="muted small" style={{ marginTop: 0 }}>
          也可能是：
          {otherGuesses.map((c, i) => (
            <span key={c}>
              {i > 0 ? '、' : null}
              <button type="button" className="link-btn" onClick={() => setManualClass(c)}>
                {CLASS_LABELS[c]}
              </button>
            </span>
          ))}
        </p>
      ) : null}

      <div className="pills" style={{ marginBottom: '0.8rem' }}>
        {EXAMPLES.map((ex) => (
          <Chip
            key={ex.text}
            on={normalized === ex.text}
            onClick={() => {
              setInput(ex.text);
              setManualClass(null);
            }}
            label={ex.text}
            sub={ex.sub}
          />
        ))}
      </div>

      {!normalized || !isHiragana ? (
        <p className="muted">請輸入兩個字以上的平假名辭書形（例如 かく、たべる、たかい；目前尚未支援漢字輸入）。</p>
      ) : rows.length === 0 ? (
        <p className="muted">
          「{normalized}」不符合「{CLASS_LABELS[cls]}」的詞尾格式（提醒：な形容詞請輸入語幹，不加 だ／な）。
        </p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>活用形</th>
                  <th>結果</th>
                  <th>韓語對應</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ info, value }) => (
                  <tr key={info.id}>
                    <td>{info.label}</td>
                    <td lang="ja" className="big">
                      {lang ? <InlineWord lang={lang} text={value} gloss={`${normalized}・${info.label}`} /> : value}
                    </td>
                    <td className="muted">{info.ko}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {cls === 'godan' ? (
            <p className="muted small">
              口語裡，非「す」結尾的五段動詞使役被動常縮略為「〜される」（例如 かかせられる → かかされる）。
            </p>
          ) : null}
          {cls === 'i-adj' || cls === 'na-adj' ? (
            <p className="muted small">
              形容詞沒有可能、被動、使役、命令等動詞活用形，表格僅列出適用形。
              {cls === 'na-adj' ? '（な形容詞請輸入語幹，不加 だ／な。）' : ''}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
