import type { LanguageModule } from './types';
import { korean } from '../languages/ko';
import { japanese } from '../languages/ja';

/** Register new languages here. Order = order on the home page. */
export const languages: LanguageModule[] = [korean, japanese];

export function getLanguage(code: string | undefined): LanguageModule | undefined {
  return languages.find((l) => l.code === code);
}
