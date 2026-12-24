# NAMAMASKO PO! × KAPITBATI

Barangay Batong Malake, Los Baños. Christmas 2026.

**The idea:** the site is Batong Malake's own street on Christmas Eve. You knock, the door opens onto the Sangguniang Barangay and Sangguniang Kabataan, and you give a greeting. Every approved greeting switches on one real light in the street: a parol, a window or a star.

| Page | What it is |
| --- | --- |
| `/` | The door, the Christmas card, the greeting form (`#magbigay`), the street |
| `/p/<token>` | One shared greeting: "May pamasko sa iyo si …!" |
| `/kapitbati` | The lit street, all approved greetings, and scenes from the TV show |
| `/kapitbati/tv` | Full-screen show for a TV or LED wall: eight worlds and a QR code |
| `/admin` | Moderation, photos, and the switch that closes submissions |

## Launch

1. **Supabase.** Create a project (Singapore region is nearest). Open the SQL Editor, paste all of `supabase/migrations/20261224000000_release_01.sql`, and run it once.
2. **Turn off public sign-ups:** Authentication → Sign In / Providers → "Allow new users to sign up" → off.
3. **Make an admin.** Authentication → Users → Add user, with a strong password. Then in the SQL Editor, using that person's email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'EMAIL-HERE';
   ```
4. **Vercel.** Import this repository and set the four variables in `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` is a secret. Set `NEXT_PUBLIC_SITE_URL` to the final address, because the TV's QR code points there. Deploy.
5. **Try it for real.** Send a greeting from a phone, light it in `/admin`, check that it appears on `/kapitbati`, then take it down and erase it.
6. **Photos.** The group photo is already built in (`public/art/group.webp`). Community photos for the TV's album go in `/admin` → Mga larawan, and stay private until someone presses Aprubahan.

With no keys set, the site still runs: the street is dark and the form says it is closed.

The database starts empty. Test greetings exist only in the local test stack and never reach it.

## How greetings are protected

- Everything sent is private until an admin approves it. The database enforces this, not just the website.
- Phone numbers, emails, links, social handles and house addresses are refused, in the browser and again on the server.
- Every greeting has a sender name. "Anonymous" and similar are refused. Names are stored as `self_declared`, because nobody has checked them.
- The name is remembered only on the sender's own device.
- A share link holds a random token and nothing personal. It opens at once if nothing was flagged, waits for a moderator if something was, and stops working if the greeting is hidden or erased.
- Insults, threats, curses, slurs and sexual words are refused before sending, in Tagalog and English, including disguised spellings such as `g@go` or `g a g o`. The server checks again. Signs of self-harm get the NCMH crisis hotline instead of a scolding.
- Messages that may be negative, and anything about money or campaigns, are flagged and stay closed until a moderator reads them. A word list cannot catch sarcasm, so read each greeting before approving it. The lists are in `lib/kindness.ts`.
- No one can edit a resident's words, admins included. They can show, hide, feature or erase.
- IP addresses are not stored. A keyed hash that changes daily limits each connection to 30 greetings an hour, and is deleted after a day as new greetings come in.
- Uploaded photos are re-encoded in the browser, which removes GPS data.

## Development

```bash
npm install
npm run stack:up        # real Postgres, Auth, REST and Storage in Docker; writes .env.local
npm run build
npm test                # unit tests
npm run test:security   # attacks the database directly
npm run test:e2e        # the full path, on phone, desktop and TV sizes
npm run stack:down
```

`npm run art` redraws every decoration (`scripts/build-art.mjs`). `scripts/cut-group.py` removes the background from a group photo without altering anyone in it.

`npm run fonts` rebuilds the font subsets (needs `pip install fonttools brotli`). Fraunces and Plus Jakarta Sans are under the SIL Open Font License.

## Good to know

- **Messenger.** On phones the button opens the phone's own share sheet, where Messenger is listed. On computers it copies the link. Facebook gives websites no way to post for someone or to see who they are.
- **Music** starts when a visitor presses "Buksan ang Pinto": "We Wish You a Merry Christmas", "Jingle Bells" and "Silent Night", all public domain and played as bells by the browser. There is no audio file and no license to pay. The round button mutes it, and that choice is remembered. The TV page is silent.
- **The barangay hall** is an illustration drawn from a photo of the real building (`scripts/build-art.mjs`).
- **Clothing in the group photo is unchanged.** No Christmas wardrobe was supplied, and nobody's picture was generated or edited beyond removing the background.
- **Verified identity** is not offered. The database can already tell verified names from self-declared ones.

## Not built yet

The wardrobe pipeline, the printable QR kit, CSV/JSON export, the one-click New Year switch and the permanent archive.
