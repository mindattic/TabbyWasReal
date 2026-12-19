# Tabby Was Real

<!-- mindattic:showcase -->
**[&#9654; Watch the tour and see screenshots on mindattic.com](https://mindattic.com/projects/tabbywasreal/)**
<!-- /mindattic:showcase -->

A creepypasta game in one browser page. It mixes an archived 1990s conspiracy board (the ARG), a collage visual novel,
nightmare runs that turn into an 8-bit platformer, and three playable versions of **Rapture Raiders**, an angel-robot
shooter that nobody can prove ever existed: a pale knockoff cartridge for the Orbiter console from 1987, a black arcade
cabinet from 1992 and the Kenoma at the end.

Andrew Hanson remembers his little sister Tabitha. Nobody else does. There are no birth records and no school
records, and every family photo has a gap the width of a seven-year-old. On his thirteenth birthday, June 3, 1987, in
Reno, on a "family vacation" that was really his father's gambling trip, a tall man in a casino gift shop gave them
a cartridge for the Orbiter: a cheap import, paler than a real one, no seal, a typed label with an angel drawn on in
pen. Tabby blew into it before they had ever put it in anything.

His father drank and gambled. On Andy's fifteenth birthday in June 1989, he drove drunk through a red light and
killed himself and a family of three. On the ward, as the machines went off, he said "Take care of your mom... and
Tabby": the only time anyone else ever said her name. Andy has spent twelve years, a stretch of antipsychotics, a
two-year binge, a math degree and every vacation looking for the game that took her. Like Polybius, the game doesn't
just take people. It eats the memory of them.

It is June 1999. He is twenty-four, an actuary with a wife, a two-year-old, a baby and the laptop he bought for
school in 1995, and a man on the board has offered him the 1.0 gold master: the 3½" disk Laddertop Software sent
gold on June 3rd, 1986, the one master that didn't go into a coffee can. It is to be handed over at the Rainbow Motor
Inn in Reno at midnight on Saturday, June 3rd, the minute he turns twenty-five, on a date that doesn't exist this
year. He drove out five days early, up US 395 through the desert, because nothing in his life has felt like it meant
anything since he was thirteen. He eats out of the vending machine, and the other guests already know his name, his
job and his middle name, though he never told them. At night, when everyone should be asleep, he can hear them
talking about him through the wall. He is writing it all down from Room 12. The window is only white, and the door is
chained from the inside. Every night the room is smaller and the game is better. Take your pills.

## Play

Open `index.html` in a desktop browser (Chrome, Edge or Firefox). No server or build step is needed. Use headphones.

- **Forum:** click threads. Highlight text, because some of it is hidden. Type `tabitha` anywhere.
- **Story:** click or press Space / Enter to advance. Number keys pick choices. Collage pieces can be dragged.
- **Rapture Raiders:** arrows move, **Z** fires, **X** raises the halo shield, **C** lets go or jumps, **P** pauses.
  Fly into a golden ship to cling to it. The rapid-fire cannon only works while you cling. The enemies all aim at
  you, so they hit the ship instead, and when it starts flashing you let go.
- **Running dreams:** tap ← → ← → to run and press ↑ or Space to jump.
- **The motel:** each of Andy's seven pages is a night: a drive or a walk to the vending machine, the guests, the
  room, the whispers through the wall, then the pills. Click things in the room: the window, the door, the fridge,
  the nightstand drawer (a complete King James Gideon Bible with a reference lookup) and his 1995 laptop
  and his grey candy-bar cell phone, which has had no service since Bishop (the laptop has to be restarted sometimes, and the BIOS screen goes by fast; dial-up at 28.8; `Links.htm` holds the old home pages he keeps bookmarked; PagerPal, where someone called 2P is always online; IRC, where the board talks about him in #rapture-raiders; also notes, the trash, `photos.zip` and, later, `garage/`). Some passwords are hidden in the forum, in dreams and on milk
  cartons as Bible ciphers (BOOK CHAPTER:VERSE:WORD). Some clues are not clues.
- **The chapel:** on nights 2, 4 and 6 the walk to the vending machine goes a little farther, to the Silver Bells
  Chapel (open 24 hours, no waiting), where the laundry room was. A baptism with nobody to baptize and a register of
  everyone who was received, a drive-up confessional that confesses to Andy, and a requiem Mass for persons who were
  not. What you answer there comes back at the end.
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
| `js/chapel.js` | the Silver Bells Chapel across the lot: the baptism register, the drive-up confessional, the requiem and the cup |
| `js/reflect.js` | the reflection in the cabinet glass, and what stands behind you in it |
| `js/shmup.js` | Rapture Raiders: Axelay-style rolling ground, ship clinging, the impossible rear view, Yaldabaoth |
| `js/runner.js` | running nightmares rendered at falling resolution and colour depth until they become a game |
| `js/main.js`, `js/util.js` | start-up, the flow from forum to story to motel, saving, shared helpers |
| `js/art.js` | procedural photos (with Tabby cut out, burned or smeared upward), clippings, documents, crayon drawings |
| `js/audio.js` | WebAudio chiptunes, a detuned lullaby, the drone, the choir |
| `assets/` | the source story page and its images, the Reno background clips (`video/`), public-domain photos (`photos/`), the KJV (`bible/`), found media (`found/`, see `found/CREDITS.md`) |
| `assets/photos/gen/` | generated photographs (`manifest.js` lists which slots have one; the rest use mock-ups) |
| `tools/` | `gen_photos.py` (OpenAI Images API), `install_photo.py`, `make_clips.py` (ffmpeg) and their job lists |
| `docs/PHOTO_PROMPTS.md` | every photo slot, where it appears and its prompt |
| `docs/RELEASE.md` | the 1.0 milestone and what has been verified |

Add `#fast` to the URL for instant text when testing.

## Credits and licences

- Bible text: King James Version, public domain, from eBible.org.
- Photographs in `assets/photos/`: Library of Congress, from the John Margolies Roadside America collection, the
  Carol M. Highsmith Archive and the Detroit Publishing Company. All are public domain.
- The background clips in `assets/video/` (`reno_view`, `reno_wall`, `reno_crowd`, `reno_up`) are slow pans over
  stills generated for this game with the OpenAI Images API (`tools/video_jobs.json`, `tools/make_clips.py`).
- Photographs in `assets/photos/gen/` were generated for this game with the OpenAI Images API
  (`tools/photo_jobs.json`). The people in them are fictional.
- Everything in `assets/found/` is listed in `assets/found/CREDITS.md`.
- `assets/images/` holds the original story's reference images. Before hosting publicly, check the rights to them;
  `image4` is signed third-party artwork.
