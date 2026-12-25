import { expect, it } from 'vitest';
import { PIPERS, pipersOf, VOICES } from './voices';

it('a voice keeps the names it is stored under: they are on the devices of readers', () => {
  expect(PIPERS.map((id) => [id, VOICES[id].choice, VOICES[id].key])).toEqual([
    ['thorsten', 'piper', 'sound-atlas:piper'],
    ['kerstin', 'piper:kerstin', 'sound-atlas:piper:kerstin'],
    ['kss', 'piper', 'sound-atlas:piper:ko'],
  ]);
});

it('are found by language, the one to offer first', () => {
  expect([pipersOf('de-DE'), pipersOf('ko'), pipersOf('ja-JP')]).toEqual([['thorsten', 'kerstin'], ['kss'], []]);
});
