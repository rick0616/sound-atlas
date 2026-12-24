import { afterEach, describe, expect, it, vi } from 'vitest';

function makeVoice(name: string, lang: string, extra: Partial<SpeechSynthesisVoice> = {}): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: false,
    localService: true,
    voiceURI: name,
    ...extra,
  } as SpeechSynthesisVoice;
}

describe('tts Chinese locale separation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    delete (globalThis as Record<string, unknown>).window;
    delete (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  });

  it('never falls back from zh-HK or nan-TW to Mandarin voices', async () => {
    const store = new Map<string, string>();
    Object.assign(globalThis, {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      window: {
        speechSynthesis: {
          getVoices: () => [
            makeVoice('Ting-Ting', 'zh-CN'),
            makeVoice('Mei-Jia', 'zh-TW'),
            makeVoice('Microsoft HsiaoChen Online (Natural)', 'zh-TW'),
          ],
          addEventListener: () => {},
          cancel: () => {},
          speak: () => {},
        },
      },
    });

    const tts = await import('./tts');

    expect(tts.voicesFor('zh-HK')).toEqual([]);
    expect(tts.pickVoice('zh-HK')).toBeUndefined();
    expect(tts.hasVoiceFor('zh-HK')).toBe(false);

    expect(tts.hasVoiceFor('nan-TW')).toBe(false);
    expect(tts.pickVoice('nan-TW')).toBeUndefined();

    expect(tts.hasVoiceFor('zh-TW')).toBe(true);
    expect(tts.pickVoice('zh-TW')?.lang).toBe('zh-TW');
    expect(tts.pickVoice('zh-TW')?.name).toBe('Microsoft HsiaoChen Online (Natural)');
  });

  it('picks zh-HK voice only for Cantonese and never for zh-TW', async () => {
    const store = new Map<string, string>();
    Object.assign(globalThis, {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      window: {
        speechSynthesis: {
          getVoices: () => [
            makeVoice('Sin-ji', 'zh-HK'),
            makeVoice('Mei-Jia', 'zh-TW'),
            makeVoice('Ting-Ting', 'zh-CN'),
          ],
          addEventListener: () => {},
          cancel: () => {},
          speak: () => {},
        },
      },
    });

    const tts = await import('./tts');

    expect(tts.voicesFor('zh-HK').map((v) => v.name)).toEqual(['Sin-ji']);
    expect(tts.pickVoice('zh-HK')?.name).toBe('Sin-ji');

    expect(tts.voicesFor('zh-TW').map((v) => v.name)).toEqual(['Mei-Jia', 'Ting-Ting']);
    expect(tts.pickVoice('zh-TW')?.name).toBe('Mei-Jia');

    // Voice selection storage for zh-HK and zh-TW stays isolated
    tts.setVoiceName('zh-HK', 'Sin-ji');
    expect(tts.getVoiceName('zh-HK')).toBe('Sin-ji');
    expect(tts.getVoiceName('zh-TW')).toBeNull();
  });

  it('without a network picks a voice of the device, also in place of the chosen one', async () => {
    const store = new Map([['sound-atlas:voice:de', 'Google Deutsch']]);
    const voices = [makeVoice('Google Deutsch', 'de-DE', { localService: false }), makeVoice('Anna', 'de-DE')];
    Object.assign(globalThis, {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: () => {}, removeItem: () => {} },
      window: { speechSynthesis: { getVoices: () => voices, addEventListener: () => {}, cancel: () => {}, speak: () => {} } },
    });
    const tts = await import('./tts');
    const online = vi.fn(() => true);
    vi.stubGlobal('navigator', { get onLine() { return online(); } });
    expect(tts.pickVoice('de-DE')?.name).toBe('Google Deutsch');
    online.mockReturnValue(false);
    expect(tts.pickVoice('de-DE')?.name).toBe('Anna');
    voices.pop();
    expect(tts.pickVoice('de-DE')?.name).toBe('Google Deutsch');
    vi.unstubAllGlobals();
  });
});
