import { useState } from 'react';

function shuffled(length: number, notFirst: number): number[] {
  const deck = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // The question just answered does not come straight back.
  if (length > 1 && deck[0] === notFirst) [deck[0], deck[length - 1]] = [deck[length - 1], deck[0]];
  return deck;
}

/**
 * Questions in random order, each once before any comes again, with a score.
 * The first one is always number 0, so that the page renders the same every time.
 */
export function useDeck(length: number) {
  const [state, setState] = useState<{ at: number; rest: number[] }>({ at: 0, rest: [] });
  const [score, setScore] = useState({ right: 0, total: 0 });
  return {
    at: state.at % length,
    score,
    answer: (right: boolean) => setScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 })),
    next: () => setState((s) => {
      const [at, ...rest] = s.rest.length ? s.rest : shuffled(length, s.at);
      return { at, rest };
    }),
  };
}
