---
layer: release
status: living
---
# TabbyWasReal — Release charter

## 1. What this is
A creepypasta browser game: an archived-forum ARG, a collage visual novel, seven motel nights, nightmare runs and the
bootleg shooter Rapture Raiders, all telling the story of a man whose sister was erased from the world. In June 1999 Andy, 24,
waits at the Rainbow Motor Inn in Niagara Falls for the 1.0 gold master on a 3½" disk from 1986.

## 2. The milestone: TabbyWasReal 1.0 {#milestone}
- **Milestone:** "the full story, playable start to finish"
- **Published means:** a static site (`index.html` and `assets/`), played locally or hosted at mindattic.com/tabbywasreal/
  through `/release` (`run.ps1 -Redeploy`) when the owner chooses.
- **The natural stopping point:** all seven parts, the evening in Room 12, the scenes with the game in them (the pale cartridge
  1987, the black cabinet 1992, the master disk 1999), the whole of Rapture Raiders, and the board after the end play through.

## 3. Done when (acceptance checks)
1. build: every `js/*.js` passes `node --check`.
2. exists: `index.html` opens with no console errors.
3. signoff: the owner plays from the gate to the post-ending forum.

## 4. Epics, in priority order
| Priority | Epic (ticket) | What it delivers |
|---|---|---|
| 100 | TWR-T2 Tabby Was Real game | forum hub, visual novel, runner, shmup, ending |
| 90 | TWR-T31 The world in 3D | rooms, glass, drives and dream walks in Babylon.js, a motel room and walkway you walk around in with the mouse |

## 5. Out of scope (not before this milestone)
- Recorded voice acting and music: everything is synthesized.
- Clearing the rights to `assets/images/` (the original story's reference images) is required before public hosting,
  not before the milestone.

## 6. Current verified state
- 2026-12-16: every page, the runner and all three shooter sections were driven in headless Chrome with no page
  errors. Cling, cannon-only-while-clinging, crit flashing, explosion and jump-off were verified by state checks.
- 2026-12-18: after the setting changed (TWR-T16 to TWR-T18), night 1, night 2, page 1 and page 3 were driven in headless
  Chrome with no page errors. Nights 3 to 7, pages 2 and 4 to 7 and the finale were only syntax-checked.
- 2026-12-18 (TWR-T28): the Silver Bells Chapel visits (nights 2, 4, 6) and the St. Amelia's bulletins thread.
- 2026-12-22 (TWR-T31): every 3D set was opened in headless Chrome at 1280x720 (60 fps on the owner's machine) with no page
  errors. The 1987 sleep ending and a dream walk were run to completion, and the no-WebGL fallbacks were opened. Not played
  through by a person yet.
- 2026-12-22 (TWR-T38 to TWR-T42): all seven rooms, the walkway, the milk carton, the 1987 game, the arcade and the dream were
  opened in headless Chrome with no page errors. Night 1 was run from the drive to the first page, and mouse look, hold-to-walk,
  levelling and right-click were driven with real mouse events.
- 2026-12-22 (TWR-T47, TWR-T48): the gate, forum, room, choices, collage, a dream run and the 1987 game were photographed at
  360x640, 390x844, 844x390, 768x1024, 1024x768, 1366x768 and 2560x1080 with nothing cut off. The gate, a thread, walking,
  inspecting, a choice and the 1987 game were driven by touch events, by keys alone and by a simulated gamepad in headless
  Chrome. Not tried on a real phone or with a real gamepad yet.
- 2026-12-22 (TWR-T45): the three chapel visits (nights 2, 4 and 6) were each played to the end in headless Chrome with keys
  only and no page errors; without WebGL they fall back to the flat drawing.
- 2026-12-22 (TWR-T46): pages 2 to 7 were each played to the end in headless Chrome by keys alone with no page errors, with the
  1987 game ended at once and the dream runs jumped to their finish. The new rooms and the four dream corridors were
  photographed (60 fps in the corridors on the owner's machine), four rooms also at 390x844 and with WebGL turned off. Not played through
  by a person yet.
- 2026-12-22: released to mindattic.com/tabbywasreal/. All 155 live files matched the build, and the live gate and the chapel's
  confessional opened in headless Chrome with no script errors.
- 2026-12-23 (TWR-T118): the story was rewritten as one evening; the chapel, the seven nights and the separate finale named in
  the entries above are gone. All seven parts were played to the end by a script in headless Chrome with no page errors (the shooter
  scenes were ended early), every board thread and web page was opened, and Room 12 was photographed at 390x844, 844x390, 1024x768,
  1280x720 and 2560x1080. Not played through by a person, on a real phone or with a real gamepad yet.
