# Chinese (Mandarin-first) conventions

The lessons teach Vietnamese **through Mandarin**, with English as support. Every page shows the simplified-Chinese meaning
first and the English underneath, smaller and grey. Follow this sheet for every new lesson, review and vocabulary entry
(pronunciation guides still follow `docs/guide-conventions.md`).

## Where Chinese goes (data fields)
| Item | Chinese field | English field |
|---|---|---|
| Lesson title / subtitle / dialogue scene | `TITLE_ZH`, `SUB_ZH`, `DTITLE_ZH` | `TITLE`, `SUB`, `DTITLE` |
| prev/next link titles | `META.prevTitleZh`, `META.nextTitleZh` | `META.prevTitle`, `META.nextTitle` |
| Warm-up item | `zh` | `en`; example `ex:[vi, guide, zh, en, ref?]` |
| Phrase card | `zh`, `noteZh` | `en`, `note` |
| Word part / sidebar word / grammar example | `[vi, guide, zh, en, say?]` | |
| Grammar | `patternZh`, `explainZh`, `mistakeZh` | `pattern`, `explain`, `mistake` |
| Dialogue line | `[speaker, vi, guide, zh, en, say?]` | |
| Quiz | `promptZh`; meaning choices in Chinese in `choices`, English in `choicesEn` | `prompt` |
| Speak-back | `promptZh` | `prompt` |
| Vocabulary page entry | `[topic, vi, guide, zh, en, kind, lesson, clip]`; topic `zh` | |
| Common-words page | section `zh`, items `[vi, guide, zh, en, say?]`, `rulesZh`, examples `[vi, guide, zh, en]` | |

`npm run qa` fails if any of these Chinese fields is missing or empty, if a traditional character slips in, or if a page renders
English before Chinese.

## Writing the Chinese
- **Simplified characters only** (简体), standard Mainland usage and punctuation: full-width `，。？！：（）“”`.
- Translate the **meaning naturally**, not word for word: “Bớt được không?” = 能便宜点吗？, “Hẹn gặp lại!” = 再见！,
  “Tính tiền giúp tôi.” = 请帮我结账。, “Mất bao lâu?” = 要多久？
- Keep the same tone as the Vietnamese: polite requests with `请…`, casual lines casual.
- Names stay in Vietnamese spelling with a space around them: 我是 Minh。 (Minh, Mai, Lan; generic names only).
- Word glosses are short dictionary meanings: `thích` = 喜欢, `ly` = 杯（饮料）. Use `（…）` for usage notes:
  `quá` = 太 / 真（放在形容词后）. Function words get a role in brackets: `không` (question word) = （疑问词，相当于“吗”）.
- Numbers: keep the digits and add Chinese numerals: `15 十五`, `250,000（二十五万）`.
- Pronoun parentheses: “(to an older man)” = （对年长男性）, “(younger person to an older woman)” = （年轻者对年长女性说）.
- Vietnamese words inside Chinese text stay in Vietnamese with tone marks (bold where the English uses `<b>`).
- Notes and grammar: Chinese first, written for a Chinese speaker; the English version stays as it was underneath.

## Mandarin comparisons (only when accurate and useful)
Helpful, already used:
- Word order is often the same as Chinese: no verb conjugation, question words stay where the answer goes (像汉语),
  number + classifier + noun (`hai cái` 两个, `ba con chó` 三只狗).
- Word order that is **opposite** to Chinese (point it out): `này` after the noun (`món này` 这道菜), part of day after the time
  (`bảy giờ sáng` 早上七点), date day → month (`ngày 15 tháng 8` 八月十五号), place after the verb (`làm việc ở công ty` 在公司工作),
  “my” after the noun (`bạn tôi` 我的朋友).
- Weekdays: `thứ Hai` = 星期一 (the Vietnamese number is one higher than the Chinese weekday number: thứ Ba = 星期二).
- Big numbers go in thousands (no 万): `mười nghìn` = 一万, `một trăm nghìn` = 十万.
- Sounds: `kh` ≈ pinyin h; `c/k/q` unaspirated ≈ pinyin g; `th` aspirated ≈ pinyin t; Northern `tr/ch` ≈ unaspirated (pinyin j/zh);
  `ơ` ≈ the e of 饿; Northern `d/gi/r` = English z (not pinyin z).
- Tones (approximate only, say so): sắc ≈ 第二声, hỏi ≈ the dip of 第三声, ngang ≈ a lower 第一声, huyền = low falling.
Don't add a comparison you are not sure of.

## 汉字 hints (`hanzi.js`)
Sino-Vietnamese (Hán-Việt) words get a small boxed hint with their source characters (e.g. `điện thoại` 电话, `học` 学,
`Chủ nhật` 主日). Hints live in one shared map, `HAN` in `hanzi.js`, and appear automatically on word parts, sidebar words,
the vocabulary page and the common-words page.
- Add a hint **only when the etymology is well established**. When unsure, leave it out. Never add native Vietnamese words.
- Value = simplified characters, one per syllable. If only part of a compound is Sino-Vietnamese, write that part, a space,
  then its characters: `"nhà vệ sinh": "vệ sinh 卫生"`.
- A word with two unrelated meanings gets a qualified key: `"đường@sugar": "糖"` (đường = road has no hint).
- `npm run qa` checks the character count per syllable, simplified characters, and that every hint is used by some word.

Deliberately left out (uncertain or debated etymology): thích (適?), chị (姊?), được (得?), giờ (時?), nghìn (千?), trăm, phút,
tài xế, phở, bên (邊?), đồng (銅?), cái (個?). Add them only with a reliable source.
Personal names (Minh, Mai, Lan) get no hint: a name's characters depend on the person.
Some Sino-Vietnamese words were coined or popularised via Japanese (bác sĩ 博士, điện thoại 电话, nhà vệ sinh 卫生). The hint shows the written source only; the modern Chinese meaning can differ (bác sĩ = doctor, but Mandarin 博士 = PhD), and the page legend says so.
Hints were re-checked against Wiktionary's Vietnamese etymologies (Dec 2026): every hint key (or its Sino-Vietnamese syllable, for compounds) is listed there as Sino-Vietnamese. giờ (時) and lỗi (纇) are also listed there but are nativised doublets, so they stay out until someone wants them.
