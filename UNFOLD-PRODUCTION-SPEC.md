# G. Studio Unfold: Production Spec

Generated from `assets.mjs` and `shots.mjs`, the same files the build runs, so every number here is the number that renders.

**Sources:** the Technical Decomposition (coordinates and locks) and the Unfold Commercial Brief v2 (cards, copy, art direction). The brief is not in this folder; its copy is already in the build. Where they differ, the decomposition wins on numbers and the brief wins on words.

## Master prompt for Claude Code

```text
You are building the G. Studio Unfold campaign from this folder. UNFOLD-PRODUCTION-SPEC.md, assets.mjs and shots.mjs are locked.
1. npm run setup          (Playwright, Chromium, sharp; FFmpeg must be installed)
2. node capture.mjs       (24 live states; every line must say ok)
3. node record.mjs        (final/launch-02.mp4)
4. node build.mjs         (2x masters, 1080 finals, contact sheets, preflight)
5. Open proof/contact-*.png and proof/preflight.md. Report every FAIL and FLAG. Do not hide or reword them.
Never invent a card, line of copy, colour or coordinate. Never submit a form on a live suite. Never publish.
Type is Georgia, or the bundled Gelasio when Georgia is not installed. Both are approved. Use one computer for the whole set.
```

## Conflicts inside the decomposition, and the ruling used

| # | Conflict | Ruling |
|---|---|---|
| 1 | Micro type is locked at 22–24px on the master (11–12px delivered), but preflight must flag anything under 14px | Kept at 24px. Preflight reports it as WARN. Setting `MONO = 28` in `build.mjs` clears it |
| 2 | “Three taps to open your letter” and “One. Two. Three.” but the live seal opens on one press | Replaced with “Break the seal to open your letter.” and “Break the seal.” |
| 3 | Vermilion verbs on dark or red covers fall under 3:1 | Vermilion where it reaches 3:1, otherwise italic in paper |
| 4 | Contrast must pass 4.5:1, but vermilion on paper or obsidian cannot | 4.5:1 for body and micro type. 3:1 for headlines, which are 48px or larger when delivered |
| 5 | Launch 02 is 4:5 inside a square carousel | Kept at 1080×1350 with all action in the centre square, so a square crop is safe |
| 6 | The base URL is the hub. The gestures live on seven separate suite sites | Capture uses each suite’s own link, taken from the hub |
| 7 | Demo guest is Ninang Cora, 3 seats, but the hub links Piedra with Tita Cora, 2 seats | Capture passes Ninang Cora and 3 seats to Piedra |
| 8 | Carousel B was on HOLD until the host view is verified | Verified. In Habí's preview mode Cora replies for 2 of her 3 seats and the Host Desk shows “Ninang Cora / Coming, 2 seats”. Preview replies are never sent |
| 9 | The brief says Amalfi is “press and hold”. The live button opens on one press and reads “Roll the film” | C-02 shows the real button. Pairing 04 now reads “Turn the dial. Roll the film.”, the brief’s own Amalfi line |
| 10 | Pairing 02 should fill the frame with doors, but a 420px dial makes the cover 1748px wide | The 420px radius is kept. The doors bleed top, right and bottom; obsidian fills the left 414px |
| 11 | D-04 asks for an original sketch or process photograph | None supplied, so the card is set in type only. If Bons sends one, it goes in X 84-2076, Y 420-1400. Never generate one |
| 12 | The brief says Launch 02 already exists. The finished teaser found in the repo is an “Opening soon” film, not the product demo | `record.mjs` films the real opening, details and reply. The brief also asks for the gallery: see the handoff |

Where the decomposition gives a rule but no number (for example, poster crop positions), the value comes from measured points in the cover masters and is fixed in the coordinate block.

## Tokens (`html/tokens.css`)

```css
:root{--obsidian:#080707;--charcoal:#141210;--paper:#F1EDE5;--vermilion:#DB2E29}
.canvas{position:relative;overflow:hidden;color:var(--paper)}  .canvas>*{position:absolute}
.grain{inset:0;opacity:.025}            /* designed surfaces only: it sits under every photo and screen */
.headline{font:400 112px/1.08 Georgia,serif;letter-spacing:-.02em}   /* size set per asset, 96-140 */
.headline i{font-style:italic;color:var(--em,var(--vermilion))}
.body{font:400 48px/1.35 Georgia,serif}
.mono{font:400 24px/1.2 'IBM Plex Mono',monospace;letter-spacing:.04em}
```

## Measured anchors (source pixels in `covers/`)

| Cover | Size | Anchor |
|---|---|---|
| Habí | 1817×2272 | knot 908, 1134 |
| Escolta | 1752×2336 | dial centre 877, 1169, radius 421 |
| Amalfi | 2336×1752 | canopy centre 1735, 695, radius 468 |
| Hamog | 2336×1752 | Taal island 1160, 950 |
| Hardin | 1752×2336 | garland X 876 |
| Intramuros | 1752×2336 | door seam X 885 |
| Piedra | 1752×2336 | seal centre 875, 1551, radius 146 |

The 40% thread pull is exact: the live page computes `pull = drag / 200 × 0.9`, so 89 css px gives 0.40.

---

## 1. Launch carousel: “Seven ways in.”

### launch-01: Seven ways in.

**1. Prompt**

```text
Build launch-01 at 2160x2160 from html/launch-01.html exactly as written. Sources: covers/escolta.jpg, covers/amalfi.jpg, covers/hamog.jpg, covers/hardin.jpg, covers/intramuros.jpg, covers/piedra.jpg, covers/habi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs launch-01
Output: masters/launch-01.png, then Lanczos to final/launch-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip sh" style="left:-80px;top:715px;width:660px;height:930px;transform:rotate(-13deg)"><img src="../covers/escolta.jpg" style="left:-90.8px;top:-2.6px;width:700.8px;height:934.4px" alt=""></div>
<div class="clip sh" style="left:1605px;top:770px;width:640px;height:820px;transform:rotate(13deg)"><img src="../covers/amalfi.jpg" style="left:-500.45px;top:23.35px;width:1097.92px;height:823.44px" alt=""></div>
<div class="clip sh" style="left:396px;top:660px;width:620px;height:940px;transform:rotate(-8deg)"><img src="../covers/hamog.jpg" style="left:-507.4px;top:-73px;width:1261.44px;height:946.08px" alt=""></div>
<div class="clip sh" style="left:1040px;top:650px;width:640px;height:960px;transform:rotate(8deg)"><img src="../covers/hardin.jpg" style="left:204.08px;top:-35.6px;width:735.84px;height:981.12px" alt=""></div>
<div class="clip sh" style="left:620px;top:600px;width:600px;height:980px;transform:rotate(-4deg)"><img src="../covers/intramuros.jpg" style="left:-298.55px;top:-36px;width:753.36px;height:1004.48px" alt=""></div>
<div class="clip sh" style="left:920px;top:600px;width:620px;height:980px;transform:rotate(4deg)"><img src="../covers/piedra.jpg" style="left:87px;top:-156.52px;width:911.04px;height:1214.72px" alt=""></div>
<div class="clip sh" style="left:780px;top:420px;width:600px;height:1200px"><img src="../covers/habi.jpg" style="left:-262.96px;top:-143.08px;width:1126.54px;height:1408.64px" alt=""></div>
<div class="t headline" style="left:84px;top:120px;width:1992px;font-size:120px">Seven ways <i>in.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">01 / SEVEN WAYS IN</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-mobile-2x
```

- `habi-mobile-2x` (state reference, not placed in the artwork): loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- Headline inside X 84–2076, Y 120–280
- Habí cord centreline at Y=980
- All seven gestures visible and uncropped

### launch-02: 15 s MP4

**1. Prompt**

```text
Run `node record.mjs`. It records the live Habí page on a frame-stepped clock and writes final/launch-02.mp4.
Do not add captions, music, device frames or transitions. Fail the job if the script lists any text under 48 px.
```

**2. Coordinates**

```text
Canvas 1080x1350 | viewport 336x420 css | DPR 1080/336 | safe square X 0-1080, Y 135-1215
Frames: 0-44 hold | 45-105 pull 89 css px (40%) | 106-124 hold | 125 release | 285-500 weave to first name | 570 cut to where and when | 715 cut to reply | 790 “I will be there” | 899 end
```

**3. Capture**

```bash
node record.mjs
```

URL: `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`. Waits for `document.fonts.ready` plus 3 s. Studio promo bar hidden.

**4. Continuity**

- 1080×1350, 60 fps, 15 s; UI text ≥48px in the centre 1080×1080

### launch-03: Push. Pull. Wipe. Break.

**1. Prompt**

```text
Build launch-03 at 2160x2160 from html/launch-03.html exactly as written. Sources: covers/intramuros.jpg, covers/hamog.jpg, captures/piedra-broken-mobile-2x.png, covers/habi-cord.webp.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs launch-03
Output: masters/launch-03.png, then Lanczos to final/launch-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:130px;top:520px;width:860px;height:1240px"><img src="../covers/intramuros.jpg" style="left:-154.1px;top:-182px;width:1156.32px;height:1541.76px" alt=""></div>
<div class="clip sh" style="left:900px;top:420px;width:1176px;height:760px"><img src="../covers/hamog.jpg" style="left:-119.2px;top:-249px;width:1448.32px;height:1086.24px" alt=""></div>
<div class="clip sh" style="left:1190px;top:900px;width:640px;height:1140px"><img src="../captures/piedra-broken-mobile-2x.png" style="left:0px;top:0px;width:639.6px;height:1384.16px" alt=""></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2160px"><img src="../covers/habi-cord.webp" style="left:0.59px;top:645.95px;width:2160px;height:836.9px" alt=""></div>
<div class="t headline" style="left:84px;top:120px;width:1992px;font-size:120px;color:var(--obsidian)">Push. <i>Pull.</i> Wipe. Break.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;color:var(--obsidian)">03 / SEVEN WAYS IN</div>
</div>
```

**3. Capture**

```bash
node capture.mjs piedra-broken-mobile-2x
```

- `piedra-broken-mobile-2x`: seal broken by one press. `https://casa-de-piedra-nine.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#seal` → `tick` 6

**4. Continuity**

- Habí cord centreline at Y=980
- Match cut: cord Y equals Launch 01
- Back to front: Intramuros, Hamog, opened Piedra, cord

### launch-04: Roll. Turn. Part.

**1. Prompt**

```text
Build launch-04 at 2160x2160 from html/launch-04.html exactly as written. Sources: covers/hardin.jpg, covers/amalfi.jpg, covers/escolta.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs launch-04
Output: masters/launch-04.png, then Lanczos to final/launch-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip sh" style="left:1600px;top:520px;width:760px;height:1260px;transform:rotate(-12deg)"><img src="../covers/hardin.jpg" style="left:-365.8px;top:-304px;width:1401.6px;height:1868.8px" alt=""></div>
<div class="clip sh" style="left:640px;top:440px;width:1090px;height:1290px"><img src="../covers/amalfi.jpg" style="left:-553.9px;top:-4.3px;width:1728.64px;height:1296.48px" alt=""></div>
<div class="clip sh" style="left:44px;top:620px;width:920px;height:1240px;transform:rotate(12deg)"><img src="../covers/escolta.jpg" style="left:-414.92px;top:-546.22px;width:1747.84px;height:2330.45px" alt=""></div>
<div class="t headline" style="left:84px;top:120px;width:1992px;font-size:120px"><i>Roll.</i> Turn. Part.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">04 / SEVEN WAYS IN</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x escolta-turned-mobile-2x hardin-parting-mobile-2x
```

- `amalfi-mobile-2x` (state reference, not placed in the artwork): film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000
- `escolta-turned-mobile-2x` (state reference, not placed in the artwork): doors open, inner dial turned once, walking couple. `https://escolta-nocturne-dial.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `#knob` → `wait` 5000 → `close` `#b-x` → `freeze` → `path` [[0.88,0.84],[0.12,0.8]] 64 → `up` → `tick` 60 → `close` `#b-x` → `tick` 40
- `hardin-parting-mobile-2x` (state reference, not placed in the artwork): flowers parting. `https://hardin-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#openQuiet` → `tick` 24

**4. Continuity**

- Dial radius 420px
- Amalfi upright, Escolta +12°, Hardin −12°

### launch-05: The first name on it might be yours.

**1. Prompt**

```text
Build launch-05 at 2160x2160 from html/launch-05.html exactly as written. Sources: captures/amalfi-desktop-2x.png, captures/habi-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs launch-05
Output: masters/launch-05.png, then Lanczos to final/launch-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:84.18px;top:1080px;width:1300px;height:812.5px"><img src="../captures/amalfi-desktop-2x.png" style="left:0px;top:0px;width:1300px;height:812.5px" alt=""></div>
<div class="clip sh" style="left:1228.18px;top:-7.84px;width:743.64px;height:1609.32px"><img src="../captures/habi-mobile-2x.png" style="left:0px;top:0px;width:743.64px;height:1609.32px" alt=""></div>
<div class="t headline" style="left:84px;top:120px;width:1080px;font-size:140px;color:var(--obsidian)">The first name on it might be <i>yours.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;color:var(--obsidian)">05 / SEVEN WAYS IN</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-desktop-2x habi-mobile-2x
```

- `amalfi-desktop-2x`: film rolled. `https://amalfi-beach-club.vercel.app/?demo=clean`, 1440×900 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000
- `habi-mobile-2x`: loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- “Ninang Cora / 3 seats” inside X 1280–1920, Y 1100–1280
- Phone overlaps 12% of the desktop width (156 of 1300px)

### launch-06: G. Studio Unfold. Comment “UNFOLD”.

**1. Prompt**

```text
Build launch-06 at 2160x2160 from html/launch-06.html exactly as written. Sources: type only.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs launch-06
Output: masters/launch-06.png, then Lanczos to final/launch-06.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div style="left:1040px;top:760px;width:80px;height:80px;background:var(--vermilion)"></div>
<div class="t headline" style="left:84px;top:920px;width:1992px;font-size:140px;text-align:center">G. Studio Unfold.</div>
<div class="t body" style="left:84px;top:1120px;width:1992px;font-size:48px;text-align:center">Comment “UNFOLD”.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;text-align:center">COMMENT UNFOLD</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Vermilion square 80×80


---

## 2. Carousel A: “The first name they see.”

### a-01: Whose name comes first on a wedding invitation?

**1. Prompt**

```text
Build a-01 at 2160x2160 from html/a-01.html exactly as written. Sources: covers/habi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-01
Output: masters/a-01.png, then Lanczos to final/a-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2160px"><img src="../covers/habi.jpg" style="left:0.2px;top:-1117.9px;width:3361.45px;height:4203.2px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1400px;font-size:140px;--em:var(--paper)">Whose name comes <i>first</i> on a wedding invitation?</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">01 / THE FIRST NAME THEY SEE</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-mobile-2x
```

- `habi-mobile-2x` (state reference, not placed in the artwork): loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- Habí cord centreline at Y=980
- Knot centre at X=1680
- Match cut to A-03 on cord Y

### a-02: Reserved for Ninang Cora

**1. Prompt**

```text
Build a-02 at 2160x2160 from html/a-02.html exactly as written. Sources: captures/habi-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-02
Output: masters/a-02.png, then Lanczos to final/a-02.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:1709.12px"><img src="../captures/habi-desktop-2x.png" style="left:-971.28px;top:-854.99px;width:4102.56px;height:2564.1px" alt=""></div>
<div class="t headline" style="left:84px;top:1800px;width:1992px;font-size:112px">In this one, it’s <i>Ninang Cora’s.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">02 / THE FIRST NAME THEY SEE</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-desktop-2x habi-mobile-2x
```

- `habi-desktop-2x`: loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: none
- `habi-mobile-2x` (state reference, not placed in the artwork): loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- “Reserved for” to “3 seats” inside Y 900–1200

### a-03: Pull the thread.

**1. Prompt**

```text
Build a-03 at 2160x2160 from html/a-03.html exactly as written. Sources: captures/habi-pull40-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-03
Output: masters/a-03.png, then Lanczos to final/a-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2160px"><img src="../captures/habi-pull40-desktop-2x.png" style="left:-1080px;top:-370px;width:4320px;height:2700px" alt=""></div>
<div class="t headline" style="left:84px;top:1180px;width:640px;font-size:140px">Pull the thread.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-pull40-desktop-2x habi-pull40-mobile-2x
```

- `habi-pull40-desktop-2x`: thread pulled 40% (89 px drag). `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `freeze` → `down` `#open` → `moveBy` 0 89 → `tick` 2
- `habi-pull40-mobile-2x` (state reference, not placed in the artwork): thread pulled 40% (89 px drag; pull = 89/200*0.9). `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `down` `#open` → `moveBy` 0 89 → `tick` 2

**4. Continuity**

- Habí cord centreline at Y=980
- Knot centre at X=1080
- Match cut from A-01: knot X travels 1680 → 1080, Y never moves
- Bow is at the product’s own 40% pull

### a-04: Then the couple’s names appear.

**1. Prompt**

```text
Build a-04 at 2160x2160 from html/a-04.html exactly as written. Sources: captures/habi-name-tala-desktop-2x.png, captures/habi-name-elias-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-04
Output: masters/a-04.png, then Lanczos to final/a-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:1080px"><img src="../captures/habi-name-tala-desktop-2x.png" style="left:-1051.2px;top:-1247.6px;width:4147.2px;height:2592px" alt=""></div>
<div class="clip" style="left:0px;top:1080px;width:2160px;height:1080px"><img src="../captures/habi-name-elias-desktop-2x.png" style="left:-786.75px;top:-1211.95px;width:3772.8px;height:2358px" alt=""></div>
<div class="t headline" style="left:84px;top:96px;width:1992px;font-size:96px">Then the couple’s names appear.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-name-tala-desktop-2x habi-name-elias-desktop-2x
```

- `habi-name-tala-desktop-2x`: opened, first name woven. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `frac` `#run` 0.3 → `close` `#s-x`
- `habi-name-elias-desktop-2x`: opened, second name woven. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `frac` `#run` 0.85 → `close` `#s-x`

**4. Continuity**

- Uniform scale only; stitch spacing never stretched

### a-05: Where to go. What to wear.

**1. Prompt**

```text
Build a-05 at 2160x2160 from html/a-05.html exactly as written. Sources: captures/habi-venue-mobile-2x.png, captures/habi-attire-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-05
Output: masters/a-05.png, then Lanczos to final/a-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div class="clip" style="left:84px;top:84px;width:951.6px;height:1500px"><img src="../captures/habi-venue-mobile-2x.png" style="left:0px;top:-136.64px;width:951.6px;height:2059.36px" alt=""></div>
<div class="clip" style="left:1124.4px;top:460px;width:951.6px;height:1500px"><img src="../captures/habi-attire-mobile-2x.png" style="left:0px;top:-136.64px;width:951.6px;height:2059.36px" alt=""></div>
<div class="t headline" style="left:1124px;top:120px;width:952px;font-size:112px">Where to go.<br>What to wear.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">05 / THE FIRST NAME THEY SEE</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-venue-mobile-2x habi-attire-mobile-2x
```

- `habi-venue-mobile-2x`: opened, venue facts. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 6000 → `jump` `.facts` 90 → `close` `#s-x`
- `habi-attire-mobile-2x`: opened, dye chooser. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 6000 → `jump` `.dress` 60 → `close` `#s-x`

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### a-06: Who gets yours first?

**1. Prompt**

```text
Build a-06 at 2160x2160 from html/a-06.html exactly as written. Sources: captures/habi-reply-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs a-06
Output: masters/a-06.png, then Lanczos to final/a-06.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:1180px;top:0px;width:980px;height:2160px"><img src="../captures/habi-reply-mobile-2x.png" style="left:0px;top:-168px;width:1170px;height:2532px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1010px;font-size:140px;color:var(--obsidian)">Who gets yours <i>first?</i></div>
<div class="t body" style="left:84px;top:540px;width:1000px;font-size:48px;color:var(--obsidian)">Comment “UNFOLD”.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;color:var(--obsidian)">06 / THE FIRST NAME THEY SEE</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-reply-mobile-2x
```

- `habi-reply-mobile-2x`: opened, reply form (never submitted). `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 6000 → `jump` `#form` 90 → `close` `#s-x`

**4. Continuity**

- Background is --paper


---

## 3. Carousel B: “How many are coming?”

Released from HOLD after the Habí Host Desk was captured. Every guest shown is sample data.

### b-01: Three seats reserved. How many said yes?

**1. Prompt**

```text
Build b-01 at 2160x2160 from html/b-01.html exactly as written. Sources: captures/habi-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs b-01
Output: masters/b-01.png, then Lanczos to final/b-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:1810px"><img src="../captures/habi-desktop-2x.png" style="left:-971.28px;top:-717.15px;width:4102.56px;height:2564.1px" alt=""></div>
<div class="t headline" style="left:84px;top:1835px;width:1992px;font-size:96px">Three seats reserved.<br>How many <i>said yes?</i></div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-desktop-2x
```

- `habi-desktop-2x`: loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: none

**4. Continuity**

- Price and seat numbers at Y=1280

### b-02: Start with the reply.

**1. Prompt**

```text
Build b-02 at 2160x2160 from html/b-02.html exactly as written. Sources: captures/habi-desk-cora-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs b-02
Output: masters/b-02.png, then Lanczos to final/b-02.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div class="clip" style="left:84px;top:1070px;width:1866px;height:460px"><img src="../captures/habi-desk-cora-mobile-2x.png" style="left:0px;top:-2210px;width:1950px;height:4220px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px">Start with <i>the reply.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">02 / HOW MANY ARE COMING</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-desk-cora-mobile-2x
```

- `habi-desk-cora-mobile-2x`: preview mode: Host Desk after Cora replies. Preview replies stay on the page and are never sent. `https://habi-loom.vercel.app/?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `close` `#s-x` → `jump` `#form` 90 → `js` `document.querySelector('input[name=going][value="1"]').click(); document.querySelector('#less').click()` → `wait` 600 → `js` `document.querySelector('#send').click()` → `wait` 3500 → `js` `document.querySelector('#host').click()` → `wait` 1500

**4. Continuity**

- Price and seat numbers at Y=1280

### b-03: Seats reserved. Seats confirmed.

**1. Prompt**

```text
Build b-03 at 2160x2160 from html/b-03.html exactly as written. Sources: captures/habi-reply-two-mobile-2x.png, captures/habi-desk-cora-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs b-03
Output: masters/b-03.png, then Lanczos to final/b-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div class="clip" style="left:84px;top:850px;width:976px;height:560px"><img src="../captures/habi-reply-two-mobile-2x.png" style="left:-44px;top:-1367.6px;width:1638px;height:3544.8px" alt=""></div>
<div class="clip" style="left:1100px;top:1120px;width:976px;height:290px"><img src="../captures/habi-desk-cora-mobile-2x.png" style="left:-44px;top:-1872.8px;width:1638px;height:3544.8px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px">Seats reserved.<br><i>Seats confirmed.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">03 / HOW MANY ARE COMING</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-reply-two-mobile-2x habi-desk-cora-mobile-2x
```

- `habi-reply-two-mobile-2x`: preview mode: Cora says yes, 2 of 3 seats, not yet sent. `https://habi-loom.vercel.app/?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `close` `#s-x` → `jump` `#form` 90 → `js` `document.querySelector('input[name=going][value="1"]').click(); document.querySelector('#less').click()` → `wait` 600 → `jump` `#going` 200
- `habi-desk-cora-mobile-2x`: preview mode: Host Desk after Cora replies. Preview replies stay on the page and are never sent. `https://habi-loom.vercel.app/?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `close` `#s-x` → `jump` `#form` 90 → `js` `document.querySelector('input[name=going][value="1"]').click(); document.querySelector('#less').click()` → `wait` 600 → `js` `document.querySelector('#send').click()` → `wait` 3500 → `js` `document.querySelector('#host').click()` → `wait` 1500

**4. Continuity**

- Price and seat numbers at Y=1280

### b-04: One detail for the caterer.

**1. Prompt**

```text
Build b-04 at 2160x2160 from html/b-04.html exactly as written. Sources: captures/habi-desk-cora-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs b-04
Output: masters/b-04.png, then Lanczos to final/b-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div class="clip" style="left:84px;top:1080px;width:1866px;height:460px"><img src="../captures/habi-desk-cora-mobile-2x.png" style="left:0px;top:-3725px;width:1950px;height:4220px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px">One detail for <i>the caterer.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">04 / HOW MANY ARE COMING</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-desk-cora-mobile-2x
```

- `habi-desk-cora-mobile-2x`: preview mode: Host Desk after Cora replies. Preview replies stay on the page and are never sent. `https://habi-loom.vercel.app/?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `close` `#s-x` → `jump` `#form` 90 → `js` `document.querySelector('input[name=going][value="1"]').click(); document.querySelector('#less').click()` → `wait` 600 → `js` `document.querySelector('#send').click()` → `wait` 3500 → `js` `document.querySelector('#host').click()` → `wait` 1500

**4. Continuity**

- Price and seat numbers at Y=1280

### b-05: See how replies work.

**1. Prompt**

```text
Build b-05 at 2160x2160 from html/b-05.html exactly as written. Sources: captures/habi-reply-two-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs b-05
Output: masters/b-05.png, then Lanczos to final/b-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:84px;top:1050px;width:1950px;height:560px"><img src="../captures/habi-reply-two-mobile-2x.png" style="left:0px;top:-920px;width:1950px;height:4220px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px;color:var(--obsidian)">See how <i>replies</i> work.</div>
<div class="t body" style="left:84px;top:380px;width:1500px;font-size:48px;color:var(--obsidian)">Comment “UNFOLD”.</div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;color:var(--obsidian)">05 / HOW MANY ARE COMING</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-reply-two-mobile-2x
```

- `habi-reply-two-mobile-2x`: preview mode: Cora says yes, 2 of 3 seats, not yet sent. `https://habi-loom.vercel.app/?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `close` `#s-x` → `jump` `#form` 90 → `js` `document.querySelector('input[name=going][value="1"]').click(); document.querySelector('#less').click()` → `wait` 600 → `jump` `#going` 200

**4. Continuity**

- Background is --paper


---

## 4. Carousel C: “From your date to their phones.”

### c-01: What do you need before you send the link?

**1. Prompt**

```text
Build c-01 at 2160x2160 from html/c-01.html exactly as written. Sources: covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs c-01
Output: masters/c-01.png, then Lanczos to final/c-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:1080px;top:0px;width:1080px;height:1080px;border-radius:0 0 0 380px"><img src="../covers/amalfi.jpg" style="left:-1261.75px;top:-169.75px;width:2452.8px;height:1839.6px" alt=""></div>
<div class="t headline" style="left:84px;top:1240px;width:1992px;font-size:140px;color:var(--obsidian)">September 17–19, 2027</div>
<div class="t headline" style="left:84px;top:1520px;width:1150px;font-size:96px;color:var(--obsidian)">What do you need before you <i>send the link?</i></div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x
```

- `amalfi-mobile-2x` (state reference, not placed in the artwork): film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000

**4. Continuity**

- Parasol corner crop radius 380px
- The date is the largest type on the card
- Background is --paper

### c-02: First, choose how it opens.

**1. Prompt**

```text
Build c-02 at 2160x2160 from html/c-02.html exactly as written. Sources: covers/amalfi.jpg, captures/amalfi-gate-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs c-02
Output: masters/c-02.png, then Lanczos to final/c-02.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:620px;width:1240px;height:1540px;border-radius:0 380px 0 0"><img src="../covers/amalfi.jpg" style="left:-2476.25px;top:-616.25px;width:4088px;height:3066px" alt=""></div>
<div class="clip sh" style="left:1200px;top:380px;width:795.6px;height:1696px"><img src="../captures/amalfi-gate-mobile-2x.png" style="left:0px;top:0px;width:795.6px;height:1721.76px" alt=""></div>
<div class="t headline" style="left:84px;top:150px;width:1060px;font-size:140px;color:var(--obsidian)">First, choose how it <i>opens.</i></div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-gate-mobile-2x
```

- `amalfi-gate-mobile-2x`: closed cover, real film button. `https://amalfi-beach-club.vercel.app/?demo=clean&guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- Parasol corner crop radius 380px

### c-03: Send your names, venue and plans.

**1. Prompt**

```text
Build c-03 at 2160x2160 from html/c-03.html exactly as written. Sources: captures/amalfi-mobile-2x.png, captures/amalfi-weekend-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs c-03
Output: masters/c-03.png, then Lanczos to final/c-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:1000px;top:84px;width:1014px;height:600px"><img src="../captures/amalfi-mobile-2x.png" style="left:0px;top:-169px;width:1014px;height:2194.4px" alt=""></div>
<div class="clip sh" style="left:1000px;top:740px;width:1014px;height:380px"><img src="../captures/amalfi-mobile-2x.png" style="left:0px;top:-1716px;width:1014px;height:2194.4px" alt=""></div>
<div class="clip sh" style="left:1000px;top:1176px;width:1014px;height:900px"><img src="../captures/amalfi-weekend-mobile-2x.png" style="left:0px;top:-910px;width:1014px;height:2194.4px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:840px;font-size:140px;color:var(--obsidian)">Send your names, venue and <i>plans.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px;color:var(--obsidian)">03 / FROM YOUR DATE TO THEIR PHONES</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x amalfi-weekend-mobile-2x
```

- `amalfi-mobile-2x`: film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000
- `amalfi-weekend-mobile-2x`: film rolled, Saturday tab of the weekend schedule. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 5000 → `jump` `#weekend` 60 → `click` `#tab-1` → `wait` 1500

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### c-04: Try it on your phone.

**1. Prompt**

```text
Build c-04 at 2160x2160 from html/c-04.html exactly as written. Sources: captures/amalfi-weekend-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs c-04
Output: masters/c-04.png, then Lanczos to final/c-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:1155.6px;top:84px;width:920.4px;height:1992px"><img src="../captures/amalfi-weekend-mobile-2x.png" style="left:0px;top:0px;width:920.4px;height:1991.84px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:980px;font-size:140px">Try it on <i>your phone.</i></div>
<div class="t mono" style="left:84px;top:2047px;width:1992px">04 / FROM YOUR DATE TO THEIR PHONES</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-weekend-mobile-2x
```

- `amalfi-weekend-mobile-2x`: film rolled, Saturday tab of the weekend schedule. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 5000 → `jump` `#weekend` 60 → `click` `#tab-1` → `wait` 1500

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### c-05: Ready to send yours? Message me your date.

**1. Prompt**

```text
Build c-05 at 2160x2160 from html/c-05.html exactly as written. Sources: captures/amalfi-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs c-05
Output: masters/c-05.png, then Lanczos to final/c-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:1760px;width:2160px;height:400px"><img src="../captures/amalfi-desktop-2x.png" style="left:-1200px;top:-1404px;width:3456px;height:2160px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px;color:var(--obsidian)">Ready to send yours?<br><i>Message me your date.</i></div>
<div class="t body" style="left:84px;top:560px;width:1992px;font-size:48px;color:var(--obsidian)">unfold-gstudioph.netlify.app</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-desktop-2x
```

- `amalfi-desktop-2x`: film rolled. `https://amalfi-beach-club.vercel.app/?demo=clean`, 1440×900 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000

**4. Continuity**

- Background is --paper


---

## 5. Carousel D: “What would you like to change?”

Rates match the live Unfold page, checked 30 Dec 2026. Check again on the day you post.

### d-01: What changes when the budget changes?

**1. Prompt**

```text
Build d-01 at 2160x2160 from html/d-01.html exactly as written. Sources: covers/piedra.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs d-01
Output: masters/d-01.png, then Lanczos to final/d-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="sh" style="left:1000px;top:760px;width:1076px;height:1316px;background:var(--paper)"></div>
<div class="sh" style="left:1090px;top:850px;width:986px;height:1226px;background:var(--paper)"></div>
<div class="clip sh" style="left:1180px;top:940px;width:896px;height:1136px"><img src="../covers/piedra.jpg" style="left:-392.8px;top:-372px;width:1716.96px;height:2289.28px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1700px;font-size:140px;color:var(--obsidian)">What changes when the <i>budget</i> changes?</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Background is --paper

### d-02: Essential. Start with a design you love.

**1. Prompt**

```text
Build d-02 at 2160x2160 from html/d-02.html exactly as written. Sources: covers/intramuros.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs d-02
Output: masters/d-02.png, then Lanczos to final/d-02.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:1078px;top:84px;width:998px;height:1330px"><img src="../covers/intramuros.jpg" style="left:-0.32px;top:-0.76px;width:998.64px;height:1331.52px" alt=""></div>
<div class="t headline" style="left:84px;top:1480px;width:1500px;font-size:140px;color:var(--obsidian)"><i>Essential.</i></div>
<div class="t headline" style="left:84px;top:1680px;width:1500px;font-size:140px;color:var(--obsidian)">₱4,500</div>
<div class="t body" style="left:84px;top:1880px;width:1500px;font-size:48px;color:var(--obsidian)">Start with a design you love.</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Price text box starts at Y=1680
- Name and price share X=84

### d-03: Signature. Make the details yours.

**1. Prompt**

```text
Build d-03 at 2160x2160 from html/d-03.html exactly as written. Sources: captures/amalfi-gate-mobile-2x.png, captures/amalfi-gate-variant-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs d-03
Output: masters/d-03.png, then Lanczos to final/d-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:760px;top:84px;width:608.4px;height:1316px"><img src="../captures/amalfi-gate-mobile-2x.png" style="left:0px;top:0px;width:608.4px;height:1316.64px" alt=""></div>
<div class="clip sh" style="left:1467.6px;top:84px;width:608.4px;height:1316px"><img src="../captures/amalfi-gate-variant-mobile-2x.png" style="left:0px;top:0px;width:608.4px;height:1316.64px" alt=""></div>
<div class="t headline" style="left:84px;top:1480px;width:1500px;font-size:140px;color:var(--obsidian)"><i>Signature.</i></div>
<div class="t headline" style="left:84px;top:1680px;width:1500px;font-size:140px;color:var(--obsidian)">₱7,500</div>
<div class="t body" style="left:84px;top:1880px;width:1500px;font-size:48px;color:var(--obsidian)">Make the details yours.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-gate-mobile-2x amalfi-gate-variant-mobile-2x
```

- `amalfi-gate-mobile-2x`: closed cover, real film button. `https://amalfi-beach-club.vercel.app/?demo=clean&guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none
- `amalfi-gate-variant-mobile-2x`: same suite, names and accent changed by the product's own preview link. `https://amalfi-beach-club.vercel.app/?demo=clean&brand=Miguel+%26+Clara&accent=5C101C&guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- Price text box starts at Y=1680
- Name and price share X=84

### d-04: Bespoke. Start with your story.

**1. Prompt**

```text
Build d-04 at 2160x2160 from html/d-04.html exactly as written. Sources: type only.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs d-04
Output: masters/d-04.png, then Lanczos to final/d-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="t headline" style="left:84px;top:180px;width:1400px;font-size:140px;color:var(--obsidian)">Start with <i>your story.</i></div>
<div class="t headline" style="left:84px;top:1480px;width:1500px;font-size:140px;color:var(--obsidian)"><i>Bespoke.</i></div>
<div class="t headline" style="left:84px;top:1680px;width:1500px;font-size:140px;color:var(--obsidian)">From ₱15,000</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Price text box starts at Y=1680
- Name and price share X=84

### d-05: Tell me your date and what you have in mind.

**1. Prompt**

```text
Build d-05 at 2160x2160 from html/d-05.html exactly as written. Sources: type only.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs d-05
Output: masters/d-05.png, then Lanczos to final/d-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="t headline" style="left:84px;top:860px;width:1800px;font-size:140px;color:var(--obsidian)">Tell me <i>your date</i> and what you have in mind.</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Background is --paper


---

## 6. Optional pairing: “Two umbrellas. Two forecasts.”

### pair-01: Do you picture rain or sunshine?

**1. Prompt**

```text
Build pair-01 at 2160x2160 from html/pair-01.html exactly as written. Sources: captures/escolta-turned-mobile-2x.png, covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs pair-01
Output: masters/pair-01.png, then Lanczos to final/pair-01.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:300px;width:1080px;height:1640px"><img src="../captures/escolta-turned-mobile-2x.png" style="left:-621px;top:-2211px;width:2340px;height:5064px" alt=""></div>
<div class="clip" style="left:1080px;top:300px;width:1080px;height:1640px"><img src="../covers/amalfi.jpg" style="left:-1195px;top:-107px;width:2336px;height:1752px" alt=""></div>
<div class="t headline" style="left:84px;top:110px;width:1992px;font-size:112px">Do you picture rain <i>or sunshine?</i></div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-turned-mobile-2x
```

- `escolta-turned-mobile-2x`: doors open, inner dial turned once, walking couple. `https://escolta-nocturne-dial.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `#knob` → `wait` 5000 → `close` `#b-x` → `freeze` → `path` [[0.88,0.84],[0.12,0.8]] 64 → `up` → `tick` 60 → `close` `#b-x` → `tick` 40

**4. Continuity**

- Tops of both umbrellas at Y=420

### pair-02: Rain in Escolta.

**1. Prompt**

```text
Build pair-02 at 2160x2160 from html/pair-02.html exactly as written. Sources: covers/escolta.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs pair-02
Output: masters/pair-02.png, then Lanczos to final/pair-02.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:414px;top:0px;width:1746px;height:2160px"><img src="../covers/escolta.jpg" style="left:-1.92px;top:-2.22px;width:1747.84px;height:2330.45px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px;--em:var(--paper)"><i>Rain</i> in Escolta.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-gate-mobile-2x
```

- `escolta-gate-mobile-2x` (state reference, not placed in the artwork): doors closed, brass dial. `https://escolta-nocturne-dial.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- Dial radius 420px
- Circle centre at X=1287, Y=1164 on both Pairing 02 and 03
- Radius matches Pairing 03

### pair-03: Sun in Praiano.

**1. Prompt**

```text
Build pair-03 at 2160x2160 from html/pair-03.html exactly as written. Sources: covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs pair-03
Output: masters/pair-03.png, then Lanczos to final/pair-03.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:542px;width:1824px;height:1569px"><img src="../covers/amalfi.jpg" style="left:-270.05px;top:-1.72px;width:2096.41px;height:1572.31px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px;color:var(--obsidian)"><i>Sun</i> in Praiano.</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Parasol radius 420px
- Circle centre at X=1287, Y=1164 on both Pairing 02 and 03
- Radius matches Pairing 02; colour temperature flips here

### pair-04: Turn the dial. Roll the film.

**1. Prompt**

```text
Build pair-04 at 2160x2160 from html/pair-04.html exactly as written. Sources: captures/escolta-gate-mobile-2x.png, captures/amalfi-gate-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs pair-04
Output: masters/pair-04.png, then Lanczos to final/pair-04.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--charcoal)">
<div class="grain"></div>
<div class="clip" style="left:260px;top:440px;width:741px;height:1603px"><img src="../captures/escolta-gate-mobile-2x.png" style="left:0px;top:0px;width:741px;height:1603.6px" alt=""></div>
<div class="clip" style="left:1159px;top:440px;width:741px;height:1603px"><img src="../captures/amalfi-gate-mobile-2x.png" style="left:0px;top:0px;width:741px;height:1603.6px" alt=""></div>
<div class="t headline" style="left:84px;top:150px;width:1992px;font-size:140px">Turn the dial. <i>Roll the film.</i></div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-gate-mobile-2x amalfi-gate-mobile-2x
```

- `escolta-gate-mobile-2x`: doors closed, brass dial. `https://escolta-nocturne-dial.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none
- `amalfi-gate-mobile-2x`: closed cover, real film button. `https://amalfi-beach-club.vercel.app/?demo=clean&guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### pair-05: City or coast?

**1. Prompt**

```text
Build pair-05 at 2160x2160 from html/pair-05.html exactly as written. Sources: covers/escolta.jpg, covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs pair-05
Output: masters/pair-05.png, then Lanczos to final/pair-05.png (1080x1080).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2160px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:84px;top:640px;width:960px;height:1200px"><img src="../covers/escolta.jpg" style="left:-1430.5px;top:-1958px;width:2715.6px;height:3620.8px" alt=""></div>
<div class="clip" style="left:1116px;top:640px;width:960px;height:1200px"><img src="../covers/amalfi.jpg" style="left:-819.5px;top:-527px;width:2686.4px;height:2014.8px" alt=""></div>
<div class="t headline" style="left:84px;top:180px;width:1992px;font-size:140px;color:var(--obsidian)">City <i>or coast?</i></div>
<div class="t mono" style="left:84px;top:1880px;width:960px;color:var(--obsidian)">ESCOLTA NOCTURNE</div>
<div class="t mono" style="left:1116px;top:1880px;width:960px;color:var(--obsidian)">THE AMALFI BEACH CLUB</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Background is --paper


---

## Posters

### p01-intramuros: Push.

**1. Prompt**

```text
Build p01-intramuros at 2160x2700 from html/p01-intramuros.html exactly as written. Sources: covers/intramuros.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p01-intramuros
Output: masters/p01-intramuros.png, then Lanczos to final/p01-intramuros.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../covers/intramuros.jpg" style="left:-65.65px;top:-263.42px;width:2268px;height:3024px" alt=""></div>
<div class="t headline" style="left:170px;top:1560px;width:800px;font-size:140px"><i>Push.</i></div>
<div class="t headline" style="left:1200px;top:1930px;width:850px;font-size:140px">The wedding starts on the other side.</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px">CASA INTRAMUROS</div>
</div>
```

**3. Capture**

```bash
node capture.mjs intramuros-open-mobile-2x
```

- `intramuros-open-mobile-2x` (state reference, not placed in the artwork): doors opening. `https://casa-intramuros-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#openBtn` → `tick` 75

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s01-intramuros: Push.

**1. Prompt**

```text
Build s01-intramuros at 2160x3840 from html/s01-intramuros.html exactly as written. Sources: covers/intramuros.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s01-intramuros
Output: masters/s01-intramuros.png, then Lanczos to final/s01-intramuros.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/intramuros.jpg" style="left:-418.44px;top:-71.78px;width:2966.4px;height:3955.2px" alt=""></div>
<div class="t headline" style="left:200px;top:2300px;width:800px;font-size:140px;--em:var(--paper)"><i>Push.</i></div>
<div class="t headline" style="left:1220px;top:2300px;width:800px;font-size:140px">Who’s on the other side?</div>
</div>
```

**3. Capture**

```bash
node capture.mjs intramuros-open-mobile-2x
```

- `intramuros-open-mobile-2x` (state reference, not placed in the artwork): doors opening. `https://casa-intramuros-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#openBtn` → `tick` 75

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Posters

### p02-hardin: Part.

**1. Prompt**

```text
Build p02-hardin at 2160x2700 from html/p02-hardin.html exactly as written. Sources: covers/hardin.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p02-hardin
Output: masters/p02-hardin.png, then Lanczos to final/p02-hardin.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../covers/hardin.jpg" style="left:-468px;top:-804px;width:2628px;height:3504px" alt=""></div>
<div class="t headline" style="left:330px;top:2110px;width:1150px;font-size:140px"><i>Part.</i><br>The invitation is behind the leaves.</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px">HARDIN</div>
</div>
```

**3. Capture**

```bash
node capture.mjs hardin-parting-mobile-2x
```

- `hardin-parting-mobile-2x` (state reference, not placed in the artwork): flowers parting. `https://hardin-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#openQuiet` → `tick` 24

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s02-hardin: Part.

**1. Prompt**

```text
Build s02-hardin at 2160x3840 from html/s02-hardin.html exactly as written. Sources: covers/hardin.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s02-hardin
Output: masters/s02-hardin.png, then Lanczos to final/s02-hardin.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3400px"><img src="../covers/hardin.jpg" style="left:-374.16px;top:-475.36px;width:2908.32px;height:3877.76px" alt=""></div>
<div style="left:0px;top:3080px;width:2160px;height:322px;background:linear-gradient(transparent,var(--obsidian) 92%)"></div>
<div class="t headline" style="left:500px;top:2790px;width:1160px;font-size:140px;text-align:center"><i>Part.</i><br>The invitation is behind the leaves.</div>
<div class="slot" data-slot="IG POLL STICKER: Garden or courtyard?" style="left:580px;top:1800px;width:1000px;height:420px">IG POLL STICKER: Garden or courtyard?</div>
</div>
```

**3. Capture**

```bash
node capture.mjs hardin-parting-mobile-2x
```

- `hardin-parting-mobile-2x` (state reference, not placed in the artwork): flowers parting. `https://hardin-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#openQuiet` → `tick` 24

**4. Continuity**

- Poll sticker zone: X 580, Y 1800, 1000×420. Type “Garden or courtyard?” in Instagram, not in the art


---

## Posters

### p03-habi: Pull.

**1. Prompt**

```text
Build p03-habi at 2160x2700 from html/p03-habi.html exactly as written. Sources: covers/habi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p03-habi
Output: masters/p03-habi.png, then Lanczos to final/p03-habi.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:1960px"><img src="../covers/habi.jpg" style="left:-50.16px;top:-603.68px;width:2761.84px;height:3453.44px" alt=""></div>
<div class="t headline" style="left:84px;top:2080px;width:1992px;font-size:140px;color:var(--obsidian)"><i>Pull.</i><br>How do you open a link?</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px;color:var(--obsidian)">HABÍ</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-mobile-2x habi-pull40-mobile-2x
```

- `habi-mobile-2x` (state reference, not placed in the artwork): loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none
- `habi-pull40-mobile-2x` (state reference, not placed in the artwork): thread pulled 40% (89 px drag; pull = 89/200*0.9). `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `down` `#open` → `moveBy` 0 89 → `tick` 2

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s03-habi: Pull.

**1. Prompt**

```text
Build s03-habi at 2160x3840 from html/s03-habi.html exactly as written. Sources: covers/habi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s03-habi
Output: masters/s03-habi.png, then Lanczos to final/s03-habi.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/habi.jpg" style="left:-472.68px;top:-39.14px;width:3107.07px;height:3885.12px" alt=""></div>
<div class="t headline" style="left:84px;top:1140px;width:1992px;font-size:140px;text-align:center;--em:var(--paper)"><i>Pull.</i></div>
<div class="t headline" style="left:84px;top:2500px;width:1992px;font-size:140px;text-align:center">How do you open a link?</div>
<div class="slot" data-slot="IG LINK STICKER" style="left:630px;top:2700px;width:900px;height:220px">IG LINK STICKER</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-mobile-2x habi-pull40-mobile-2x
```

- `habi-mobile-2x` (state reference, not placed in the artwork): loaded, reservation visible. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: none
- `habi-pull40-mobile-2x` (state reference, not placed in the artwork): thread pulled 40% (89 px drag; pull = 89/200*0.9). `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `down` `#open` → `moveBy` 0 89 → `tick` 2

**4. Continuity**

- Link sticker zone: X 630, Y 2700, 900×220. Added in Instagram, not drawn
- Both loops visible


---

## Posters

### p04-escolta: Turn.

**1. Prompt**

```text
Build p04-escolta at 2160x2700 from html/p04-escolta.html exactly as written. Sources: covers/escolta.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p04-escolta
Output: masters/p04-escolta.png, then Lanczos to final/p04-escolta.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../covers/escolta.jpg" style="left:-456.78px;top:-671.66px;width:3749.28px;height:4999.04px" alt=""></div>
<svg style="inset:0" width="2160" height="2700"><path id="arc" d="M545.88 1365.22A990 990 0 0 1 2337.91 1459.14" fill="none"/><text class="t-arc" font-family="Georgia" font-size="96" fill="#F1EDE5"><textPath href="#arc">Escolta Nocturne</textPath></text></svg>
<div class="t headline" style="left:84px;top:150px;width:1992px;font-size:140px;--em:var(--paper)"><i>Turn.</i><br>The doors open at four.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-turned-mobile-2x
```

- `escolta-turned-mobile-2x` (state reference, not placed in the artwork): doors open, inner dial turned once, walking couple. `https://escolta-nocturne-dial.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `#knob` → `wait` 5000 → `close` `#b-x` → `freeze` → `path` [[0.88,0.84],[0.12,0.8]] 64 → `up` → `tick` 60 → `close` `#b-x` → `tick` 40

**4. Continuity**

- Suite name follows an arc concentric with the dial (radius 990, dial 901)


---

## Story adaptations

### s04-escolta: Turn.

**1. Prompt**

```text
Build s04-escolta at 2160x3840 from html/s04-escolta.html exactly as written. Sources: covers/escolta.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s04-escolta
Output: masters/s04-escolta.png, then Lanczos to final/s04-escolta.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/escolta.jpg" style="left:-510.15px;top:-229.55px;width:3416.4px;height:4555.2px" alt=""></div>
<svg style="inset:0" width="2160" height="3840"><path id="arc" d="M420.58 1600A900 900 0 0 1 2045.72 1742.18" fill="none"/><text class="t-arc" font-family="Georgia" font-size="96" fill="#F1EDE5"><textPath href="#arc">Escolta Nocturne</textPath></text></svg>
<div class="t headline" style="left:84px;top:560px;width:1992px;font-size:140px;--em:var(--paper)"><i>Turn.</i><br>The doors open at four.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-turned-mobile-2x
```

- `escolta-turned-mobile-2x` (state reference, not placed in the artwork): doors open, inner dial turned once, walking couple. `https://escolta-nocturne-dial.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `#knob` → `wait` 5000 → `close` `#b-x` → `freeze` → `path` [[0.88,0.84],[0.12,0.8]] 64 → `up` → `tick` 60 → `close` `#b-x` → `tick` 40

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### s04-escolta-f2: Turn., frame 2

**1. Prompt**

```text
Build s04-escolta-f2 at 2160x3840 from html/s04-escolta-f2.html exactly as written. Sources: captures/escolta-turned-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s04-escolta-f2
Output: masters/s04-escolta-f2.png, then Lanczos to final/s04-escolta-f2.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../captures/escolta-turned-mobile-2x.png" style="left:0px;top:-415.5px;width:2160.6px;height:4675.76px" alt=""></div>
</div>
```

**3. Capture**

```bash
node capture.mjs escolta-turned-mobile-2x
```

- `escolta-turned-mobile-2x`: doors open, inner dial turned once, walking couple. `https://escolta-nocturne-dial.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `#knob` → `wait` 5000 → `close` `#b-x` → `freeze` → `path` [[0.88,0.84],[0.12,0.8]] 64 → `up` → `tick` 60 → `close` `#b-x` → `tick` 40

**4. Continuity**

- Follows Story 04 frame 1


---

## Posters

### p05-piedra: Break.

**1. Prompt**

```text
Build p05-piedra at 2160x2700 from html/p05-piedra.html exactly as written. Sources: covers/piedra.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p05-piedra
Output: masters/p05-piedra.png, then Lanczos to final/p05-piedra.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../covers/piedra.jpg" style="left:-1112.5px;top:-2337.3px;width:4029.6px;height:5372.8px" alt=""></div>
<div class="t headline" style="left:330px;top:1590px;width:1500px;font-size:140px;color:var(--obsidian)"><i>Break</i> the seal to open your letter.</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px">CASA DE PIEDRA</div>
</div>
```

**3. Capture**

```bash
node capture.mjs piedra-broken-mobile-2x
```

- `piedra-broken-mobile-2x` (state reference, not placed in the artwork): seal broken by one press. `https://casa-de-piedra-nine.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#seal` → `tick` 6

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s05-piedra: Break.

**1. Prompt**

```text
Build s05-piedra at 2160x3840 from html/s05-piedra.html exactly as written. Sources: covers/piedra.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s05-piedra
Output: masters/s05-piedra.png, then Lanczos to final/s05-piedra.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/piedra.jpg" style="left:-582.5px;top:-446.9px;width:3328.8px;height:4438.4px" alt=""></div>
<div class="t headline" style="left:120px;top:540px;width:500px;font-size:140px;color:var(--obsidian)"><i>Break</i><br>the<br>seal.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs piedra-broken-mobile-2x
```

- `piedra-broken-mobile-2x` (state reference, not placed in the artwork): seal broken by one press. `https://casa-de-piedra-nine.vercel.app/?guest=Ninang+Cora&seats=3`, 390×844 @2×. Steps after fonts load: `freeze` → `tap` `#seal` → `tick` 6

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Posters

### p06-amalfi: Roll.

**1. Prompt**

```text
Build p06-amalfi at 2160x2700 from html/p06-amalfi.html exactly as written. Sources: covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p06-amalfi
Output: masters/p06-amalfi.png, then Lanczos to final/p06-amalfi.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2060px"><img src="../covers/amalfi.jpg" style="left:-1035.2px;top:-0.9px;width:3317.12px;height:2487.84px" alt=""></div>
<div class="t headline" style="left:84px;top:2170px;width:1992px;font-size:140px;color:var(--obsidian)"><i>Roll.</i><br>Save the date. Roll the film.</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px;color:var(--obsidian)">THE AMALFI BEACH CLUB</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x
```

- `amalfi-mobile-2x` (state reference, not placed in the artwork): film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s06-amalfi: Roll.

**1. Prompt**

```text
Build s06-amalfi at 2160x3840 from html/s06-amalfi.html exactly as written. Sources: covers/amalfi.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s06-amalfi
Output: masters/s06-amalfi.png, then Lanczos to final/s06-amalfi.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--vermilion)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/amalfi.jpg" style="left:-2234.35px;top:-5.95px;width:5162.56px;height:3871.92px" alt=""></div>
<div class="t headline" style="left:84px;top:2860px;width:900px;font-size:140px;--em:var(--paper)"><i>Roll.</i><br>Save the date. Roll the film.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x
```

- `amalfi-mobile-2x` (state reference, not placed in the artwork): film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### s06-amalfi-f2: Roll., frame 2

**1. Prompt**

```text
Build s06-amalfi-f2 at 2160x3840 from html/s06-amalfi-f2.html exactly as written. Sources: captures/amalfi-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s06-amalfi-f2
Output: masters/s06-amalfi-f2.png, then Lanczos to final/s06-amalfi-f2.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../captures/amalfi-mobile-2x.png" style="left:0px;top:-373.95px;width:2160.6px;height:4675.76px" alt=""></div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-mobile-2x
```

- `amalfi-mobile-2x`: film rolled, coastal frame. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 6000

**4. Continuity**

- Follows Story 06 frame 1


---

## Posters

### p07-hamog: Wipe.

**1. Prompt**

```text
Build p07-hamog at 2160x2700 from html/p07-hamog.html exactly as written. Sources: covers/hamog.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p07-hamog
Output: masters/p07-hamog.png, then Lanczos to final/p07-hamog.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../covers/hamog.jpg" style="left:-915.2px;top:-304px;width:4017.92px;height:3013.44px" alt=""></div>
<div class="t headline" style="left:84px;top:250px;width:1992px;font-size:140px;color:var(--obsidian);--em:var(--obsidian)"><i>Wipe.</i><br>Clear a little mist. Find the lake.</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px">HAMOG</div>
</div>
```

**3. Capture**

```bash
node capture.mjs hamog-midwipe-mobile-2x
```

- `hamog-midwipe-mobile-2x` (state reference, not placed in the artwork): mid-wipe, pointer still down. `https://hamog-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `[data-w=en]` → `wait` 2600 → `freeze` → `tick` 12 → `path` [[0.14,0.66],[0.45,0.52],[0.84,0.38]] 40

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s07-hamog: Wipe.

**1. Prompt**

```text
Build s07-hamog at 2160x3840 from html/s07-hamog.html exactly as written. Sources: covers/hamog.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s07-hamog
Output: masters/s07-hamog.png, then Lanczos to final/s07-hamog.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:3840px"><img src="../covers/hamog.jpg" style="left:-1715.6px;top:-369.5px;width:5629.76px;height:4222.32px" alt=""></div>
<div class="t headline" style="left:84px;top:2760px;width:1992px;font-size:140px;--em:var(--paper)"><i>Wipe.</i><br>Clear a little mist. Find the lake.</div>
</div>
```

**3. Capture**

```bash
node capture.mjs hamog-midwipe-mobile-2x
```

- `hamog-midwipe-mobile-2x` (state reference, not placed in the artwork): mid-wipe, pointer still down. `https://hamog-gstudio.vercel.app/`, 390×844 @2×. Steps after fonts load: `click` `[data-w=en]` → `wait` 2600 → `freeze` → `tick` 12 → `path` [[0.14,0.66],[0.45,0.52],[0.84,0.38]] 40

**4. Continuity**

- Taal island at Y=1920, inside the middle third (1280–2560)


---

## Posters

### p08-collection: Seven ways in.

**1. Prompt**

```text
Build p08-collection at 2160x2700 from html/p08-collection.html exactly as written. Sources: covers/intramuros.jpg, covers/habi.jpg, covers/hamog.jpg, covers/piedra.jpg, covers/amalfi.jpg, covers/escolta.jpg, covers/hardin.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p08-collection
Output: masters/p08-collection.png, then Lanczos to final/p08-collection.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--paper)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:309px;height:2080px"><img src="../covers/intramuros.jpg" style="left:-996px;top:-360px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="clip" style="left:309px;top:0px;width:308px;height:2080px"><img src="../covers/habi.jpg" style="left:-1026.4px;top:-274.2px;width:2362.1px;height:2953.6px" alt=""></div>
<div class="clip" style="left:617px;top:0px;width:309px;height:2080px"><img src="../covers/hamog.jpg" style="left:-1643.5px;top:-272.5px;width:3620.8px;height:2715.6px" alt=""></div>
<div class="clip" style="left:926px;top:0px;width:308px;height:2080px"><img src="../covers/piedra.jpg" style="left:-1508.5px;top:-1746.9px;width:3328.8px;height:4438.4px" alt=""></div>
<div class="clip" style="left:1234px;top:0px;width:309px;height:2080px"><img src="../covers/amalfi.jpg" style="left:-2881.75px;top:-16.25px;width:4088px;height:3066px" alt=""></div>
<div class="clip" style="left:1543px;top:0px;width:308px;height:2080px"><img src="../covers/escolta.jpg" style="left:-986.1px;top:-319.7px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="clip" style="left:1851px;top:0px;width:309px;height:2080px"><img src="../covers/hardin.jpg" style="left:-984.3px;top:-334px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="t headline" style="left:84px;top:2180px;width:1992px;font-size:140px;color:var(--obsidian)">Seven ways <i>in.</i><br>Which one feels like you?</div>
<div class="t mono" style="left:84px;top:2586px;width:1992px;color:var(--obsidian)">G. STUDIO UNFOLD</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- All seven contact points on Y=1200
- 7 equal-height strips


---

## Story adaptations

### s08-collection: Seven ways in.

**1. Prompt**

```text
Build s08-collection at 2160x3840 from html/s08-collection.html exactly as written. Sources: covers/intramuros.jpg, covers/habi.jpg, covers/hamog.jpg, covers/piedra.jpg, covers/amalfi.jpg, covers/escolta.jpg, covers/hardin.jpg.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s08-collection
Output: masters/s08-collection.png, then Lanczos to final/s08-collection.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:1240px;width:309px;height:2600px"><img src="../covers/intramuros.jpg" style="left:-996px;top:-400px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="clip" style="left:309px;top:1240px;width:308px;height:2600px"><img src="../covers/habi.jpg" style="left:-1026.4px;top:-314.2px;width:2362.1px;height:2953.6px" alt=""></div>
<div class="clip" style="left:617px;top:1240px;width:309px;height:2600px"><img src="../covers/hamog.jpg" style="left:-1928.29px;top:-545.74px;width:4194.31px;height:3145.74px" alt=""></div>
<div class="clip" style="left:926px;top:1240px;width:308px;height:2600px"><img src="../covers/piedra.jpg" style="left:-1508.5px;top:-1786.9px;width:3328.8px;height:4438.4px" alt=""></div>
<div class="clip" style="left:1234px;top:1240px;width:309px;height:2600px"><img src="../covers/amalfi.jpg" style="left:-2881.75px;top:-56.25px;width:4088px;height:3066px" alt=""></div>
<div class="clip" style="left:1543px;top:1240px;width:308px;height:2600px"><img src="../covers/escolta.jpg" style="left:-986.1px;top:-359.7px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="clip" style="left:1851px;top:1240px;width:309px;height:2600px"><img src="../covers/hardin.jpg" style="left:-984.3px;top:-374px;width:2277.6px;height:3036.8px" alt=""></div>
<div class="slot" data-slot="IG LINK STICKER" style="left:84px;top:960px;width:1000px;height:200px">IG LINK STICKER</div>
<div class="t headline" style="left:84px;top:560px;width:1992px;font-size:140px">Seven ways <i>in.</i><br>Which one feels like you?</div>
</div>
```

**3. Capture**

None. Built from cover masters or type only.

**4. Continuity**

- Link sticker zone: X 84, Y 960, 1000×200. Added in Instagram, not drawn


---

## Posters

### p09-weaving: Look closer.

**1. Prompt**

```text
Build p09-weaving at 2160x2700 from html/p09-weaving.html exactly as written. Sources: captures/habi-name-tala-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p09-weaving
Output: masters/p09-weaving.png, then Lanczos to final/p09-weaving.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:1220px"><img src="../captures/habi-name-tala-desktop-2x.png" style="left:-2051px;top:-3430px;width:8928px;height:5580px" alt=""></div>
<div class="clip" style="left:0px;top:1840px;width:2160px;height:860px"><img src="../captures/habi-name-tala-desktop-2x.png" style="left:-1051.2px;top:-1467.6px;width:4147.2px;height:2592px" alt=""></div>
<div class="t headline" style="left:84px;top:1300px;width:1992px;font-size:140px"><i>Look closer.</i><br>How many threads does it take to spell a name?</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-name-tala-desktop-2x
```

- `habi-name-tala-desktop-2x`: opened, first name woven. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `frac` `#run` 0.3 → `close` `#s-x`

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s09-weaving: Look closer.

**1. Prompt**

```text
Build s09-weaving at 2160x3840 from html/s09-weaving.html exactly as written. Sources: captures/habi-name-tala-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s09-weaving
Output: masters/s09-weaving.png, then Lanczos to final/s09-weaving.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:0px;width:2160px;height:2700px"><img src="../captures/habi-name-tala-desktop-2x.png" style="left:-2354px;top:-2886px;width:9792px;height:6120px" alt=""></div>
<div class="t headline" style="left:84px;top:2780px;width:1992px;font-size:140px"><i>Look closer.</i><br>How many threads does it take to spell a name?</div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-name-tala-desktop-2x
```

- `habi-name-tala-desktop-2x`: opened, first name woven. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `frac` `#run` 0.3 → `close` `#s-x`

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size

### s09-weaving-f2: Look closer., frame 2

**1. Prompt**

```text
Build s09-weaving-f2 at 2160x3840 from html/s09-weaving-f2.html exactly as written. Sources: captures/habi-name-tala-desktop-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s09-weaving-f2
Output: masters/s09-weaving-f2.png, then Lanczos to final/s09-weaving-f2.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--obsidian)">
<div class="grain"></div>
<div class="clip" style="left:0px;top:1260px;width:2160px;height:1370px"><img src="../captures/habi-name-tala-desktop-2x.png" style="left:-1051.2px;top:-1217.6px;width:4147.2px;height:2592px" alt=""></div>
</div>
```

**3. Capture**

```bash
node capture.mjs habi-name-tala-desktop-2x
```

- `habi-name-tala-desktop-2x`: opened, first name woven. `https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3`, 1440×900 @2×. Steps after fonts load: `click` `#open` → `wait` 5000 → `frac` `#run` 0.3 → `close` `#s-x`

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Posters

### p10-dress-code: What to wear.

**1. Prompt**

```text
Build p10-dress-code at 2160x2700 from html/p10-dress-code.html exactly as written. Sources: captures/amalfi-attire-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs p10-dress-code
Output: masters/p10-dress-code.png, then Lanczos to final/p10-dress-code.png (1080x1350).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:2700px;background:var(--paper)">
<div class="grain"></div>
<div class="clip sh" style="left:906px;top:620px;width:1170px;height:1180px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:0px;top:-156px;width:1170px;height:2532px" alt=""></div>
<div class="clip" style="left:0px;top:1960px;width:432px;height:740px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-151.2px;top:-14060px;width:8424px;height:31228px" alt=""></div>
<div class="clip" style="left:432px;top:1960px;width:432px;height:740px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-3758.4px;top:-14060px;width:8424px;height:31228px" alt=""></div>
<div class="clip" style="left:864px;top:1960px;width:432px;height:740px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-4968px;top:-14060px;width:8424px;height:31228px" alt=""></div>
<div class="clip" style="left:1296px;top:1960px;width:432px;height:740px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-6177.6px;top:-14060px;width:8424px;height:31228px" alt=""></div>
<div class="clip" style="left:1728px;top:1960px;width:432px;height:740px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-7365.6px;top:-14060px;width:8424px;height:31228px" alt=""></div>
<div class="t headline" style="left:84px;top:150px;width:1992px;font-size:140px"><i>What to wear.</i></div>
<div class="t headline" style="left:84px;top:700px;width:800px;font-size:112px;color:var(--obsidian)">What does coastal black tie look like?</div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-attire-mobile-2x
```

- `amalfi-attire-mobile-2x`: film rolled, attire page. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 5000 → `jump` `#attire` 0

**4. Continuity**

- No swipe lock. Global rules apply: 84px safe margin, verb and headline at the same size


---

## Story adaptations

### s10-dress-code: What to wear.

**1. Prompt**

```text
Build s10-dress-code at 2160x3840 from html/s10-dress-code.html exactly as written. Sources: captures/amalfi-attire-mobile-2x.png.
Do not move, restyle, recolour or regenerate anything. Use only the four tokens.
Run: node build.mjs s10-dress-code
Output: masters/s10-dress-code.png, then Lanczos to final/s10-dress-code.png (1080x1920).
Stop if preflight prints FAIL.
```

**2. Coordinates**

```html
<div class="canvas" id="c" style="width:2160px;height:3840px;background:var(--paper)">
<div class="grain"></div>
<div class="t headline" style="left:84px;top:560px;width:1500px;font-size:140px;color:var(--obsidian)"><i>What to wear.</i><br>What does coastal black tie look like?</div>
<div class="clip sh" style="left:339px;top:1160px;width:1482px;height:980px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:0px;top:-197.6px;width:1482px;height:3207.2px" alt=""></div>
<div class="t body" style="left:84px;top:2270px;width:1992px;font-size:48px;text-align:center;color:var(--obsidian)">Save this.</div>
<div class="clip" style="left:0px;top:2440px;width:432px;height:1400px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-151.2px;top:-26600px;width:8424px;height:59080px" alt=""></div>
<div class="clip" style="left:432px;top:2440px;width:432px;height:1400px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-3758.4px;top:-26600px;width:8424px;height:59080px" alt=""></div>
<div class="clip" style="left:864px;top:2440px;width:432px;height:1400px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-4968px;top:-26600px;width:8424px;height:59080px" alt=""></div>
<div class="clip" style="left:1296px;top:2440px;width:432px;height:1400px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-6177.6px;top:-26600px;width:8424px;height:59080px" alt=""></div>
<div class="clip" style="left:1728px;top:2440px;width:432px;height:1400px"><img src="../captures/amalfi-attire-mobile-2x.png" style="left:-7365.6px;top:-26600px;width:8424px;height:59080px" alt=""></div>
</div>
```

**3. Capture**

```bash
node capture.mjs amalfi-attire-mobile-2x
```

- `amalfi-attire-mobile-2x`: film rolled, attire page. `https://amalfi-beach-club.vercel.app/?demo=clean`, 390×844 @2×. Steps after fonts load: `click` `#seal` → `wait` 5000 → `jump` `#attire` 0

**4. Continuity**

- Save reminder sits above the swatches

