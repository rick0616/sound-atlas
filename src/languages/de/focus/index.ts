/** News, workplace and everyday spoken words with their breakdown, memory path and an example. */
import { parseTheme, type FocusTheme, type FocusWord } from './format';
import { NEWS_THEMES } from './news';
import { NEWS_THEMES_2 } from './news2';
import { TALK_THEMES } from './talk';
import { WORK_THEMES } from './work';

export const FOCUS_THEMES: FocusTheme[] = [...NEWS_THEMES, ...NEWS_THEMES_2, ...WORK_THEMES, ...TALK_THEMES];
export const FOCUS: FocusWord[] = FOCUS_THEMES.flatMap(parseTheme);
