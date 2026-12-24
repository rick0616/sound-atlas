/**
 * Address of a file in public/data. It carries a hash of the file's content (vite.config.ts), because
 * browsers keep files for a while (GitHub Pages: ten minutes): under the same address, the app of
 * today would read the file of yesterday, whose columns may mean something else.
 */
declare const __DATA_VERSIONS__: Record<string, string>;

export function dataUrl(file: string): string {
  const v = __DATA_VERSIONS__[file];
  if (!v) throw new Error(`public/data/${file} does not exist`);
  return `${import.meta.env.BASE_URL}data/${file}?v=${v}`;
}

/** The data files of a language, without their licences. */
export const dataFiles = (code: string): string[] => Object.keys(__DATA_VERSIONS__).filter((f) => f.startsWith(`${code}-`) && !f.includes('LICENSE'));
