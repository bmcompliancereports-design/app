# Codex Handoff: G. Studio Unfold

One asset per generation: 55 assets, plus one setup turn.

**How to use this**

1. Codex clones this branch and follows the **Starter prompt**. It sets up, reports, and stops. The computer needs Node 20 or newer and FFmpeg. Georgia is used if installed; if not, the bundled Gelasio is.
2. Say `NEXT` for each asset. Say `REDO <id>: <change>` to fix one. Say `SKIP <id>` to pass.

## Starter prompt

```text
You are the production studio for the G. Studio Unfold campaign. This folder already holds a working build. You finish it, one asset per generation.

READ FIRST, IN THIS ORDER
1. CODEX-HANDOFF.md: build order and the note for each asset
2. UNFOLD-PRODUCTION-SPEC.md: coordinates, capture steps and locks
The spec already holds the approved copy and every coordinate. On what the product does, the live product wins. If they clash, stop and tell me.

ONE ASSET PER GENERATION
- Each generation builds exactly one ID from the build order. Never start the next one, batch, or run every asset at once.
- After each asset, show the picture, report, and stop. Wait for me to type NEXT.
- "REDO <id>: <change>" means change only that asset. "SKIP <id>" means log it and wait.
- Keep PROGRESS.md: ID, status (DONE, FLAG, BLOCKED, SKIPPED) and date. Read it at the start of every generation so you never lose your place.

FOR EACH ASSET
1. Read its section in the spec and its note in the handoff.
2. Recapture only the screens it lists, from the live links: node capture.mjs <shots>. Every line must say ok.
3. Build it: node build.mjs <id>
4. Open masters/<id>.png and final/<id>.png and look at them. Check for clipped letters, covered names or gestures, stray interface, soft images and weak crops.
5. Fix real defects in assets.mjs only, inside the locks. Rebuild. At most two fix rounds, then report what is left.
6. Report in this shape, then stop:
   ID and title
   Preflight: PASS, FLAG or FAIL, with the exact line
   Locks held
   What you changed, or "nothing"
   What I must decide, or "nothing"
   Next: <id>

HARD RULES
- Never use image generation. Every picture comes from covers/, captures/ or the live product. No redrawing, relighting, retouching or recolouring.
- Only four colours: #080707, #141210, #F1EDE5, #DB2E29. Colours inside photos and product screens stay as they are.
- Campaign type is Georgia. If this computer has no Georgia, the build uses the bundled Gelasio, which has the same letter widths. That is approved: continue, do not stop, and do not let any other font stand in. IBM Plex Mono for small labels only.
- Build all 55 assets on one computer so the type never changes midway.
- Do not commit or push to GitHub. Do not change copy, or add cards, badges, dividers, phone frames, gradients or effects.
- Demo guest: Ninang Cora, 3 seats. Sample data only. The scripts reply only in Habi's preview mode, which sends nothing. Never submit a real reply. Never publish, post, deploy or message anyone.
- Never hide or reword a FAIL or FLAG.

THIS GENERATION IS SETUP ONLY
Run: npm run setup, then node capture.mjs, then node build.mjs p01-intramuros as a test.
Create PROGRESS.md with every ID in build order. Tell me: Georgia or Gelasio in use, captures ok or failed, and anything missing. Do not start the build order yet. Then stop and wait for NEXT.
```

## Settled, do not reopen

- **Casa de Piedra copy:** “Break the seal to open your letter.” replaces “Three taps”. The live seal opens on one press.
- **pair-04 copy:** “Turn the dial. Roll the film.” replaces “Hold the film.”
- **d-03:** the dark red Miguel & Clara version is the second variation.
- **d-04:** type only. Add a sketch only if Bons supplies one. Never generate one.
- **Small labels:** stay at 24px on the master. The preflight WARN is expected.

## Build order

### Launch

**1. `launch-01`** Seven ways in. (1080×1080)

```text
node capture.mjs habi-mobile-2x
node build.mjs launch-01
```

**2. `launch-02`** 15 s MP4 (1080×1350 MP4)

```text
node record.mjs
```

Run `node record.mjs`, not build.mjs. The current cut shows opening, details and reply. The brief also wants the gallery first: film the live hub collection for the first 45 frames at the same size, make one hard cut into Habí, hide the Netlify badge, and keep the total at 900 frames. Then inspect 12 evenly spaced frames, including the first three seconds.

**3. `launch-03`** Push. Pull. Wipe. Break. (1080×1080)

```text
node capture.mjs piedra-broken-mobile-2x
node build.mjs launch-03
```

**4. `launch-04`** Roll. Turn. Part. (1080×1080)

```text
node capture.mjs amalfi-mobile-2x escolta-turned-mobile-2x hardin-parting-mobile-2x
node build.mjs launch-04
```

**5. `launch-05`** The first name on it might be yours. (1080×1080)

```text
node capture.mjs amalfi-desktop-2x habi-mobile-2x
node build.mjs launch-05
```

**6. `launch-06`** G. Studio Unfold. Comment “UNFOLD”. (1080×1080)

```text
node build.mjs launch-06
```

When this passes, all six launch files are done. Remind Bons to check the mixed square and portrait preview before posting.

Caption for this carousel: *Would you turn the dial or break the seal? Comment “UNFOLD” and I’ll send you all seven to try on your phone.*

### Week 1: Push and Part, with Carousel A

**7. `p01-intramuros`** Push. (1080×1350)

```text
node capture.mjs intramuros-open-mobile-2x
node build.mjs p01-intramuros
```

**8. `s01-intramuros`** Push. (1080×1920)

```text
node capture.mjs intramuros-open-mobile-2x
node build.mjs s01-intramuros
```

**9. `p02-hardin`** Part. (1080×1350)

```text
node capture.mjs hardin-parting-mobile-2x
node build.mjs p02-hardin
```

**10. `s02-hardin`** Part. (1080×1920)

```text
node capture.mjs hardin-parting-mobile-2x
node build.mjs s02-hardin
```

Leave the poll zone clear. The question “Garden or courtyard?” is typed in Instagram.

**11. `a-01`** Whose name comes first on a wedding invitation? (1080×1080)

```text
node capture.mjs habi-mobile-2x
node build.mjs a-01
```

**12. `a-02`** Reserved for Ninang Cora (1080×1080)

```text
node capture.mjs habi-desktop-2x habi-mobile-2x
node build.mjs a-02
```

**13. `a-03`** Pull the thread. (1080×1080)

```text
node capture.mjs habi-pull40-desktop-2x habi-pull40-mobile-2x
node build.mjs a-03
```

**14. `a-04`** Then the couple’s names appear. (1080×1080)

```text
node capture.mjs habi-name-tala-desktop-2x habi-name-elias-desktop-2x
node build.mjs a-04
```

**15. `a-05`** Where to go. What to wear. (1080×1080)

```text
node capture.mjs habi-venue-mobile-2x habi-attire-mobile-2x
node build.mjs a-05
```

The page counts down to the wedding, so recapture close to posting day.

**16. `a-06`** Who gets yours first? (1080×1080)

```text
node capture.mjs habi-reply-mobile-2x
node build.mjs a-06
```

Caption for this carousel: *Who would you send the first link to? Comment “UNFOLD” to open a sample invitation.*

### Week 2: Pull, with Carousel B

**17. `p03-habi`** Pull. (1080×1350)

```text
node capture.mjs habi-mobile-2x habi-pull40-mobile-2x
node build.mjs p03-habi
```

**18. `s03-habi`** Pull. (1080×1920)

```text
node capture.mjs habi-mobile-2x habi-pull40-mobile-2x
node build.mjs s03-habi
```

Leave the link sticker zone clear.

**19. `b-01`** Three seats reserved. How many said yes? (1080×1080)

```text
node capture.mjs habi-desktop-2x
node build.mjs b-01
```

**20. `b-02`** Start with the reply. (1080×1080)

```text
node capture.mjs habi-desk-cora-mobile-2x
node build.mjs b-02
```

Uses the preview Host Desk. Keep the name and status together.

**21. `b-03`** Seats reserved. Seats confirmed. (1080×1080)

```text
node capture.mjs habi-reply-two-mobile-2x habi-desk-cora-mobile-2x
node build.mjs b-03
```

Never present the 3 reserved seats as confirmed. Confirmed is 2.

**22. `b-04`** One detail for the caterer. (1080×1080)

```text
node capture.mjs habi-desk-cora-mobile-2x
node build.mjs b-04
```

Kuya Dante is product sample data. Do not add a dietary note to Cora.

**23. `b-05`** See how replies work. (1080×1080)

```text
node capture.mjs habi-reply-two-mobile-2x
node build.mjs b-05
```

Caption for this carousel: *A table for three can become dinner for two. Comment “UNFOLD” to see the guest experience.*

### Week 3: Turn and Break, with Carousel C

**24. `p04-escolta`** Turn. (1080×1350)

```text
node capture.mjs escolta-turned-mobile-2x
node build.mjs p04-escolta
```

**25. `s04-escolta`** Turn. (1080×1920)

```text
node capture.mjs escolta-turned-mobile-2x
node build.mjs s04-escolta
```

**26. `s04-escolta-f2`** Turn., frame 2 (1080×1920)

```text
node build.mjs s04-escolta-f2
```

**27. `p05-piedra`** Break. (1080×1350)

```text
node capture.mjs piedra-broken-mobile-2x
node build.mjs p05-piedra
```

**28. `s05-piedra`** Break. (1080×1920)

```text
node capture.mjs piedra-broken-mobile-2x
node build.mjs s05-piedra
```

**29. `c-01`** What do you need before you send the link? (1080×1080)

```text
node capture.mjs amalfi-mobile-2x
node build.mjs c-01
```

**30. `c-02`** First, choose how it opens. (1080×1080)

```text
node capture.mjs amalfi-gate-mobile-2x
node build.mjs c-02
```

Show the real “Roll the film” button. Do not add a hold instruction.

**31. `c-03`** Send your names, venue and plans. (1080×1080)

```text
node capture.mjs amalfi-mobile-2x amalfi-weekend-mobile-2x
node build.mjs c-03
```

**32. `c-04`** Try it on your phone. (1080×1080)

```text
node capture.mjs amalfi-weekend-mobile-2x
node build.mjs c-04
```

**33. `c-05`** Ready to send yours? Message me your date. (1080×1080)

```text
node capture.mjs amalfi-desktop-2x
node build.mjs c-05
```

Caption for this carousel: *Send me your date and the invitation you keep coming back to. We can start there.*

### Week 4: Roll and Wipe, with Carousel D

**34. `p06-amalfi`** Roll. (1080×1350)

```text
node capture.mjs amalfi-mobile-2x
node build.mjs p06-amalfi
```

**35. `s06-amalfi`** Roll. (1080×1920)

```text
node capture.mjs amalfi-mobile-2x
node build.mjs s06-amalfi
```

**36. `s06-amalfi-f2`** Roll., frame 2 (1080×1920)

```text
node build.mjs s06-amalfi-f2
```

**37. `p07-hamog`** Wipe. (1080×1350)

```text
node capture.mjs hamog-midwipe-mobile-2x
node build.mjs p07-hamog
```

**38. `s07-hamog`** Wipe. (1080×1920)

```text
node capture.mjs hamog-midwipe-mobile-2x
node build.mjs s07-hamog
```

**39. `d-01`** What changes when the budget changes? (1080×1080)

```text
node build.mjs d-01
```

**40. `d-02`** Essential. Start with a design you love. (1080×1080)

```text
node build.mjs d-02
```

Check the peso rate on the live page before building.

**41. `d-03`** Signature. Make the details yours. (1080×1080)

```text
node capture.mjs amalfi-gate-mobile-2x amalfi-gate-variant-mobile-2x
node build.mjs d-03
```

Check the peso rate on the live page before building.

**42. `d-04`** Bespoke. Start with your story. (1080×1080)

```text
node build.mjs d-04
```

Type only. Check the peso rate on the live page before building.

**43. `d-05`** Tell me your date and what you have in mind. (1080×1080)

```text
node build.mjs d-05
```

Caption for this carousel: *Already have a design in mind, or starting with a blank page? Message me your date and I’ll help you choose.*

### Week 5: Seven ways in

**44. `p08-collection`** Seven ways in. (1080×1350)

```text
node build.mjs p08-collection
```

**45. `s08-collection`** Seven ways in. (1080×1920)

```text
node build.mjs s08-collection
```

Leave the link sticker zone clear. The link opens all seven.

### Optional: Pairing, Weaving, Dress code

**46. `pair-01`** Do you picture rain or sunshine? (1080×1080)

```text
node capture.mjs escolta-turned-mobile-2x
node build.mjs pair-01
```

**47. `pair-02`** Rain in Escolta. (1080×1080)

```text
node capture.mjs escolta-gate-mobile-2x
node build.mjs pair-02
```

**48. `pair-03`** Sun in Praiano. (1080×1080)

```text
node build.mjs pair-03
```

**49. `pair-04`** Turn the dial. Roll the film. (1080×1080)

```text
node capture.mjs escolta-gate-mobile-2x amalfi-gate-mobile-2x
node build.mjs pair-04
```

The line was corrected from “Hold the film.” because the live button opens on one press.

**50. `pair-05`** City or coast? (1080×1080)

```text
node build.mjs pair-05
```

Caption for this carousel: *An umbrella in the rain or one in the sun? Tell me which invitation you’d open first.*

**51. `p09-weaving`** Look closer. (1080×1350)

```text
node capture.mjs habi-name-tala-desktop-2x
node build.mjs p09-weaving
```

**52. `s09-weaving`** Look closer. (1080×1920)

```text
node capture.mjs habi-name-tala-desktop-2x
node build.mjs s09-weaving
```

**53. `s09-weaving-f2`** Look closer., frame 2 (1080×1920)

```text
node capture.mjs habi-name-tala-desktop-2x
node build.mjs s09-weaving-f2
```

**54. `p10-dress-code`** What to wear. (1080×1350)

```text
node capture.mjs amalfi-attire-mobile-2x
node build.mjs p10-dress-code
```

**55. `s10-dress-code`** What to wear. (1080×1920)

```text
node capture.mjs amalfi-attire-mobile-2x
node build.mjs s10-dress-code
```

## Final turn

When PROGRESS.md has no open item, say:

```text
FINAL CHECK. Run node build.mjs once for everything, then open the three contact sheets in proof/ at 360 px per card. Check every name, seat count, suite, link, crop and price against the live product. List anything BLOCKED or FLAG. Do not publish.
```
