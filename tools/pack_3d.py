"""Fetch CC0 models and textures from Poly Haven and pack each into one script file (assets/3d/<name>.js).

A page opened from disk may not fetch() files or hand file:// images to WebGL, so everything is embedded as data URIs.
Usage: python tools/pack_3d.py [name ...]      (no names: everything below). Needs Pillow.
"""
import base64, io, json, pathlib, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

try:
    from PIL import Image
except ImportError:  # python -I hides the user site folder
    import site
    sys.path.append(site.getusersitepackages())
    from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "3d"
MODELS = {  # Poly Haven id -> texture size
    "Television_01": 1024, "vintage_wooden_drawer_01": 1024, "classic_laptop": 1024, "fancy_picture_frame_01": 512,
    "mid_century_lounge_chair": 512, "vintage_suitcase": 512, "old_bed_frame": 512, "plastic_monobloc_chair_01": 512,
    "exterior_aircon_unit": 512, "metal_trash_can": 512, "industrial_wall_lamp": 512,
}
TEXTURES = {
    "dirty_carpet": 1024, "walnut_veneer": 1024, "quatrefoil_jacquard_fabric": 512, "velour_velvet": 512,
    "ceiling_interior": 1024, "white_stucco": 512, "concrete_floor_worn_001": 1024, "asphalt_02": 1024,
    "long_white_tiles": 512, "decrepit_wallpaper": 1024,
}

LOCAL = {"falls": "assets/found/photos/niagara_horseshoe.jpg"}  # the painting over the beds


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def jpeg(data, size, quality=80):
    im = Image.open(io.BytesIO(data)).convert("RGB")
    if max(im.size) > size:
        im.thumbnail((size, size), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "JPEG", quality=quality, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(out.getvalue()).decode()


def write(name, value):
    OUT.mkdir(parents=True, exist_ok=True)
    text = f"(TW.PACK = TW.PACK || {{}})[{json.dumps(name)}] = {json.dumps(value, separators=(',', ':'))};\n"
    (OUT / f"{name}.js").write_text(text, encoding="utf-8", newline="\n")
    print(f"{name}: {len(text) / 1e6:.2f} MB")


def model(name):
    node = json.loads(get(f"https://api.polyhaven.com/files/{name}"))["gltf"]["1k"]["gltf"]
    doc = json.loads(get(node["url"]))
    inc = {k: v["url"] for k, v in node["include"].items()}
    for b in doc["buffers"]:
        b["uri"] = "data:application/octet-stream;base64," + base64.b64encode(get(inc[b["uri"]])).decode()
    for i in doc.get("images", []):
        i["uri"], i["mimeType"] = jpeg(get(inc[i["uri"]]), MODELS[name]), "image/jpeg"
    write(name, json.dumps(doc, separators=(",", ":")))


def texture(name):
    files = json.loads(get(f"https://api.polyhaven.com/files/{name}"))
    pick = lambda *keys: next((files[k]["1k"]["jpg"]["url"] for k in keys if k in files), None)
    urls = {"d": pick("Diffuse", "diffuse", "col_01", "col_1", "Color"), "n": pick("nor_gl"), "r": pick("arm", "Rough")}
    write(name, {k: jpeg(get(u), TEXTURES[name]) for k, u in urls.items() if u})


def job(name):
    try:
        if name in LOCAL:
            write(name, jpeg((OUT.parent.parent / LOCAL[name]).read_bytes(), 768))
        else:
            (model if name in MODELS else texture)(name)
    except Exception as e:  # report every failure, then fail at the end
        return f"{name}: {e!r}"


if __name__ == "__main__":
    names = sys.argv[1:] or [*MODELS, *TEXTURES, *LOCAL]
    with ThreadPoolExecutor(8) as pool:
        bad = [r for r in pool.map(job, names) if r]
    print("\n".join(bad) or "all packed")
    sys.exit(bool(bad))
