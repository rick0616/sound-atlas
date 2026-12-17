import type { WordExplanation } from './types';

/**
 * The dictionary form the app stores and looks up for a word seen in text:
 * the explainer's best reading, when the built-in dictionary backs it.
 * Undefined for guesses and for words written together (보고싶어), where no
 * single form fits. The word drawer, the lookup page and word cards all go
 * through this, so they agree on 사랑했어 → 사랑하다.
 */
export function dictionaryForm(readings: WordExplanation[]): string | undefined {
  const x = readings[0];
  return x && x.confidence === 'dict' && !x.segments ? x.lemma : undefined;
}
