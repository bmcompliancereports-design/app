# Design tokens, Seven Ways

Values as built in `public/seven/seven.css`, `rest.css`, `studio.css` and `registry.js`.

| Token | Value | Used for |
|---|---|---|
| `--carbon` | #111110 | Text, closing page |
| `--ivory` | #F5F0E6 | Paper, text on dark |
| `--red` | #E34224 | Numbers, opened words, selection |
| Red for words on ivory | #C9341A, #B92F16 | Darker, easier to read |

**Grounds:** cloth #101A33 and #141D38, mist #C3D0D4 and #C9D5D8, lacquer #0A2018, sun #D93A14 and #E0461F, garden #050505, narra #1C0D08, stone #3B3A39, paper #ECE5D8.

| Type | Phone | Wide |
|---|---|---|
| Opening headline, Bodoni 500 | 17.4vw / .88 | min(9.3vw, 17vh) / .9 |
| Verb | clamp(96px, 30vw, 150px) / .82 | min(20vw, 38vh). Framed works 11 to 12.4vw |
| Section headline | 10.7 to 14.4vw / .92 | 6.1 to 9vw |
| Prices, Essential and Bespoke | clamp(50px, 15.4vw, 76px) | min(7vw, 13.4vh) |
| Price, Signature | clamp(66px, 21vw, 104px) | min(10vw, 19vh) |
| Item title | 23 to 28px | 29 to 44px |
| Body, Inter | 16px / 1.5 | same |
| Smallest | 14px | same |

**Side margin:** 22px on phones, 4.2vw wide. **Layout change:** landscape and at least 521px tall.

**Framed shadow:** `0 2px 3px #0003, 0 34px 54px -22px #1a1208aa`.

**Motion:** `cubic-bezier(.16,1,.3,1)` for paper, `cubic-bezier(.22,1,.36,1)` for small parts. Gestures follow a damped spring with no bounce.
