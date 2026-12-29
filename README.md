# CASA: The Intramuros Edition
G. Studio Unfold. Static site, no build step. Serve the folder over HTTPS.

| Change | Where |
|---|---|
| Names, date, venues, story, entourage, dress code, gifts, photos | `js/wedding.js` |
| Colours, type, spacing | tokens at the top of `css/casa.css` |
| Door timeline | `js/door.js` |
| Photos | `assets/photos/<name>-800.webp` and `<name>-1600.webp` |

## Turn on shared RSVP
Already on for this wedding (tables `casa_*`). With `url` and `key` empty, replies stay on the guest's own device and the page says so.
For another couple, use a separate database, or rename the `casa_*` tables and functions:
1. Run `backend/schema.sql` in the Supabase SQL editor.
2. Add the host key (stored only as a hash):
   `insert into casa_host(key_hash) values (encode(sha256(convert_to('YOUR LONG PASSPHRASE','UTF8')),'hex'));`
3. Put the project URL and publishable key in `rsvp` in `js/wedding.js`.
4. Open "Para sa ikakasal" at the foot of the page to create guest links.

## Links
`?g=CODE` personal link with seat allocation. `?to=Name` name only. `?petsa=YYYY-MM-DD` previews another date.

## Replace before sending to guests
Couple photos (AI-generated), names, story, entourage, greetings and gift accounts (samples).

## Credits
Wood: "Dark Wood", Poly Haven (CC0).
