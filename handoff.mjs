import fs from 'fs'; import { ASSETS } from './assets.mjs';
const by = Object.fromEntries(ASSETS.map(a => [a.id, a])), g = x => ASSETS.filter(a => a.group === x).map(a => a.id), ps = n => ASSETS.filter(a => a.id.startsWith('p' + n + '-') || a.id.startsWith('s' + n + '-')).map(a => a.id);
const order = [['Launch', g('launch')], ['Week 1: Push and Part, with Carousel A', [...ps('01'), ...ps('02'), ...g('A')]], ['Week 2: Pull, with Carousel B', [...ps('03'), ...g('B')]], ['Week 3: Turn and Break, with Carousel C', [...ps('04'), ...ps('05'), ...g('C')]], ['Week 4: Roll and Wipe, with Carousel D', [...ps('06'), ...ps('07'), ...g('D')]], ['Week 5: Seven ways in', ps('08')], ['Optional: Pairing, Weaving, Dress code', [...g('pairing'), ...ps('09'), ...ps('10')]]];
const cap = { launch: 'Would you turn the dial or break the seal? Comment “UNFOLD” and I’ll send you all seven to try on your phone.', A: 'Who would you send the first link to? Comment “UNFOLD” to open a sample invitation.', B: 'A table for three can become dinner for two. Comment “UNFOLD” to see the guest experience.', C: 'Send me your date and the invitation you keep coming back to. We can start there.', D: 'Already have a design in mind, or starting with a blank page? Message me your date and I’ll help you choose.', pairing: 'An umbrella in the rain or one in the sun? Tell me which invitation you’d open first.' };
let n = 0, last = {}; const all = order.flatMap(o => o[1]); if (new Set(all).size !== ASSETS.length || all.length !== ASSETS.length) throw Error('order does not cover every asset once');
for (const a of ASSETS) last[a.group] = a.id;
let o = `# Codex Handoff: G. Studio Unfold

One asset per generation: ${ASSETS.length} assets, plus one setup turn.

**How to use this**

1. Codex clones this branch and follows the **Starter prompt**. It sets up, reports, and stops. The computer needs Node 20 or newer and FFmpeg. Georgia is used if installed; if not, the bundled Gelasio is.
2. Say \`NEXT\` for each asset. Say \`REDO <id>: <change>\` to fix one. Say \`SKIP <id>\` to pass.

## Starter prompt

\`\`\`text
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
\`\`\`

## Settled, do not reopen

- **Casa de Piedra copy:** “Break the seal to open your letter.” replaces “Three taps”. The live seal opens on one press.
- **pair-04 copy:** “Turn the dial. Roll the film.” replaces “Hold the film.”
- **d-03:** the dark red Miguel & Clara version is the second variation.
- **d-04:** type only. Add a sketch only if Bons supplies one. Never generate one.
- **Small labels:** stay at 24px on the master. The preflight WARN is expected.

## Build order

`;
const note = { 'launch-02': 'Run `node record.mjs`, not build.mjs. The current cut shows opening, details and reply. The brief also wants the gallery first: film the live hub collection for the first 45 frames at the same size, make one hard cut into Habí, hide the Netlify badge, and keep the total at 900 frames. Then inspect 12 evenly spaced frames, including the first three seconds.', 'c-02': 'Show the real “Roll the film” button. Do not add a hold instruction.', 'pair-04': 'The line was corrected from “Hold the film.” because the live button opens on one press.', 'd-04': 'Type only. Check the peso rate on the live page before building.', 'd-02': 'Check the peso rate on the live page before building.', 'd-03': 'Check the peso rate on the live page before building.', 'a-05': 'The page counts down to the wedding, so recapture close to posting day.', 's02-hardin': 'Leave the poll zone clear. The question “Garden or courtyard?” is typed in Instagram.', 's03-habi': 'Leave the link sticker zone clear.', 's08-collection': 'Leave the link sticker zone clear. The link opens all seven.', 'b-02': 'Uses the preview Host Desk. Keep the name and status together.', 'b-03': 'Never present the 3 reserved seats as confirmed. Confirmed is 2.', 'b-04': 'Kuya Dante is product sample data. Do not add a dietary note to Cora.', 'launch-06': 'When this passes, all six launch files are done. Remind Bons to check the mixed square and portrait preview before posting.' };
for (const [t, ids] of order) { o += `### ${t}\n\n`; for (const id of ids) { const a = by[id]; n++; o += `**${n}. \`${id}\`** ${a.title} (${a.w === 1080 ? '1080×1350 MP4' : `1080×${a.h / 2}`})\n\n`; const shots = (a.shots || []).filter(s => /-2x$/.test(s)); o += `\`\`\`text\n${a.video ? 'node record.mjs' : `${shots.length ? `node capture.mjs ${shots.join(' ')}\n` : ''}node build.mjs ${id}`}\n\`\`\`\n\n`; if (note[id]) o += `${note[id]}\n\n`; if (cap[a.group] && last[a.group] === id) o += `Caption for this carousel: *${cap[a.group]}*\n\n`; } }
o += `## Final turn\n\nWhen PROGRESS.md has no open item, say:\n\n\`\`\`text\nFINAL CHECK. Run node build.mjs once for everything, then open the three contact sheets in proof/ at 360 px per card. Check every name, seat count, suite, link, crop and price against the live product. List anything BLOCKED or FLAG. Do not publish.\n\`\`\`\n`;
fs.writeFileSync('CODEX-HANDOFF.md', o); console.log('generations', n);
