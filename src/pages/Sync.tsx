import { useEffect, useState } from 'react';
import { getConfig, getStatus, setConfig, STATUS_EVENT, syncNow, type SyncConfig } from '../core/sync';

export function useSyncStatus() {
  const [s, set] = useState(getStatus);
  useEffect(() => {
    const on = () => set(getStatus());
    window.addEventListener(STATUS_EVENT, on);
    return () => window.removeEventListener(STATUS_EVENT, on);
  }, []);
  return s;
}

export default function Sync() {
  const saved = getConfig();
  const [cfg, set] = useState<SyncConfig>(saved ?? { owner: '', repo: 'sound-atlas-data', branch: 'main', token: '' });
  const [busy, setBusy] = useState(false);
  const status = useSyncStatus();
  const field = (k: keyof SyncConfig) => (e: React.ChangeEvent<HTMLInputElement>) => set({ ...cfg, [k]: e.target.value.trim() });
  const ready = cfg.owner && cfg.repo && cfg.token;

  const run = async () => {
    setConfig({ ...cfg, branch: cfg.branch || 'main' });
    setBusy(true);
    await syncNow();
    setBusy(false);
  };

  return (
    <section className="rule">
      <h1>GitHub 同步</h1>
      <p className="lead">把筆記本、單字卡（和你寫的記憶救星）、句子本、歌詞存進你自己的私人 GitHub repo，Safari、Chrome、iPhone 之間就能共用。每則筆記和每首歌（含你的逐行筆記）也會存成 Markdown（<code>notes/</code>），可以用 Obsidian 的 Git 外掛當筆記庫。</p>

      {status ? (
        <p className={status.ok ? 'banner ok' : 'banner'}>
          {status.ok ? '✓ ' : '⚠ '}{status.message}　<small>{new Date(status.at).toLocaleString()}</small>
        </p>
      ) : null}

      <div className="sync-form">
        <label className="field"><span>GitHub 帳號</span><input value={cfg.owner} onChange={field('owner')} placeholder="例如 octocat" autoComplete="off" /></label>
        <label className="field"><span>Repo 名稱（建議私人）</span><input value={cfg.repo} onChange={field('repo')} autoComplete="off" /></label>
        <label className="field"><span>Branch</span><input value={cfg.branch} onChange={field('branch')} autoComplete="off" /></label>
        <label className="field">
          <span>Fine-grained token</span>
          <input type="password" value={cfg.token} onChange={field('token')} placeholder="github_pat_…" autoComplete="off" />
        </label>
      </div>
      <div className="toolbar">
        <button className="btn primary" disabled={!ready || busy} onClick={run}>{busy ? '同步中…' : saved ? '儲存並立即同步' : '儲存並開始同步'}</button>
        {saved ? (
          <button className="btn danger" onClick={() => { if (confirm('停用這個瀏覽器的同步並移除 token？（資料不會刪除）')) { setConfig(null); set({ ...cfg, token: '' }); } }}>
            停用同步
          </button>
        ) : null}
      </div>

      <details className="help" open={!saved}>
        <summary>怎麼設定？（每個瀏覽器做一次）</summary>
        <ol>
          <li>準備一個<b>私人</b> repo 放資料（例如 <code>sound-atlas-data</code>）。</li>
          <li>
            到 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer noopener">GitHub → 建立 fine-grained token ↗</a>：
            Repository access 選 <b>Only select repositories</b> → 只勾這個 repo；Permissions → Repository permissions → <b>Contents: Read and write</b>。到期日自己選。
          </li>
          <li>把 token 貼到上面，按「儲存並開始同步」。其他瀏覽器或 iPhone 重複同樣步驟（可以用同一個 token）。</li>
        </ol>
        <p className="muted small">
          什麼時候同步：打開網站時、切回這個分頁時、改了東西之後約 20 秒、離開分頁時。兩邊改了同一則，以較新的為準；刪除會同步到每個地方。
          Token 只存在這個瀏覽器，只送給 api.github.com。因為只給了一個 repo 的權限，萬一外洩也只影響這份資料；用不到時可以到 GitHub 撤銷。
        </p>
      </details>
    </section>
  );
}
