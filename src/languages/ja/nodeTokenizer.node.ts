// Tests only (excluded from tsc like *.test.ts): read kuromoji's dictionary from node_modules instead of fetching it.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { setTokenizerFiles, loadTokenizer } from './tokenizer';

export function useNodeTokenizer() {
  setTokenizerFiles(async (name) => {
    const buf = gunzipSync(readFileSync(`node_modules/kuromoji/dict/${name}.dat.gz`));
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  });
  return loadTokenizer();
}
