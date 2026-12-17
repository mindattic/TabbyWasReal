# Tabby Was Real

A creepypasta game in one browser page. It mixes an archived conspiracy forum (the ARG), a collage visual novel,
nightmare runs that turn into an 8-bit platformer, and three playable versions of **Rapture Raiders**, a bootleg
1986 shooter that nobody can prove ever existed.

Andrew Hanson remembers his little sister Tabitha. Nobody else does. There are no birth records and no school
records, and every family photo has a gap the width of a seven-year-old. On his tenth birthday, June 3, 1978, at
Niagara Falls, a tall man in a gift shop sold them an Apple ][ floppy. He has spent forty-one years, a stretch of
antipsychotics, a twelve-year binge and every vacation looking for the game that took her. Like Polybius, the game
doesn't just take people. It eats the memory of them.

Now he is writing it all down from Room 12 of the Falls View Motor Inn. The window is only white, and the door is
chained from the inside. Every night the room is smaller and the game is better. Take your pills.

## Play

Open `index.html` in a desktop browser (Chrome, Edge or Firefox). No server or build step is needed. Use headphones.

- **Forum:** click threads. Highlight text, because some of it is hidden. Type `tabitha` anywhere.
- **Story:** click or press Space / Enter to advance. Number keys pick choices. Collage pieces can be dragged.
- **Rapture Raiders:** arrows move, **Z** fires, **X** raises the halo shield, **C** lets go or jumps, **P** pauses.
  Fly into a golden ship to cling to it. The rapid-fire cannon only works while you cling. The enemies all aim at
  you, so they hit the ship instead, and when it starts flashing you let go.
- **Running dreams:** tap ← → ← → to run and press ↑ or Space to jump.
- **The motel:** each of Andy's seven pages is a night. Click things in the room: the window, the door, the fridge,
  the nightstand drawer (a complete King James Gideon Bible with a reference lookup) and the laptop (a desktop with
  notes, the trash, `photos.zip` and, later, `garage/`). Some passwords are hidden in the forum, in dreams and on milk
  cartons as Bible ciphers (BOOK CHAPTER:VERSE:WORD). Some clues are not clues.
- **Pills:** every night ends at the bottle. Skip them and you see his dreams.

Progress is saved in `localStorage`. The forum footer link clears it.

## Structure

| File | What it is |
|---|---|
| `index.html`, `css/style.css` | the shell, CRT grain, scanlines and collage styles |
| `js/forum.js` | the RR Truther Board hub and the ARG threads |
| `js/novel.js` | the visual novel and collage engine (typewriter, words that get eaten, hotspots, red string) |
| `js/story.js`, `js/story2.js` | Andy's seven pages, the finale and the game configs |
| `js/motel.js` | the motel nights, the room getting worse, fridge, Gideon Bible, laptop desktop, pills, dreams, road trip |
| `js/reflect.js` | the reflection in the cabinet glass, and what stands behind you in it |
| `js/shmup.js` | Rapture Raiders: Axelay-style rolling ground, ship clinging, the impossible rear view, Yaldabaoth |
| `js/runner.js` | running nightmares rendered at falling resolution and colour depth until they become a game |
| `js/art.js` | procedural photos (with Tabby cut out, burned or smeared upward), clippings, documents, crayon drawings |
| `js/audio.js` | WebAudio chiptunes, a detuned lullaby, the drone, the choir |
| `assets/` | the source story page and its images, Niagara footage (`video/`), public-domain photos (`photos/`), the KJV (`bible/`), found media (`found/`, see `found/CREDITS.md`) |
| `docs/PHOTO_PROMPTS.md` | prompts for generating real photographs to replace the mock-ups (`assets/photos/gen/<slot>.jpg`) |

Add `#fast` to the URL for instant text when testing.

## Credits and licences

- Bible text: King James Version, public domain, from eBible.org.
- Photographs in `assets/photos/`: Library of Congress, from the John Margolies Roadside America collection, the
  Carol M. Highsmith Archive and the Detroit Publishing Company. All are public domain.
- Niagara Falls footage in `assets/video/`, from Wikimedia Commons:
  - `falls_wall`, `falls_up` and `falls_crowd`: "NiagaraKanadaHufeisenfall2006Mai.ogv" by Hedwig Storch, CC BY-SA 3.0.
  - `falls_view`: "Niagara Falls August, 2017 video.webm" by Visem, CC BY-SA 3.0.
  - All four clips are cut, slowed, reversed and degraded. These edits are shared under the same licence.
- Everything in `assets/found/` is listed in `assets/found/CREDITS.md`.
- `assets/images/` holds the original story's reference images. Before hosting publicly, check the rights to them;
  `image4` is signed third-party artwork.
