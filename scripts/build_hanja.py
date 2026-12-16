"""Build the compact Sino-Korean (漢字語) data files the site loads on demand.

Input: libhangul's data/hanja/hanja.txt and freq-hanjaeo.txt (LGPL-2.1,
https://github.com/libhangul/libhangul). Usage:

    python3 -I scripts/build_hanja.py <libhangul data/hanja dir> public/data

Output:
  ko-hanja-words.txt  "hangul<TAB>hanja" per line, most frequent first
  ko-hanja-chars.txt  "hanja<TAB>reading<TAB>訓音" per line
"""
import sys
from pathlib import Path

MAX_WORDS = 70_000
PER_WORD = 3


def cjk(ch: str) -> bool:
    c = ord(ch)
    return 0x3400 <= c <= 0x9FFF or 0xF900 <= c <= 0xFAFF


def hangul(ch: str) -> bool:
    return 0xAC00 <= ord(ch) <= 0xD7A3


def main(src: Path, out: Path) -> None:
    freq: dict[str, int] = {}
    for line in (src / "freq-hanjaeo.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("#") or ":" not in line:
            continue
        word, _, n = line.partition(":")
        if n.strip().isdigit():
            freq[word] = int(n)

    words: list[tuple[int, str, str]] = []
    chars: dict[str, tuple[str, str]] = {}
    for line in (src / "hanja.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("#") or line.count(":") < 2:
            continue
        ko, hj, note = line.split(":", 2)
        if len(ko) == 1 and len(hj) == 1 and hangul(ko) and cjk(hj):
            meaning = ", ".join(m.strip() for m in note.split(",")[:2] if m.strip())
            chars.setdefault(hj, (ko, meaning))
        elif len(ko) >= 2 and len(ko) == len(hj) and all(map(hangul, ko)) and all(map(cjk, hj)) and hj in freq:
            words.append((freq[hj], ko, hj))

    # drop 사이시옷 spellings (문젯거리 → 문젯/問題): a syllable ending in ㅅ whose hanja reads without it
    def sai(ko: str, hj: str) -> bool:
        return any((ord(k) - 0xAC00) % 28 == 19 and h in chars and (ord(chars[h][0]) - 0xAC00) % 28 == 0
                   for k, h in zip(ko, hj))

    words = [w for w in words if not sai(w[1], w[2])]
    words.sort(key=lambda w: -w[0])
    seen: dict[str, int] = {}
    kept: list[tuple[str, str]] = []
    for _, ko, hj in words:
        if seen.get(ko, 0) >= PER_WORD:
            continue
        seen[ko] = seen.get(ko, 0) + 1
        kept.append((ko, hj))
        if len(kept) >= MAX_WORDS:
            break

    used = {c for _, hj in kept for c in hj}
    out.mkdir(parents=True, exist_ok=True)
    (out / "ko-hanja-words.txt").write_text("".join(f"{ko}\t{hj}\n" for ko, hj in kept), encoding="utf-8")
    (out / "ko-hanja-chars.txt").write_text(
        "".join(f"{c}\t{chars[c][0]}\t{chars[c][1]}\n" for c in sorted(used) if c in chars), encoding="utf-8")
    print(f"{len(kept)} words, {sum(1 for c in used if c in chars)} chars")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
