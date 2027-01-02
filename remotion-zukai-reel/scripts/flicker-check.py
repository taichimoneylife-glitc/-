# 書き出した動画に「1コマだけ違うコマ（ピコピコ）」がないか調べる
# 使い方: python3.13 scripts/flicker-check.py out/preview/xxx.mp4
import subprocess, sys
from PIL import Image, ImageChops
W, H = 135, 240
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"fps=30,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
n = len(raw) // (W * H)
ims = [Image.frombytes("L", (W, H), raw[i * W * H:(i + 1) * W * H]) for i in range(n)]
def diff(a, b): return sum(1 for v in ImageChops.difference(a, b).getdata() if v > 40)
hits = [i for i in range(1, n - 1) if diff(ims[i - 1], ims[i + 1]) < 8 and diff(ims[i], ims[i - 1]) > 60]
# 3回以上つづけて出るものだけをピコピコとみなす（出てくる時の弾みは1〜2回）
bad = [h for h in hits if sum(1 for g in hits if abs(g - h) <= 30) >= 3]
if bad: print("NG：ピコピコ（1コマだけ違う）が続く所", sorted({round(h / 30, 1) for h in bad}))
else: print("OK：ピコピコなし（1コマだけ違うコマ", len(hits), "か所＝出てくる時の弾み程度）")
