# Data

`ko-hanja-words.txt` and `ko-hanja-chars.txt` are derived from libhangul's hanja
data (`data/hanja/hanja.txt`, `freq-hanjaeo.txt`), https://github.com/libhangul/libhangul,
licensed under LGPL-2.1. Regenerate with `scripts/build_hanja.py`.

`ja-accent.tsv` (reading, written form(s) separated by `|`, accent number(s), part of
speech) is derived from UniDic 2.1.2 as packaged in unidic-lite
(https://pypi.org/project/unidic-lite/), © The UniDic Consortium, used under the
BSD license (UniDic is GPL/LGPL/BSD triple-licensed); see `ja-accent.LICENSE.txt`.
Regenerate with `pip install unidic-lite` and `python3 scripts/build_ja_accent.py`.
