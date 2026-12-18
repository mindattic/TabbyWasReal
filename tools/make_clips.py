"""
Turn the generated Reno stills into the looping background clips the novel's 'falls' backgrounds play.

    python tools/gen_photos.py --jobs tools/video_jobs.json     (makes generated/vid_*.png)
    python tools/make_clips.py                                  (makes assets/video/reno_*.webm)

Each clip is a slow camera move over one still, played forward then backward so the loop has no seam. 'up' scrolls the
water upward forever, which is what the dream needs. The game crushes them to 320x180 and dirties them further.
Needs ffmpeg on PATH.
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "generated")
OUT = os.path.join(ROOT, "assets", "video")
W, H, FPS, SECS = 448, 336, 24, 10

# zoompan expressions over a still upscaled 4x, so the move is smooth: z = zoom, x/y = top-left of the window
MOVES = {
    "view": "z='1.15':x='(iw-iw/zoom)*on/{n}':y='(ih-ih/zoom)/2'",            # pan left to right along the river
    "wall": "z='1.1+0.15*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*on/{n}'",  # creep in and down with the water
    "crowd": "z='1+0.3*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2'",         # lean in toward the upturned faces
}


def run(args):
    print(" ".join(args[-1:]), flush=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    n = FPS * SECS
    enc = ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "42", "-row-mt", "1", "-an", "-pix_fmt", "yuv420p"]
    for key, move in MOVES.items():
        src = os.path.join(RAW, f"vid_{'river_' if key != 'crowd' else 'casino_'}{key}.png")
        if not os.path.exists(src):
            sys.exit(f"missing {src}: run gen_photos.py --jobs tools/video_jobs.json first")
        vf = (f"scale={W * 4}:{H * 4}:force_original_aspect_ratio=increase,crop={W * 4}:{H * 4},"
              f"zoompan={move.format(n=n)}:d={n}:s={W}x{H}:fps={FPS},split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1")
        run(["-i", src, "-filter_complex", vf, *enc,  # one still in, zoompan makes the n frames
             os.path.join(OUT, f"reno_{key}.webm")])
    # the river going up: the water stacked on its own mirror image so it tiles, scrolled upward one tile per loop
    src = os.path.join(RAW, "vid_river_up.png")
    if not os.path.exists(src):
        sys.exit(f"missing {src}")
    vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},split[a][b];[b]vflip[f];[a][f]vstack,"
          f"split[c][d];[c][d]vstack,crop={W}:{H}:0:'mod(t*{2 * H / SECS},{2 * H})'")
    run(["-loop", "1", "-framerate", str(FPS), "-t", str(SECS), "-i", src, "-vf", vf, *enc, os.path.join(OUT, "reno_up.webm")])
    return 0


if __name__ == "__main__":
    sys.exit(main())
