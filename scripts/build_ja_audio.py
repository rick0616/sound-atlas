"""List the Japanese words that have a recording by a Tokyo speaker in Tofugu's audio.

Input: a clone of https://github.com/tofugu/japanese-vocabulary-pronunciation-audio (CC BY-SA 4.0,
© Tofugu and WaniKani) at the commit in src/core/recordings.ts. The recordings stay there; only
the names are taken. Its files are named 学校【がっこう】.mp3.

Usage (after build_ja_dict.py; needs `pip install av numpy`):

    python3 scripts/build_ja_audio.py <clone> public/data

Output (UTF-8, tab-separated, sorted):

  ja-audio.tsv  word  reading, as in the file's name

The clone does not say who speaks in which file: a man from Tokyo, a professional, or a woman with
a Kansai accent, whose pitch is not the one the site teaches. His files have one channel and a low
voice, hers have two or a high one; only his are listed.

Left out as well:
  * parts of words (〜人);
  * words with another common reading (市 し, いち), unless the site's own list
    (src/languages/ja/words.ts) has this one: the text alone does not say which is meant.
"""
import re
import sys
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path

import av
import numpy as np

RATE, FRAME, STEP = 16000, 640, 160
#: Between his voice and hers, in Hz. Nearly all of his files are below 160, of hers above 190.
BETWEEN = 172


def median_pitch(samples: np.ndarray) -> float:
    """Median fundamental frequency of the voiced frames, by autocorrelation; 0 when there are none."""
    frames = [samples[i:i + FRAME] for i in range(0, len(samples) - FRAME, STEP)]
    energy = np.array([float((f ** 2).mean()) for f in frames])
    found = []
    for f, e in zip(frames, energy):
        if e <= energy.max() * 0.02:
            continue
        ac = np.fft.irfft(np.abs(np.fft.rfft((f - f.mean()) * np.hanning(FRAME), 2048)) ** 2)[:FRAME]
        lag = 40 + int(np.argmax(ac[40:230]))
        if ac[lag] > 0.45 * ac[0]:
            found.append(RATE / lag)
    return float(np.median(found)) if found else 0.0


def is_his(path: Path) -> bool:
    with av.open(str(path)) as c:
        if c.streams.audio[0].codec_context.channels != 1:
            return False
        to_mono = av.AudioResampler('s16', 'mono', RATE)
        parts = [g.to_ndarray().ravel() for f in c.decode(audio=0) for g in to_mono.resample(f)]
    return 0 < median_pitch(np.concatenate(parts).astype(np.float32) / 32768) < BETWEEN


def main():
    clone, out = Path(sys.argv[1]), Path(sys.argv[2])
    hiragana = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)

    readings = defaultdict(set)
    for line in (out / 'ja-dict.tsv').read_text(encoding='utf-8').splitlines():
        cells = line.split('\t')
        if cells[-1] == 'c':
            for word in cells[0].split('|'):
                readings[word].add(hiragana(cells[1].split('|')[0]))
    site = {}
    for line in Path('src/languages/ja/words.ts').read_text(encoding='utf-8').splitlines():
        m = re.fullmatch(r'([^|/ ]+)\|([ぁ-んー]+)\|.+', line)
        if m:
            site[m[1]] = m[2]

    files = sorted((clone / 'lib' / 'mp3').glob('*.mp3'))
    with Pool() as pool:
        his = [f for f, yes in zip(files, pool.map(is_his, files, chunksize=50)) if yes]
    rows, other = {}, []
    for f in his:
        m = re.fullmatch(r'([^〜~]+)【(.+)】', f.stem)
        if not m:
            continue
        word, reading = m[1], hiragana(m[2])
        if site.get(word, reading) != reading or (word not in site and readings[word] - {reading}):
            other.append(f.stem)
            continue
        rows[word] = m[2]
    (out / 'ja-audio.tsv').write_text(''.join(f'{w}\t{r}\n' for w, r in sorted(rows.items())), encoding='utf-8')
    print(f'{len(files)} files, {len(his)} his, {len(rows)} words; of the site\'s {len(site)}: {sum(w in rows for w in site)}')
    print('another reading:', ' '.join(other[:40]))


if __name__ == '__main__':
    main()
