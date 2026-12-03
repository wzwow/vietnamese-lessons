# Daily Vietnamese lessons

Interactive Vietnamese lessons (neural-voice audio, slow mode, quiz, 🎤 say-it-back, vocab sidebar). Same format as `wzwow/japanese-lessons`.

**Mandarin first, English as support:** every phrase, word, example, dialogue line, quiz meaning and vocab entry shows a natural
simplified-Chinese (简体) meaning first, with the English underneath (smaller, grey). Notes, grammar, prompts and headings are
Chinese first with the English kept below. Sino-Vietnamese words get a boxed 汉字 hint from `hanzi.js` (e.g. điện thoại 电话).
Rules for the Chinese and the hints: `docs/chinese-conventions.md`.

**No personalization:** use generic sample names (Minh, Mai, Lan) and neutral topics; no real learner names, locations or job details.
View via githack (GitHub Pages is not used): `https://rawcdn.githack.com/wzwow/vietnamese-lessons/<commit-sha>/index.html`

## Adding the next lesson (N)
1. Copy `lessons/_template.html` (or the latest lesson) to `lessons/lesson-N.html`. Only edit the block between `/*DATA*/` and `/*END DATA*/`:
   - `META`: `stage` = phase (1–6, lessons 10p−9..10p), `lesson:N`, `total:60`, `review:true` on every 5th lesson (warm-up, recap `G`, quiz `Q` and speak-back `S` only; `P`/`D` empty), prev/next links.
   - `TITLE_ZH`/`TITLE`, `SUB_ZH`/`SUB`, `META.prevTitleZh`/`nextTitleZh` (Chinese titles of the linked lessons).
   - `P` 4–5 phrases `{jp: Vietnamese, ro: pronunciation guide, zh, en, parts:[[vi, guide, zh, en]], noteZh, note}`; `V` 5–6 sidebar vocab `[vi, guide, zh, en]`;
     `G` grammar `{patternZh, pattern, explainZh, explain, examples:[[vi, guide, zh, en]], mistakeZh, mistake}`; `DTITLE_ZH`/`DTITLE` and `D` dialogue `[speaker|"you", vi, guide, zh, en]`;
     `WARM` earlier phrases with `zh` + `en` copied from their lesson (`ref:"lesson-X:pI"` reuses audio; optional `ex:[vi, guide, zh, en, ref?]` example sentence → `xK.mp3` or the ref'd mp3);
     `Q` quiz with `promptZh` + `prompt` (meaning choices in Chinese in `choices`, the English in `choicesEn`); `S` speak-back with `promptZh` + `prompt`.
     An optional say-text for audio goes after `en` (index 4 in word/example arrays, index 5 in dialogue lines).
   - **Chinese:** every item needs a natural simplified-Chinese meaning, shown before the English. Follow `docs/chinese-conventions.md`
     (simplified only, natural not literal, names stay Minh/Mai/Lan, Mandarin comparisons only when accurate). If a new word is a
     well-established Sino-Vietnamese word, add its 汉字 hint to `hanzi.js` (when unsure, leave it out; never for native words).
   - Topic for lesson N comes from `plan.html`.
   - Pronunciation guides must follow `docs/guide-conventions.md` (reuse existing guides for known words).
2. Audio: `pip install edge-tts` then `python3 make_audio.py lessons/lesson-N.html` (female voice `vi-VN-HoaiMyNeural`; writes `lessons/audio/lesson-N/*.mp3`).
3. Add a line to `NAV` in `nav.js`, a card in `index.html`, set the previous lesson's `META.next`, and in `plan.html` bump `DONE` (in the progress card, mark the lesson ✅ with a link, move "next up"; the progress card has a Chinese line with the English repeated below it in `.en`).
   `NAV` lines have a Chinese `zh` title and an English `title`; the `index.html` card has a Chinese `tz` line above the English `t` line, then a Chinese `dz` gist (the phrase meanings), then the Vietnamese `d` teaser; in `plan.html` write the item as `中文 <span class="en">English</span>`.
   Then add the lesson's new words to `reference/vocabulary.html` (see *Vocabulary page* below) with their Chinese meaning: every `V` sidebar word and every `P` phrase card, plus any useful new word-breakdown `parts`. `npm run qa` fails if a sidebar word or phrase card is missing there.
4. Commit and push to `main`; the mp3s are pushed directly with `git` (no unpack Action in this repo: the box's gh token lacks the `workflow` scope needed to add one, and it isn't needed).
5. Share pinned URLs: `https://rawcdn.githack.com/wzwow/vietnamese-lessons/<new-sha>/lessons/lesson-N.html`.

Progress, quiz scores and warm-up ratings are stored in the browser's `localStorage` (keys `vl-*`).

## Word-order quiz & answer checking
Unlike Japanese, Vietnamese words are separated by spaces. Tapped `order` tiles are joined with a single space, and every check
(word order, speak-back scoring) goes through `norm()`: Unicode NFC, lower-case, punctuation removed (spaces before punctuation ignored),
whitespace collapsed, trimmed. Write each `order` question's `tiles` so that joining them with spaces gives `answer`
(punctuation may stay attached to a tile, e.g. `"Xin chào,"`). Speak-back scoring counts matching words.

## QA before publishing (mandatory)
Before every push:
1. `npm install` (once; installs Playwright) then `npm run qa` (serves the repo locally; or `node qa/qa.mjs <githack-base-url>` to test the live site; it clicks through githack's "External Content Notice" page).
   It checks, at mobile 390×844 and desktop: no console errors / failed requests, every phrase/word/vocab/grammar/dialogue/quiz/speak-back
   item has an mp3 that returns 200 `audio/mpeg`, every quiz answered correctly is marked Correct and reaches full marks, every wrong
   answer is rejected, word-order tiles display with single spaces, Reset clears, menu opens/closes, all links (nav, prev/next) resolve,
   no horizontal overflow or clipped text, NFC encoding, and no personal details.
   Mandarin-first guards: every phrase, word part, sidebar word, example, dialogue line, warm-up item, note, grammar text, quiz prompt,
   meaning choice, speak-back prompt, vocab entry and reference item has a non-empty Chinese meaning (simplified characters only), each
   page renders the Chinese before the English, search finds entries by Chinese, and every `hanzi.js` hint is well-formed and used.
2. **All checks must pass** (`QA: N passed, 0 failed`). Fix and rerun until clean.
3. Open and review the screenshots in `qa/screenshots/` (mobile and desktop: load, menu, quiz done, wrong answers) for visual glitches.
4. Content review by hand (the script can't judge this): Vietnamese spelling and tone marks, pronunciation guides, Chinese meanings
   (natural, accurate, simplified), any 汉字 hints and Mandarin comparisons, English meanings,
   regional notes (e.g. má = mother is Southern; North uses mẹ), and that every quiz `answer` index is actually right.
5. Only then commit and push, and check the githack URLs at the new sha return 200.

## Reference pages (`reference/`)

`reference/common-words.html` is a reference page (numbers, money, units, time, days, months, ordinals, question and quantity words) with a practice quiz. Edit only the `/*DATA*/ … /*END DATA*/` block (`SECTIONS` with a Chinese `zh` title, `items [vi, guide, zh, en, say?]`, `rulesZh` + `rules`, `examples [vi, guide, zh, en]`, and the quiz `Q` with `promptZh`), then regenerate audio with `python3 make_audio.py reference/common-words.html` (HoaiMy; files go to `reference/audio/<page>/` as `s{k}_i{j}`, `s{k}_e{j}`, `q{k}`). The script only uses edge-tts (HoaiMy); if it fails, wait and rerun. Never use gTTS. Add new reference pages to `nav.js` and `index.html`; `npm run qa` picks up every `reference/*.html` automatically. Every page has a **Hide guide** button that hides the pronunciation guides.

### Vocabulary page (`reference/vocabulary.html`)
Every word and phrase taught in the lessons, grouped by topic (or A–Z), with search (works with or without tone marks, and in Chinese or English), a topic jump menu, **Hide guide**, links back to the lesson where each entry was first taught, and a 10-question flashcard quiz drawn at random from the list. Edit only the `VOCAB` array in the `/*DATA*/` block; each entry is
`[topic, Vietnamese, guide, Chinese, English, kind (0 word / 1 phrase), lesson first taught, audio clip]`, e.g. `["food","cà phê","kah fay","咖啡","coffee",0,"lesson-8","lessons/audio/lesson-13/v0.mp3"]`.
Copy the Chinese from the lesson. Topics have a Chinese `zh` and an English `title`. The flashcard quiz asks for the Chinese meaning.
- **After each new lesson:** add its new words (all `V` items and `P` phrases; combined entries like `đắt / rẻ` are skipped) under the best `TOPICS` id. Skip words already listed. Add a topic to `TOPICS` only if none fits.
- Copy the guide exactly from the lesson. `lesson` is the first lesson that taught the word. If a new lesson's file isn't in `LESSONS` yet, add it.
- **Audio:** point `clip` at the lesson's own mp3 for that exact text (`v{k}` = sidebar word k, `p{i}` = phrase i, `p{i}_w{j}` = its word part j). Only if no lesson clip says exactly that text, generate `reference/audio/vocabulary/<slug>.mp3` with edge-tts `vi-VN-HoaiMyNeural` (rate `-10%` for words, `+0%` for phrases). Never use gTTS for this page: if edge-tts fails, wait and retry.
- `npm run qa` checks the page against the lesson sources: every lesson sidebar word and phrase card is present, guides match the lessons, each entry links to the lesson that first taught it, each clip exists and was made from that exact text, no duplicates, plus in the browser: all audio loads, search (incl. toneless and decomposed input), A–Z sort, jump menu, Hide guide, quiz answers, mobile layout.
