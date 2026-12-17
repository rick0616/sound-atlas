#!/usr/bin/env bash
# Encode the WAVs from render_mc_clips.py into the shipped 24 kHz mono MP3s.
# Usage: scripts/mc-audio/encode_mp3.sh <wav-dir> [out-dir=public/audio/mc]
set -euo pipefail
src=${1:?wav dir}
out=${2:-public/audio/mc}
mkdir -p "$out"
for f in "$src"/*.wav; do
  ffmpeg -hide_banner -loglevel error -y -i "$f" -ac 1 -ar 24000 -codec:a libmp3lame -b:a 64k \
    -map_metadata -1 -id3v2_version 0 "$out/$(basename "${f%.wav}").mp3"
done
echo "encoded $(ls "$src"/*.wav | wc -l) clips into $out"
