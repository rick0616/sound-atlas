import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const ESPEAK_DATA_FILES = [
  'manifest.json',
  'core.bin.gz',
  'en_dict.gz',
  'cmn_dict.gz',
  'yue_dict.gz',
  'de_dict.gz',
  'ko_dict.gz',
] as const;

function espeakDataPlugin(): Plugin {
  const rootDir = path.dirname(fileURLToPath(import.meta.url));
  const dataSrcDir = path.join(rootDir, 'node_modules/@spelling-creator/spellophone/espeak-ng-data');

  return {
    name: 'espeak-ng-data',
    configureServer(server) {
      server.middlewares.use('/espeak-ng-data', (req, res, next) => {
        const name = (req.url ?? '').split('?')[0].replace(/^\/+/, '');
        if (!(ESPEAK_DATA_FILES as readonly string[]).includes(name)) return next();
        const filePath = path.join(dataSrcDir, name);
        if (!fs.existsSync(filePath)) return next();
        res.setHeader(
          'Content-Type',
          name.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/octet-stream',
        );
        fs.createReadStream(filePath).pipe(res);
      });
    },
    writeBundle(options) {
      const outDir = path.resolve(options.dir ?? path.join(rootDir, 'dist'), 'espeak-ng-data');
      fs.mkdirSync(outDir, { recursive: true });
      for (const name of ESPEAK_DATA_FILES) {
        fs.copyFileSync(path.join(dataSrcDir, name), path.join(outDir, name));
      }
    },
  };
}

/**
 * kuromoji's IPADIC files (src/languages/ja/tokenizer.ts), served from node_modules as
 * kuromoji/<name>.gz.bin so the repo holds no copy. The `.bin` name stops dev servers
 * and hosts from treating them as already compressed; the tokenizer gunzips them.
 */
function kuromojiDictPlugin(): Plugin {
  const rootDir = path.dirname(fileURLToPath(import.meta.url));
  const dictDir = path.join(rootDir, 'node_modules/kuromoji/dict');
  const files = () => fs.readdirSync(dictDir).filter((f) => f.endsWith('.dat.gz'));
  const servedName = (f: string) => f.replace(/\.dat\.gz$/, '.gz.bin');

  return {
    name: 'kuromoji-dict',
    configureServer(server) {
      server.middlewares.use('/kuromoji', (req, res, next) => {
        const name = (req.url ?? '').split('?')[0].replace(/^\/+/, '');
        const file = files().find((f) => servedName(f) === name);
        if (!file) return next();
        res.setHeader('Content-Type', 'application/octet-stream');
        fs.createReadStream(path.join(dictDir, file)).pipe(res);
      });
    },
    writeBundle(options) {
      const outDir = path.resolve(options.dir ?? path.join(rootDir, 'dist'), 'kuromoji');
      fs.mkdirSync(outDir, { recursive: true });
      for (const f of files()) fs.copyFileSync(path.join(dictDir, f), path.join(outDir, servedName(f)));
      // The dictionary is mecab-ipadic (NAIST), whose license asks that copies carry its notice.
      const pkg = path.join(rootDir, 'node_modules/kuromoji');
      fs.copyFileSync(path.join(pkg, 'NOTICE.md'), path.join(outDir, 'NOTICE.md'));
      fs.copyFileSync(path.join(pkg, 'LICENSE-2.0.txt'), path.join(outDir, 'LICENSE-2.0.txt'));
    },
  };
}

/** 15 MB that only the German AI voice needs: kept when that is downloaded (src/core/piper/voice.ts). */
const LATER = /\/ort-wasm-[^/]*\.wasm$/;

/**
 * The service worker (src/sw.js) with this build's page and files in it, so that what is
 * kept for use without a network always belongs together.
 */
function offlinePlugin(): Plugin {
  const template = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src/sw.js');
  return {
    name: 'offline',
    apply: 'build',
    writeBundle(options, bundle) {
      const files = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !LATER.test(f)).sort();
      const index = bundle['index.html'];
      if (index?.type !== 'asset') throw new Error('offline: the build has no index.html');
      const source = fs.readFileSync(template, 'utf8');
      const page = String(index.source);
      const version = createHash('sha256').update(JSON.stringify([source, files, page])).digest('hex').slice(0, 10);
      const put: Record<string, string> = { "'__VERSION__'": JSON.stringify(version), __FILES__: JSON.stringify(files), __INDEX__: JSON.stringify(page) };
      const out = source.replace(/'__VERSION__'|__FILES__|__INDEX__/g, (k) => put[k]);
      fs.writeFileSync(path.resolve(options.dir ?? 'dist', 'sw.js'), out);
    },
  };
}

/** A hash of every file in public/data, for the addresses made by src/core/dataUrl.ts. */
function dataVersions(): Record<string, string> {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public/data');
  return Object.fromEntries(fs.readdirSync(dir).map((f) => [f, createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 10)]));
}

// base './' keeps asset paths relative so the build works on GitHub Pages
// (https://<user>.github.io/<repo>/) and on any static host. Routing uses HashRouter.
export default defineConfig({
  base: './',
  define: { __DATA_VERSIONS__: JSON.stringify(dataVersions()) },
  plugins: [react(), espeakDataPlugin(), kuromojiDictPlugin(), offlinePlugin()],
  // The voice loads its parts when it is first needed.
  worker: { format: 'es' },
  optimizeDeps: {
    exclude: ['@spelling-creator/spellophone', 'onnxruntime-web'],
    include: ['kuromoji/src/dict/DynamicDictionaries', 'kuromoji/src/Tokenizer'],
  },
});
