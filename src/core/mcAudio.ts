import { mcAudioSlug } from './phonetics';

/**
 * Pre-rendered neural Middle Chinese audio slugs generated offline with
 * Hanfire Niyin v1.0 (Apache-2.0) under `public/audio/mc/<slug>.mp3`.
 */
export const MC_AUDIO_SLUGS: ReadonlySet<string> = new Set([
  'bjut',
  'bjuw_h',
  'bjuwk',
  'daj_h',
  'dak',
  'deng_h',
  'du_h',
  'duw',
  'dzij_h',
  'dzyip',
  'hae_x',
  'haeng',
  'haewk',
  'hang',
  'hjuw_x',
  'kae',
  'kaewng',
  'kean',
  'keng',
  'kim',
  'kjaeng',
  'kwok',
  'lak',
  'lek',
  'li_x',
  'ljuwk',
  'loj',
  'mae_x',
  'mej_x',
  'mjaeng',
  'mjon_h',
  'mjun',
  'mjut',
  'nen',
  'nga_x',
  'ngaew_h',
  'ngaewk',
  'ngjaep',
  'ngjuw',
  'ngjwot',
  'ngu_x',
  'nguaj_h',
  'nom',
  'nrjo_x',
  'nyin',
  'nyit',
  'peat',
  'pjop',
  'q_ak',
  'q_jit',
  'q_u_h',
  'sam',
  'sim',
  'sraeng',
  'then',
  'tshit',
  'tsi_x',
  'tsyeng_h',
  'tuwng',
  'xan_h',
]);

export function hasMcAudio(baxter: string): boolean {
  return MC_AUDIO_SLUGS.has(mcAudioSlug(baxter));
}

export function mcAudioUrl(baxter: string): string | null {
  const slug = mcAudioSlug(baxter);
  if (!MC_AUDIO_SLUGS.has(slug)) return null;
  const rel = `${import.meta.env.BASE_URL}audio/mc/${slug}.mp3`;
  return typeof window !== 'undefined' ? new URL(rel, window.location.href).href : rel;
}
