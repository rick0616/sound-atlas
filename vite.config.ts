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

// base './' keeps asset paths relative so the build works on GitHub Pages
// (https://<user>.github.io/<repo>/) and on any static host. Routing uses HashRouter.
export default defineConfig({
  base: './',
  plugins: [react(), espeakDataPlugin()],
  optimizeDeps: {
    exclude: ['@spelling-creator/spellophone'],
  },
});
