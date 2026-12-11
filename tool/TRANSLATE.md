# Translation brief (all languages)

Source: assets/content/en.json = list of chapters {part,title,page,words,blocks:[{t,x,r?}]}; chapter index = list position (0-based).
For each assigned chapter write ONE file tool/<lang>/<index>.json (create the folder if missing):
{"title": "<translated title>", "blocks": [ ...exactly the same number of blocks, same order, same "t"... ]}
Each block = {"t": same type, "x": translation of the English "x", "r": same reference string if the English block has "r"}.
Never merge, split, drop or add blocks. Types: p paragraph, h heading, li list item (keep leading '1.' numbering), verse (Quran), hadith, credit.
Translate verses and hadith naturally too (user decision) but keep "r" references/sources unchanged. Blocks that are only a URL, or only a bare citation, stay unchanged; bibliography-like lines may keep English titles.
Keep digits Western (1,2,3), Quran references like 112:1-4, URLs, footnote markers like [1]. Do not add, explain, soften or omit content. The English has small extraction flaws (split sentences, stray characters like the replacement glyph, glued words): translate each block as given.
Output valid UTF-8 JSON (escape inner double quotes as \" or use curly quotes). Write files with the Write tool, then run: python tool/check_tr.py <lang> <indices...> and fix any BAD.
Final reply: ONE line: files written + passages you were unsure about.

## Hindi (hi)
Clear, respectful, modern Hindi (Devanagari) for general readers, plain vocabulary (not heavily Sanskritised or Persianised). Terms: अल्लाह, कुरआन, इस्लाम, मुसलमान, पैग़म्बर मुहम्मद (सल्ल.) — 'peace be upon him' as (सल्ल.), नमाज़, ज़कात, रोज़ा, हज, जिहाद, शरीअत. Bible names in Bible form when the passage is about the Bible.

## Urdu (ur)
Clear, respectful, modern standard Urdu (Arabic script, RTL) not overly Persianised. Terms: اللہ, قرآن, اسلام, مسلمان, نبی کریم محمد (صلی اللہ علیہ وسلم) — spell the blessing out in letters, never the single ﷺ glyph — نماز, زکوٰۃ, روزہ, حج, جہاد, شریعت. Urdu punctuation (۔ ، ؟). Keep Western digits.

## Malayalam (ml)
Clear, respectful modern Malayalam for general readers. Terms: അല്ലാഹു, ഖുർആൻ, ഇസ്‌ലാം, മുസ്‌ലിം, പ്രവാചകൻ മുഹമ്മദ് (സ) — 'peace be upon him' as (സ) consistently, നമസ്കാരം, സകാത്ത്, നോമ്പ്, ഹജ്ജ്. Keep Quranic/Islamic names in Islamic form (ഇബ്രാഹിം, മൂസ, ഈസ) except in Bible-specific passages.
