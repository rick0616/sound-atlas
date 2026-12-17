#!/usr/bin/env python3
"""Render the Middle Chinese pronunciation clips in public/audio/mc/ with Hanfire Niyin v1.0.

The model (https://github.com/hanhuo-org/niyin, Apache-2.0) is driven by Qieyun phonological
positions (音韻地位), not by Baxter strings. `readings.json` (next to this script) pins every
Baxter reading used on the site to one exact 音韻地位, so polyphonic characters (樂/惡/行/度/復…)
get the reading the page actually shows.

Usage (from a checkout of hanhuo-org/niyin with `scripts/download_weights.py --tts` run, or at
least `niyin_tts_v10_studio_fp32.pt` and `niyin_tts_lexicon_and_refs.tar.gz` installed):

    python render_mc_clips.py --niyin /path/to/niyin --out /tmp/mc_wav --voice male

It writes one 24 kHz mono WAV per slug; `encode_mp3.sh` turns them into the shipped MP3s.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

HERE = Path(__file__).resolve().parent

VOICES = {
    # key: (reference wav in v5_bundle, its Mandarin transcript, default frames per 100 weight units)
    "male": ("ref_male_128Hz.wav", "高分经典悬疑电影，"),
    "female": ("ref_female_252Hz.wav", "今夜的月光如此清亮，"),
}


def fade(w: np.ndarray, sr: int, ms_in: float, ms_out: float) -> np.ndarray:
    fi, fo = int(ms_in / 1000 * sr), int(ms_out / 1000 * sr)
    if len(w) > fi + fo:
        w[:fi] *= 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fi, dtype=np.float32)))
        w[-fo:] *= 0.5 * (1.0 + np.cos(np.linspace(0, np.pi, fo, dtype=np.float32)))
    return w


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--niyin", type=Path, required=True, help="checkout of hanhuo-org/niyin")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--voice", choices=sorted(VOICES), default="male")
    ap.add_argument("--fp100", type=float, default=34.0,
                    help="frames per 100 weight units; higher = slower (site default 34 ≈ citation pace)")
    ap.add_argument("--hold", type=int, default=16,
                    help="extra weight on the rhyme of non-checked syllables (lengthens -m/-n/-ng/open finals)")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--only", nargs="*", help="render only these slugs")
    args = ap.parse_args()

    root = args.niyin / "hanfire_tts"
    for p in (str(root), str(root / "vendor" / "ZipVoice"), str(root / "scripts")):
        if p not in sys.path:
            sys.path.insert(0, p)

    # Import the real torchaudio/vocos first: colab_train_v5_qat installs a stub
    # torchaudio.functional when it is not loaded yet, which breaks vocos on torch < 2.11.
    import torchaudio  # noqa: F401
    import vocos  # noqa: F401
    from colab_train_v5_qat import (  # noqa: E402
        FEAT_SCALE, PureVocosDecoder, PureVocosFbank, SR, ZipVoice,
        tokenize_mandarin_prompt_exact, trim_edge_silence,
    )
    from hanfire_core.mc_qieyun import QieyunMCCompiler  # noqa: E402
    from hanfire_core.zipvoice_zh_manifold import sample_clean_zero_carrier  # noqa: E402
    from render_v10_studio import safe_normalize  # noqa: E402

    torch.set_num_threads(max(1, torch.get_num_threads()))
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    ck = torch.load(str(root / "v10_outputs" / "best_fp32_v10_studio.pt"), map_location="cpu", weights_only=False)
    t2i = ck["t2i_custom"]
    model = ZipVoice(**ck["config"])
    model.load_state_dict(ck["model"], strict=True)
    model = model.to(dev).eval()
    vocos, fbank = PureVocosDecoder(dev), PureVocosFbank()
    comp = QieyunMCCompiler(t2i)

    ref_wav, ref_txt = VOICES[args.voice]
    pw, _ = sf.read(str(root / "v5_bundle" / ref_wav), dtype="float32")
    pit, _ = tokenize_mandarin_prompt_exact(ref_txt, t2i)
    pf = fbank.extract((pw * 0.45).astype(np.float32), sr=SR).unsqueeze(0).to(dev) * FEAT_SCALE
    pl = torch.tensor([pf.size(1)], device=dev)
    sos_bp = signal.butter(4, [75.0 / (SR / 2), 9500.0 / (SR / 2)], btype="band", output="sos")

    readings = json.loads((HERE / "readings.json").read_text(encoding="utf-8"))
    args.out.mkdir(parents=True, exist_ok=True)
    report = []
    for r in readings:
        if args.only and r["slug"] not in args.only:
            continue
        spec = f"[{r['char']}={r['qieyun']}]"  # the tag itself emits the character
        reading = comp.lookup(r["char"], r["qieyun"])
        if reading is None or reading.desc != r["qieyun"]:
            raise SystemExit(f"{r['slug']}: {r['char']} has no Qieyun reading {r['qieyun']}")
        with torch.no_grad():
            items, dbg = comp.compile_clause(spec, metrical=True, rhyme_hold_w=args.hold)
            mel = sample_clean_zero_carrier(
                model=model, prompt_items=pit, target_items=items, t2i=t2i,
                prompt_features=pf, prompt_features_lens=pl, frames_per_100w=args.fp100,
                char0_boost_w=44, num_step=16, guidance_scale=1.0, t_shift=0.5, seed=args.seed,
            )
            w = vocos.decode_mel(mel.permute(0, 2, 1) / FEAT_SCALE)
        w = signal.sosfiltfilt(sos_bp, w).astype(np.float32)
        # keep the natural onset and let the vowel/coda ring out instead of cutting it off
        w = trim_edge_silence(w, rel_db=52.0, pre_ms=40, post_ms=140)
        w = safe_normalize(w, target_rms=0.06, max_peak=0.8)
        w = fade(w, SR, 8, 40)
        # 120 ms of leading silence: lets Bluetooth / sleeping audio outputs wake up before the syllable
        w = np.concatenate([np.zeros(int(0.12 * SR), np.float32), w, np.zeros(int(0.06 * SR), np.float32)])
        sf.write(str(args.out / f"{r['slug']}.wav"), w, SR)
        report.append((r["slug"], r["mc"], r["char"], r["qieyun"], round(len(w) / SR, 3), str(dbg)))
        print(f"{r['slug']:10s} {r['mc']:8s} {r['char']} {r['qieyun']:10s} {len(w) / SR:.2f}s  {dbg}", flush=True)
    (args.out / "render_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
