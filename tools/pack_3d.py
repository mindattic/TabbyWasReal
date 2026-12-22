"""Fetch CC0 models and textures from Poly Haven and pack each into one script file (assets/3d/<name>.js).

A page opened from disk may not fetch() files or hand file:// images to WebGL, so everything is embedded as data URIs.
Usage: python tools/pack_3d.py [name ...]      (no names: everything below). Needs Pillow.
"""
import base64, io, json, pathlib, re, sys, urllib.request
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
    "brass_candleholders": 512, "brass_goblets": 512, "wheelchair_01": 512,
    "fern_02": 1024, "shrub_04": 1024, "potted_plant_04": 512, "painted_wooden_chair_01": 512,
}
KEEP = {  # of a set, only these pieces
    "brass_candleholders": r"_0[13]$", "brass_goblets": r"_02$",
}
TEXTURES = {
    "dirty_carpet": 1024, "walnut_veneer": 1024, "quatrefoil_jacquard_fabric": 512, "velour_velvet": 512,
    "ceiling_interior": 1024, "white_stucco": 512, "concrete_floor_worn_001": 1024, "asphalt_02": 1024,
    "long_white_tiles": 512, "decrepit_wallpaper": 1024, "bark_brown_02": 1024, "forest_leaves_03": 1024,
    "floor_tiles_06": 1024, "interior_tiles": 1024, "painted_metal_shutter": 512, "painted_plaster_wall": 512,
}

LOCAL = {"falls": "assets/found/photos/niagara_horseshoe.jpg", "glass_angel": "assets/found/photos/angel_stained_glass.jpg"}  # the painting over the beds; the chapel window


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def prune(doc, blob, keep):
    """Drop the nodes whose name does not match `keep`, and every mesh, material, image and byte only they used."""
    nodes = [n for n in doc["nodes"] if re.search(keep, n["name"])]
    assert nodes and not any("children" in n for n in nodes), [n["name"] for n in doc["nodes"]]
    doc["nodes"], doc["scenes"] = nodes, [{"nodes": list(range(len(nodes)))}]

    def remap(key, holders):  # holders: (dict, field) pairs pointing into doc[key]
        used = sorted({h[f] for h, f in holders})
        for h, f in holders:
            h[f] = used.index(h[f])
        doc[key] = [doc[key][i] for i in used]

    remap("meshes", [(n, "mesh") for n in nodes])
    prims = [p for m in doc["meshes"] for p in m["primitives"]]
    remap("materials", [(p, "material") for p in prims])
    refs = []

    def walk(o):
        for k, v in o.items():
            if isinstance(v, dict):
                if k.endswith("Texture"):
                    refs.append((v, "index"))
                walk(v)
    for m in doc["materials"]:
        walk(m)
    remap("textures", refs)
    remap("images", [(t, "source") for t in doc["textures"]])
    remap("accessors", [(p, "indices") for p in prims] + [(p["attributes"], a) for p in prims for a in p["attributes"]])
    remap("bufferViews", [(a, "bufferView") for a in doc["accessors"]])
    out = b""
    for v in doc["bufferViews"]:
        at = v.get("byteOffset", 0)
        v["byteOffset"] = len(out)
        out += blob[at:at + v["byteLength"]]
        out += b"\0" * (-len(out) % 4)
    doc["buffers"][0]["byteLength"] = len(out)
    return out


def cutout(data, alpha, size):
    """A leaf: its colour with its outline as transparency (the JPEG in the glTF has none)."""
    im, a = Image.open(io.BytesIO(data)).convert("RGB"), Image.open(io.BytesIO(alpha)).convert("L")
    im.putalpha(a.resize(im.size))
    im.thumbnail((size, size), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "WEBP", quality=80)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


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
    files = json.loads(get(f"https://api.polyhaven.com/files/{name}"))
    node = files["gltf"]["1k"]["gltf"]
    doc = json.loads(get(node["url"]))
    inc = {k: v["url"] for k, v in node["include"].items()}
    blob = get(inc[doc["buffers"][0]["uri"]])
    if name in KEEP:
        blob = prune(doc, blob, KEEP[name])
    doc["buffers"][0]["uri"] = "data:application/octet-stream;base64," + base64.b64encode(blob).decode()
    leaves = {doc["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
              for m in doc["materials"] if "Alpha" in files and m.get("alphaMode")}
    for n, i in enumerate(doc.get("images", [])):
        if n in leaves:
            i["uri"], i["mimeType"] = cutout(get(inc[i["uri"]]), get(files["Alpha"]["1k"]["png"]["url"]), MODELS[name]), "image/webp"
            continue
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
