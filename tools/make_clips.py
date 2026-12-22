"""
Make assets/video/falls_up.webm: the falls running backward, for the first dream and for the moments the novel's
'falls' backgrounds go wrong.

    python tools/make_clips.py

The source is assets/found/video/falls_viewer.webm (public domain, see assets/found/CREDITS.md). Its first seconds are
cropped to the water, slowed to half speed, reversed, and the end is faded into the start so the loop has no seam. The
other 'falls' backgrounds play the found clips themselves (CLIPS in js/novel.js). Needs ffmpeg on PATH.
"""
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "found", "video", "falls_viewer.webm")
OUT = os.path.join(ROOT, "assets", "video", "falls_up.webm")

GRAPH = ("crop=154:116:228:14,hue=s=0.3,reverse,setpts=2*PTS,minterpolate=fps=14:mi_mode=blend,"
         "scale=384:288:flags=bicubic,noise=alls=9:allf=t,format=yuv420p,split[a][b];"
         "[a]trim=start=1,setpts=PTS-STARTPTS[a1];[b]trim=end=1,setpts=PTS-STARTPTS[b1];"
         "[a1][b1]xfade=duration=0.9:offset=5.5")


def main():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-t", "3.8", "-i", SRC, "-filter_complex", GRAPH, "-an",
                    "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "44", OUT], check=True)
    print(OUT)


if __name__ == "__main__":
    main()
