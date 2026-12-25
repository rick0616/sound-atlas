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

describe('the voices that can be downloaded', () => {
  afterEach(() => { vi.doUnmock('./piper/voice'); vi.unstubAllGlobals(); vi.resetModules(); });

  async function chosen({ ready = true, choice = 'piper', voices = [makeVoice('Google Deutsch', 'de-DE'), makeVoice('Google 한국의', 'ko-KR')] } = {}) {
    vi.resetModules();
    const [piper, browser] = [[] as string[], [] as string[]];
    vi.doMock('./piper/voice', () => ({ canPiper: () => true, piperState: () => ({ is: ready ? 'ready' : 'none' }), speakPiper: (id: string, t: string) => piper.push(`${id} ${t}`), stopPiper: () => {}, warmPiper: () => {} }));
    vi.stubGlobal('localStorage', { getItem: (k: string) => (k.startsWith('sound-atlas:voice:') ? choice : null) });
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => voices, addEventListener: () => {}, cancel: () => {}, speak: (u: { text: string }) => browser.push(u.text) } });
    return { ...(await import('./tts')), piper, browser };
  }

  it('read German sentences and long words, and leave short words to the browser', async () => {
    const { speak, piper, browser } = await chosen();
    for (const t of ['Das ist gut.', 'Rechtsschutzversicherung', 'Küche']) speak(t, 'de-DE');
    expect([piper, browser]).toEqual([['thorsten Das ist gut.', 'thorsten Rechtsschutzversicherung'], ['Küche']]);
  });

  it('read Korean from two syllables on, and leave a syllable or a letter to the browser', async () => {
    const { speak, piper, browser } = await chosen();
    for (const t of ['신라', '비가 와요.', '꽃', 'ㄱ', 'ㅏ 다르고 ㅓ 다르다']) speak(t, 'ko-KR');
    expect([piper, browser]).toEqual([['kss 신라', 'kss 비가 와요.'], ['꽃', 'ㄱ', 'ㅏ 다르고 ㅓ 다르다']]);
  });

  it('read everything where the browser has no voice, and only their own languages', async () => {
    const { speak, speakIfVoice, piper, browser } = await chosen({ voices: [] });
    speak('Küche', 'de-DE');
    speak('꽃', 'ko-KR');
    expect(speakIfVoice('Er kam.', 'de-DE')).toBe(true);
    speak('おはようございます', 'ja-JP');
    expect([piper, browser]).toEqual([['thorsten Küche', 'kss 꽃', 'thorsten Er kam.'], ['おはようございます']]);
  });

  it('are chosen by name where a language has two', async () => {
    const { speak, piperFor, piper, browser } = await chosen({ choice: 'piper:kerstin' });
    for (const t of ['Das ist gut.', 'Küche']) speak(t, 'de-DE');
    // There is no Korean voice of that name.
    speak('비가 와요.', 'ko-KR');
    expect(piperFor('de-DE')).toBe('kerstin');
    expect([piper, browser]).toEqual([['kerstin Das ist gut.'], ['Küche', '비가 와요.']]);
  });

  it('give way to the browser when they are not on the device any more', async () => {
    const { speak, piper, browser } = await chosen({ ready: false });
    speak('Das ist gut.', 'de-DE');
    speak('비가 와요.', 'ko-KR');
    expect([piper, browser]).toEqual([[], ['Das ist gut.', '비가 와요.']]);
  });
});
