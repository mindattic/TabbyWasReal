# Photo prompts

The game ships with mock-ups: procedural "photos" and public-domain Library of Congress prints. To replace a mock-up with
a real-looking photograph, generate an image from the prompt below and save it as `assets/photos/gen/<slot>.jpg`. The game
picks it up automatically. Keep each file under about 300 KB (long side around 900 px, JPEG quality 70).

Add this style line to every prompt:

> Amateur 1970s snapshot on Kodak Instamatic 126 film, square-ish print with a white border, faded warm colour, soft focus,
> visible grain, slight light leak, flash falloff, imperfect framing, the subject a little off-centre. Not cinematic, not
> retouched, not HDR. The people are ordinary and fictional, and no one is famous.

## Waiting for a new picture

`souvenir` and `falls1900` have no generated picture: the old ones showed another town. Until they are generated they use the
Library of Congress prints. `rail_man`, `guests_pool` and `vending` are still the old pictures with the wrong background cropped or painted out.

## Generating them all at once

**With the OpenAI Images API (the usual way).** `python tools\gen_photos.py` generates every slot in
`tools/photo_jobs.json` that has no picture yet. It uses the `openai` key in MindAttic.Vault, or `OPENAI_API_KEY`, and
the model `gpt-image-2.6-sunburst`. Full-size originals go to `generated/<slot>.png` (git-ignored), so a rerun costs
nothing. Each picture is then installed into the game. To make one slot again, run
`python tools\gen_photos.py --redo rail_man`. `--dry-run` prints the prompts without calling the API.

**Through ChatGPT in the browser (Auto.ChatGPTNav, not built yet).**

`tools/photo_jobs.json` holds the 23 slots the game can use (the tables and lists below) as an Auto.ChatGPTNav job list, with the
style line already attached. Run the batch, Keep the pictures you like in its gallery, then hand them off. The
handoff resizes each kept picture, saves it to `assets/photos/gen/<slot>.jpg` and lists it in `manifest.js`:

```powershell
python -m autochatgptnav batch D:\Projects\MindAttic\TabbyWasReal\tools\photo_jobs.json --out D:\photos\tabby
python -m autochatgptnav gallery D:\photos\tabby --serve
python -m autochatgptnav handoff D:\photos\tabby\picks.json --run "python D:\Projects\MindAttic\TabbyWasReal\tools\install_photo.py {file} {target}"
```

To install a single picture by hand, run `python tools\install_photo.py <image> <slot>`. Run `--remove <slot>` to go
back to the mock-up.

## The slots the story uses

| slot | where it appears | prompt |
|---|---|---|
| `falls_family` | Part 1, the picture at the falls, the first time | The four of them on the American side on a wet evening just after rain, taken with the self-timer from a low wall: the father, the mother and a boy of almost thirteen on the left, facing the camera; on the right, apart from them, a girl of seven in a pink windbreaker up on her toes at the railing with her back to the camera. No part of her face. |
| `falls_three` | Part 1, the same print after she is gone | `falls_family` with the girl painted out and nothing else changed. In `tools/photo_jobs.json` a job with `from` and `box` repaints only that part of the picture and keeps every other pixel. |
| `birthday_gap` | Night 3, the album | A child's birthday party in a wood-paneled 1970s basement, 1976. A cake with candles, an avocado-green shag carpet, paper party hats. A mustached father, a mother with a perm, and a boy of 8 blowing out the candles. Between the boy and the mother there is an obvious empty space at the table, with an extra party hat on an empty chair. |
| `rail_man` | Night 2, the hotel window | Seen through a 1970s motel window, slightly out of focus: the walkway along the Niagara gorge at dawn, an iron railing, mist rising behind it. One ordinary man in a windbreaker stands at the rail with his back to the motel. He is too far away to know. No readable signs. |
| `girls_2018` | Night 7, "Find him" | A 1999 disposable-camera snapshot: a man in his mid-twenties holding a baby girl of about ten months, with a two-year-old girl holding his other hand, at a scenic overlook. Far in the background on the right, an ordinary man in a jacket and jeans stands at the railing with his back to the camera, looking at the view. |

## photos.zip, replacing the Library of Congress prints

Use the same slot name as the file, for example `souvenir.jpg`.

| slot | prompt |
|---|---|
| `souvenir` | A tacky 1970s souvenir and gift shop counter at the back of a tourist arcade in Niagara Falls: a glass counter with rabbit's-foot keychains, little wooden barrels, snow globes and postcards of the falls, and a small rack of computer floppy disks in plain manila sleeves. In the shadows behind the counter, a very tall shopkeeper is barely visible. Made-up hand-painted signs only, no real brand names. |
| `motel` | Two identical small white motel cottages with red trim in a 1970s motor court, with dusk and the parking lot empty. One cottage has its porch light on. |
| `motel2` | A 1970s motor inn office with a striped awning and a vacancy sign. Through the office window, a very tall figure stands behind the desk. |
| `falls1900` | Niagara Falls at dusk in 1987, seen from the New York side with the big curved falls on the left. A heavy plume of mist, and the colours washed out almost to white. |
| `arcade_out` | A small-town arcade storefront in the 1980s, at night, with neon. The sign is partly unlit. |
| `arcade_in2` | The back corner of an arcade in 1987. A row of cabinets, with one completely black, unbranded cabinet whose screen is the only light. |
| `arcade_in` | Coin-operated kiddie rides outside a 1980s arcade. A small figure in a red coat sits in a yellow ride car, facing away. |
| `mall` | A 1980s shopping mall atrium with skylights, fountains and an upper-level railing. Up on the railing, one tall dark-suited figure looks up at the skylight. |
| `corridor` | A long institutional hospital corridor in 1980, with green paint, buzzing fluorescent lights and a single open door at the end. |

## More slots (generated and wired in)

- `motel_window`: a cheap 1970s motel room from inside. The window is pure white light, with no outside visible at all, and a chain lock on the door.
- `envelope`: a manila interoffice envelope with a red string tie, slid under a motel room door. A black 3½-inch floppy disk peeks out with a typed label reading "RAPTURE RAIDERS".
- `garage`: a 1970s suburban garage converted into a workshop. A made-up beige late-1970s computer (a Kestrel 48, no real logos) on a workbench, a Sacred Heart of Jesus picture on the wall, a holy-water font by the door, and stacks of printer paper.
- `dolores`: a woman in her fifties in 1986, seen only from behind, kneeling to pray in a garage, with a rosary hanging from her hand.
- `milk_carton`: a 1970s waxed milk carton in a motel mini-fridge. The side panel reads "MISSING", but the photo on it is blank.
- `kestrel`: a 1985 Polaroid of the Kestrel 48, a made-up beige home computer with a separate floppy drive, on a garage workbench. Only lettering: a small KESTREL 48 badge.
- `bootleg_cart`: two cartridges on a motel bedspread: a normal charcoal Checkers cartridge with a printed label and a gold seal, and the bootleg in pale, cheap, warped grey plastic with mould flash, an empty square where the seal goes and a typed label with a ballpoint angel.
- `vending`: the motel's snack and soda machines at night under the walkway; one coil holds a single pink snowball, and every soda button shows the same plain pink can. No readable brands.
- `fog_drive`: not generated. It is the found photo `fog_road_2` with a SEP 14 '96 date stamp. The road is empty.
- `guests_pool`: a flash photo at night of six middle-aged and elderly guests in bathrobes standing around the lit motel pool in silence, all facing the camera.
- `road_rear`: the view out the rear window of a wood-sided station wagon on a two-lane highway at dusk, 1987, with the road receding.
- `rail_man`, `girls_2018`: the man was a tall figure in a suit until December 2026. He was repainted by hand as an ordinary man seen from
  behind; `tools/photo_jobs.json` has the new description if they are ever made again.
