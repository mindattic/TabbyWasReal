"""
Generate the game's photographs with the OpenAI Images API and install them.

    python tools/gen_photos.py                    every slot in tools/photo_jobs.json not generated yet
    python tools/gen_photos.py falls_family rail_man   only these slots
    python tools/gen_photos.py --redo rail_man    generate this slot again
    python tools/gen_photos.py --dry-run          print the prompts and the request count, call nothing

The key is read from MindAttic.Vault (%APPDATA%\\MindAttic\\LLM\\providers.json, provider "openai"), or from
OPENAI_API_KEY when that is set. Each slot's full-size picture is kept in generated/<slot>.png (git-ignored, so a
rerun skips it and costs nothing), then tools/install_photo.py shrinks it into assets/photos/gen/<slot>.jpg and lists
it in manifest.js.

Options: --model (default gpt-image-2.6-sunburst; gpt-image-2.6-flare is faster and cheaper), --quality VALUE (sent only
when given), --jobs FILE.
"""
import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "generated")
API = "https://api.openai.com/v1/images/generations"
SIZES = {"1:1": "1024x1024", "4:3": "1536x1024", "3:2": "1536x1024", "3:4": "1024x1536", "2:3": "1024x1536"}

sys.path.insert(0, HERE)
import install_photo  # noqa: E402


def api_key():
    if os.environ.get("OPENAI_API_KEY"):
        return os.environ["OPENAI_API_KEY"].strip()
    path = os.path.join(os.environ.get("APPDATA", ""), "MindAttic", "LLM", "providers.json")
    try:
        with open(path, encoding="utf-8-sig") as f:
            key = (json.load(f).get("openai") or {}).get("apiKey")
    except OSError:
        key = None
    if not key:
        sys.exit(f"No OpenAI key: add provider 'openai' in MindAttic.Vault ({path}) or set OPENAI_API_KEY.")
    return key.strip()


def load_jobs(path):
    with open(path, encoding="utf-8-sig") as f:
        spec = json.load(f)
    jobs = []
    for j in spec["jobs"]:
        style = j.get("style", spec.get("style", ""))
        jobs.append({"slot": j.get("target") or j["key"], "prompt": (j["prompt"] + "\n\n" + style).strip(),
                     "size": SIZES.get(j.get("aspect", spec.get("aspect", "1:1")), "1024x1024"),
                     "install": j.get("install", True)})
    return jobs


def generate(key, job, model, quality):
    req_body = {"model": model, "prompt": job["prompt"], "size": job["size"], "n": 1}
    if quality:
        req_body["quality"] = quality
    body = json.dumps(req_body).encode()
    for attempt in range(1, 5):
        req = urllib.request.Request(API, body, {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                item = json.load(r)["data"][0]
            if item.get("b64_json"):
                return base64.b64decode(item["b64_json"])
            with urllib.request.urlopen(item["url"], timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            try:
                err = json.loads(e.read() or b"{}").get("error") or {}
            except (ValueError, AttributeError):
                err = {}  # a gateway error page, not OpenAI's JSON
            if not isinstance(err, dict):
                err = {"message": str(err)}
            msg = f"HTTP {e.code} {err.get('code') or ''}: {err.get('message') or ''}".strip()
            if e.code == 401:
                sys.exit(f"OpenAI rejected the key ({msg}). Put a working key in MindAttic.Vault, provider 'openai'.")
            if e.code in (429, 500, 502, 503) and "quota" not in msg.lower() and attempt < 4:
                print(f"  {msg}; retrying in {20 * attempt} s", flush=True)
                time.sleep(20 * attempt)
                continue
            raise RuntimeError(msg)
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if attempt < 4:
                print(f"  network error ({e}); retrying in {20 * attempt} s", flush=True)
                time.sleep(20 * attempt)
                continue
            raise RuntimeError(f"network error: {e}")
    raise RuntimeError("gave up after retries")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slots", nargs="*", help="only these slots (default: all)")
    ap.add_argument("--jobs", default=os.path.join(HERE, "photo_jobs.json"))
    ap.add_argument("--model", default="gpt-image-2.6-sunburst")
    ap.add_argument("--quality", help="the API's quality value; omitted unless given")
    ap.add_argument("--redo", action="store_true", help="generate the named slots again even if they exist")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)

    jobs = load_jobs(a.jobs)
    unknown = set(a.slots) - {j["slot"] for j in jobs}
    if unknown:
        sys.exit(f"not in {a.jobs}: {', '.join(sorted(unknown))}")
    if a.slots:
        jobs = [j for j in jobs if j["slot"] in a.slots]
    os.makedirs(RAW, exist_ok=True)
    todo = [j for j in jobs if a.redo or not os.path.exists(os.path.join(RAW, j["slot"] + ".png"))]
    print(f"{len(todo)} of {len(jobs)} slot(s) to generate with {a.model}" + (f" ({a.quality})" if a.quality else ""))
    if a.dry_run:
        for j in todo:
            print(f"\n[{j['slot']}] {j['size']}\n{j['prompt']}")
        return 0
    key = api_key() if todo else None
    failed = []
    for i, j in enumerate(todo, 1):
        raw = os.path.join(RAW, j["slot"] + ".png")
        print(f"[{i}/{len(todo)}] {j['slot']} ...", flush=True)
        t = time.time()
        try:
            data = generate(key, j, a.model, a.quality)
        except RuntimeError as e:
            print(f"  FAILED {j['slot']}: {e}", flush=True)
            failed.append(j["slot"])
            continue
        with open(raw, "wb") as f:
            f.write(data)
        print(f"  {len(data) // 1024} KB in {time.time() - t:.0f} s", flush=True)
    # Install every slot that has a picture, so a rerun also repairs an install that was missed.
    for j in jobs:
        raw = os.path.join(RAW, j["slot"] + ".png")
        if os.path.exists(raw) and j["install"]:  # "install": false keeps it in generated/ only (video stills)
            install_photo.install(raw, j["slot"])
    if failed:
        print(f"failed: {', '.join(failed)} (rerun to retry just these)")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
