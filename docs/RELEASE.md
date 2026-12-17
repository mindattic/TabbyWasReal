---
layer: release
status: living
---
# TabbyWasReal — Release charter

## 1. What this is
A creepypasta browser game: an archived-forum ARG, a collage visual novel, nightmare runs and the bootleg shooter
Rapture Raiders, all telling the story of a man whose sister was erased from the world.

## 2. The milestone: TabbyWasReal 1.0 {#milestone}
- **Milestone:** "the full story, playable start to finish"
- **Published means:** a static page (`index.html`), played locally or hosted as a private artifact when the owner
  chooses.
- **The natural stopping point:** all seven pages, three Rapture Raiders sections (NES 1986, arcade 1995, the
  Kenoma), the finale and the post-ending forum state play through end to end.

## 3. Done when (acceptance checks)
1. build: every `js/*.js` passes `node --check`.
2. exists: `index.html` opens with no console errors.
3. signoff: the owner plays from the gate to the post-ending forum.

## 4. Epics, in priority order
| Priority | Epic (ticket) | What it delivers |
|---|---|---|
| 100 | TWR-T2 Tabby Was Real game | forum hub, visual novel, runner, shmup, finale |

## 5. Out of scope (not before this milestone)
- Touch controls for phones: the shooter and runner are keyboard or gamepad only for now.
- Recorded voice acting and music: everything is synthesized.

## 6. Current verified state
- 2026-12-16: every page, the runner and all three shooter sections were driven in headless Chrome with no page
  errors. Cling, cannon-only-while-clinging, crit flashing, explosion and jump-off were verified by state checks.
