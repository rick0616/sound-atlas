# Data

`ko-hanja-words.txt` and `ko-hanja-chars.txt` are derived from libhangul's hanja
data (`data/hanja/hanja.txt`, `freq-hanjaeo.txt`), https://github.com/libhangul/libhangul,
licensed under LGPL-2.1. Regenerate with `scripts/build_hanja.py`.

`ja-accent.tsv` (reading, written form(s) separated by `|`, accent number(s), part of
speech) is derived from UniDic 2.1.2 as packaged in unidic-lite
(https://pypi.org/project/unidic-lite/), © The UniDic Consortium, used under the
BSD license (UniDic is GPL/LGPL/BSD triple-licensed); see `ja-accent.LICENSE.txt`.
Regenerate with `pip install unidic-lite` and `python3 scripts/build_ja_accent.py`.

`ja-dict.tsv` (about 38,000 common words: written forms, readings, part of speech,
English glosses, word origin 和語／漢語／外來語／混種語, loanword source, common and
usually-kana flags) and `ja-kanji.tsv` (about 4,600 kanji: on and kun readings,
English meanings, Korean readings, and the traditional form Korean writes) are derived
from JMdict and KANJIDIC2, © the Electronic Dictionary Research and Development
Group, used under the Creative Commons Attribution-ShareAlike 4.0 license
(https://www.edrdg.org/edrdg/licence.html); see `ja-dict.LICENSE.txt`. These two
files are released under the same license. Word origin comes from UniDic (as for
`ja-accent.tsv`); Korean readings and forms also use `ko-hanja-chars.txt` above and a
few variant pairs from OpenCC's `JPVariants.txt` (Apache-2.0,
https://github.com/BYVoid/OpenCC). Regenerate with `scripts/build_ja_dict.py` (its
docstring lists the inputs).

The Japanese tokenizer is kuromoji.js (Apache-2.0, https://github.com/takuyaa/kuromoji.js)
with its mecab-ipadic dictionary (© Nara Institute of Science and Technology). The
build copies the dictionary from `node_modules/kuromoji/dict` to `kuromoji/` next to
the site, with kuromoji's `NOTICE.md` (the IPADIC license) and `LICENSE-2.0.txt`.

`de-dict.tsv` (about 32,000 frequent German lemmas: part of speech, gender, genitive and
plural, principal parts, comparison, IPA, English senses, first sentence of the
etymology, flags such as n-Deklination and separable, frequency rank, the pieces the
etymology says the word is built from) and `de-forms.tsv`
(inflected form → dictionary form, for the forms the frequency list has) are derived
from the German entries of English Wiktionary as extracted by Wiktextract
(https://kaikki.org/dictionary/German/, © Wiktionary contributors, CC BY-SA 4.0) and
the OpenSubtitles 2018 frequency list of FrequencyWords
(https://github.com/hermitdave/FrequencyWords, CC BY-SA 4.0); see
`de-dict.LICENSE.txt`. These two files are released under CC BY-SA 4.0. Regenerate with
`scripts/build_de_dict.py` (its docstring lists the inputs).

`de-more.tsv` (Chinese meaning, near-synonyms and frequency for the lemmas of
`de-dict.tsv`) and `de-site.tsv` (near-synonyms and frequency of the words in the site's own
lists) are derived from the German, Chinese and English Wiktionary as extracted by
Wiktextract (https://kaikki.org/, © Wiktionary contributors, CC BY-SA 4.0), with
characters converted by OpenCC (https://github.com/BYVoid/OpenCC, Apache-2.0). They are
released under CC BY-SA 4.0, see `de-dict.LICENSE.txt`, and have not been proofread.
The last two columns, made by `scripts/build_de_freq.py`, are the number of tagesschau.de
reports a word is in, out of 21,847 of 2018–2023
(https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023; counts only, no text), and its
rank in the FrequencyWords list of film subtitles.
Regenerate with `scripts/build_de_more.py` (its docstring lists the inputs).

`de-audio.tsv` (word, directory, and the file name when it is not `De-<word>.ogg`) lists the
recordings by people on Wikimedia Commons for about 47,000 of the words in `de-dict.tsv` and
`de-forms.tsv`, as named in the English Wiktionary (via https://kaikki.org/dictionary/German/,
CC BY-SA 4.0). It holds no sound: the site plays the files from Commons and links to their
pages, which name the author and licence of each. Regenerate with `scripts/build_de_audio.py`.

`ja-audio.tsv` (word, reading) lists about 1,300 recordings of Japanese words by Tofugu and WaniKani
(https://github.com/tofugu/japanese-vocabulary-pronunciation-audio, CC BY-SA 4.0), those of the speaker with
a Tokyo accent. It holds no sound: the site plays the files from there. Regenerate with `scripts/build_ja_audio.py`.

`de-examples.tsv` (one sentence each for about 26,500 lemmas of `de-dict.tsv`: lemma, part of
speech, sentence, Chinese or else English translation, number of the sentence in Tatoeba) is
from Tatoeba (https://tatoeba.org, CC BY 2.0 FR; the authors are on the page of each sentence,
https://tatoeba.org/sentences/show/<number>). Sentences without number and translation are from
the German Wiktionary (CC BY-SA 4.0); those without number but with a translation were written
for this site (`scripts/de_examples.txt`). Regenerate with `scripts/build_de_examples.py`.

`de-fugen.tsv` (what about 3,800 German nouns put after them as the first word of a compound: noun, `i` if it is
also a verb, then link:number of compounds:examples) is counted from the compounds of `de-dict.tsv` and the words
of the tagesschau.de reports named above (words and counts only, no text). CC BY-SA 4.0, see `de-dict.LICENSE.txt`.
Regenerate with `scripts/build_de_fugen.py` (its docstring says how to read it).
