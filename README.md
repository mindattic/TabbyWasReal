# Tabby Was Real

A creepypasta game in one browser page. It mixes an archived conspiracy forum (the ARG), a collage visual novel,
nightmare runs that turn into an 8-bit platformer, and three playable versions of **Rapture Raiders**, a bootleg
1986 shooter that nobody can prove ever existed.

Andrew Hanson remembers his little sister Tabitha. Nobody else does. There are no birth records and no school
records, and every family photo has a gap the width of a seven-year-old. He has spent thirty-three years, a stretch
of antipsychotics, a twelve-year binge and every vacation looking for the game that took her. Like Polybius, the
game doesn't just take people. It eats the memory of them.

## Play

Open `index.html` in a desktop browser (Chrome, Edge or Firefox). No server or build step is needed. Use headphones.

- **Forum:** click threads. Highlight text, because some of it is hidden. Type `tabitha` anywhere.
- **Story:** click or press Space / Enter to advance. Number keys pick choices. Collage pieces can be dragged.
- **Rapture Raiders:** arrows move, **Z** fires, **X** raises the halo shield, **C** lets go or jumps, **P** pauses.
  Fly into a golden ship to cling to it. The rapid-fire cannon only works while you cling. The enemies all aim at
  you, so they hit the ship instead, and when it starts flashing you let go.
- **Running dreams:** tap ← → ← → to run and press ↑ or Space to jump.

Progress is saved in `localStorage`. The forum footer link clears it.

## Structure

| File | What it is |
|---|---|
| `index.html`, `css/style.css` | the shell, CRT grain, scanlines and collage styles |
| `js/forum.js` | the RR Truther Board hub and the ARG threads |
| `js/novel.js` | the visual novel and collage engine (typewriter, words that get eaten, hotspots, red string) |
| `js/story.js`, `js/story2.js` | Andy's seven pages, the finale and the game configs |
| `js/shmup.js` | Rapture Raiders: Axelay-style rolling ground, ship clinging, the impossible rear view, Yaldabaoth |
| `js/runner.js` | running nightmares rendered at falling resolution and colour depth until they become a game |
| `js/art.js` | procedural photos (with Tabby cut out, burned or smeared upward), clippings, documents, crayon drawings |
| `js/audio.js` | WebAudio chiptunes, a detuned lullaby, the drone, the choir |
| `assets/` | the source story page and its images |

Add `#fast` to the URL for instant text when testing.
