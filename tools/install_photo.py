"""
Install one generated photograph into the game.

    python tools/install_photo.py <image> <slot>
    python tools/install_photo.py --remove <slot>

Shrinks the picture to a long side of 900 px, saves it as JPEG quality 70 to assets/photos/gen/<slot>.jpg, and
adds <slot> to TW.GEN in assets/photos/gen/manifest.js so the game uses it in place of the mock-up. --remove takes
the slot out of the manifest (the file stays). Auto.ChatGPTNav's handoff calls this once per kept picture:

    python -m autochatgptnav handoff <out>\\picks.json --run "python tools\\install_photo.py {file} {target}"

Needs Pillow (pip install pillow).
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, "assets", "photos", "gen")
MANIFEST = os.path.join(GEN, "manifest.js")
LONG_SIDE, QUALITY = 900, 70


def read_slots():
    with open(MANIFEST, encoding="utf-8", newline="") as f:
        text = f.read()
    m = re.search(r"TW\.GEN\s*=\s*(\[[^\]]*\])", text)
    if not m:
        sys.exit(f"no TW.GEN = [...] in {MANIFEST}")
    return text, m, json.loads(m.group(1).replace("'", '"'))


def write_slots(slots):
    text, m, _ = read_slots()
    new = text[:m.start(1)] + json.dumps(sorted(set(slots))).replace('"', "'") + text[m.end(1):]
    with open(MANIFEST, "w", encoding="utf-8", newline="") as f:
        f.write(new)


def install(image, slot):
    from PIL import Image
    if not re.fullmatch(r"[a-z0-9_]+", slot):
        sys.exit(f"slot must be lower-case letters, digits and _: {slot!r}")
    im = Image.open(image)
    im = im.convert("RGB")
    im.thumbnail((LONG_SIDE, LONG_SIDE), Image.LANCZOS)
    dest = os.path.join(GEN, slot + ".jpg")
    im.save(dest, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    _, _, slots = read_slots()
    write_slots(slots + [slot])
    print(f"{slot}: {dest} ({os.path.getsize(dest) // 1024} KB, {im.width}x{im.height}), listed in manifest.js")


def main(argv):
    if len(argv) == 2 and argv[0] == "--remove":
        _, _, slots = read_slots()
        write_slots([s for s in slots if s != argv[1]])
        print(f"{argv[1]}: removed from manifest.js")
        return 0
    if len(argv) != 2:
        print(__doc__)
        return 2
    install(argv[0], argv[1])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
