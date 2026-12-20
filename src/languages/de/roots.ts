/**
 * Other spellings a root takes inside words of its family, mostly from ablaut:
 * stehen → Verstand, verständlich; ziehen → Bezug, Erziehung. A word whose text
 * does not contain its `root` must contain one of these. Add a form when a
 * family needs it; one line per root.
 */
export const ROOT_FORMS: Record<string, string[]> = {
  bind: ['band', 'bänd', 'bund', 'bünd'],
  brech: ['brach', 'bräch', 'broch', 'bruch', 'brüch'],
  bring: ['bracht'],
  denk: ['dacht', 'dächt'],
  fahr: ['fähr', 'fuhr', 'führ'],
  fall: ['fäll', 'fiel'],
  find: ['fand', 'fänd', 'fund'],
  flieg: ['flog', 'flög', 'flug', 'flüg'],
  fließ: ['floss', 'flöss', 'fluss', 'flüss'],
  geb: ['gab', 'gäb', 'gib', 'gift'],
  geh: ['ging', 'gang', 'gäng'],
  gieß: ['goss', 'göss', 'guss', 'güss'],
  greif: ['griff'],
  groß: ['größ'],
  grund: ['gründ'],
  halt: ['hält', 'hielt'],
  kenn: ['kannt'],
  komm: ['kam', 'käm', 'kunft', 'künft'],
  kurz: ['kürz'],
  lang: ['läng'],
  lass: ['läss', 'ließ'],
  leg: ['lag', 'läg', 'lieg'],
  nehm: ['nahm', 'nähm', 'nomm'],
  rat: ['rät', 'riet'],
  rot: ['röt'],
  schieß: ['schoss', 'schöss', 'schuss', 'schüss'],
  schlag: ['schläg', 'schlug'],
  schließ: ['schloss', 'schlöss', 'schluss', 'schlüss'],
  schneid: ['schnitt'],
  schreib: ['schrieb', 'schrift'],
  seh: ['sah', 'säh', 'sicht', 'sieh'],
  setz: ['satz', 'sätz'],
  sitz: ['saß', 'säß'],
  sprech: ['sprach', 'spräch', 'sproch', 'spruch', 'sprüch'],
  spring: ['sprang', 'sprung', 'sprüng'],
  steh: ['stand', 'ständ'],
  trag: ['träg', 'trug', 'trüg'],
  treib: ['trieb'],
  trink: ['trank', 'tränk', 'trunk'],
  tu: ['tat', 'tät'],
  waffe: ['waffn'],
  wasser: ['wässer'],
  werf: ['warf', 'wurf', 'würf'],
  zieh: ['zog', 'zög', 'zug', 'züg', 'zucht', 'zücht'],
};

/** Every spelling of a root: the id itself and its forms. */
export const rootForms = (root: string): string[] => [root, ...(ROOT_FORMS[root] ?? [])];
