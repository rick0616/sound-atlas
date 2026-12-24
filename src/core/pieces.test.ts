import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { japanese } from '../languages/ja';
import { setJaDictLoader } from '../languages/ja/dict';
import { useNodeTokenizer } from '../languages/ja/nodeTokenizer.node';
import { german } from '../languages/de';
import { korean } from '../languages/ko';
import { piecesOf } from './pieces';

const words = (lang: typeof german, text: string) => piecesOf(lang, text)?.flatMap((p) => p.w ?? []);

describe('piecesOf', () => {
  it('splits at spaces and leaves the punctuation off the words', () => {
    expect(words(german, 'Er sagte: „Die US-Notenbank geht’s an!“ (2024)')).toEqual(['Er', 'sagte', 'Die', 'US-Notenbank', 'geht’s', 'an']);
    expect(words(korean, 'NMIXX가 학교에서 노래해요.')).toEqual(['NMIXX가', '학교에서', '노래해요']);
  });

  describe('Japanese', () => {
    it('has no words until the tokenizer is there', () => expect(piecesOf(japanese, '水を飲む。')).toBeNull());
    describe('with it', () => {
      beforeAll(async () => {
        setJaDictLoader(async () => [readFileSync('public/data/ja-dict.tsv', 'utf8'), readFileSync('public/data/ja-kanji.tsv', 'utf8')]);
        await useNodeTokenizer();
        await japanese.loadExplainData!();
      }, 30_000);
      it('takes words with their endings, and the pieces make up the text', () => {
        const text = '私は毎朝、カフェで コーヒーを飲んでいます。';
        const pieces = piecesOf(japanese, text)!;
        expect(pieces.map((p) => p.tok).join('')).toBe(text);
        expect(pieces.map((p) => p.w)).toContain('飲んでいます');
        expect(pieces.find((p) => p.w === '飲んでいます')!.x?.lemma).toBe('飲む');
      });
    });
  });
});
