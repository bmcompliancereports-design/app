# Discovery and navigation (Phase 04)

## Looking closer
| Stage | What happens | Length |
|---|---|---|
| A | The material answers and the cover presses forward slightly | 200 to 220 ms |
| B | The same picture travels from the sheet into the close view. Words follow | 580 ms. Going back takes 460 ms |
| C | The real invitation opens as its own page | One tap |

- A closed cover travels as artwork. An opened cover travels as the real first screen.
- Tap a name, or "Look closer". Going straight in needs no close view: "Open the invitation" or "Open it" is on every opened cover.
- Back during the movement stops it and closes the view.

## Copy checked against the real invitations
| Requested | Used | Why |
|---|---|---|
| Hamog: "two names are waiting" | "a lake is waiting" | The names are already readable through the mist. The lake is what appears |
| Casa Intramuros: "Knock on" | "Open a pair of capiz doors" | There is no knock. A button or a drag opens them |
| Casa de Piedra: "unfold a letter addressed to you" | "open a folio held in your name" | It calls itself a folio, and shows the guest's name |
| "Someone left you a letter." | "This one came sealed." | Same reason |

The other four were used as written.

## Matched cuts
They play when a visitor takes a suggestion. Each uses the original covers, meets at a shared shape, and lands exactly on the next sheet. A tap skips it.

| Cut | Meets at |
|---|---|
| Habí to Hamog | Weave thins into condensation |
| Hamog to Escolta | A clearing in the glass becomes the dial |
| Escolta to Amalfi | Brass circle, striped parasol |
| Amalfi to Hardin | The round shadow fills with leaves |
| Hardin to Casa Intramuros | The hanging beads become the light between the doors |
| Casa Intramuros to Casa de Piedra | Wood grain thins into paper |
| Casa de Piedra to the blank card | Paper becomes the blank invitation |

Any other order uses a soft cut between two details.

## Index and count
- The mark at the right edge opens the index. "03 / 07 explored" is made from the registry.
- "Explored" counts a cover opened here, or a link followed. It never says an invitation was finished.
- `sessionStorage` holds invitation names only: `seven.opened`, `seven.left`, `seven.back`. No guest information.

## Suggestions
Shown after a visit or after closing the close view, only if that invitation was explored. The nearest unexplored one is offered, going forward from there. It can be closed, and it leaves when the visitor scrolls on. After all seven, it offers the blank card.

## Links
- `?piece=id` shows the sheet. `&look` shows the close view. `&open` goes to the invitation.
- Guest demonstration parameters are kept in the registry addresses.

## Sound
Only one page is ever open, so two invitations cannot play together. The hub's opening sound is stopped before an invitation opens.

## Phase 05
Collection, The Studio, Rates & Details and Inquire appear on the first screen, in the index and at the top of the second half. Each moves focus to its heading, and Back returns to where the visitor was.

## After the correction pass
Actions are named Open invitation, View details and Close preview. The index also leads to Rates and Inquire. Every opening and every cut can be cancelled at any moment. See `CORRECTIONS.md`.
