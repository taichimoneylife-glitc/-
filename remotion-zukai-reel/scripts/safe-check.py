#!/usr/bin/env python3
"""Instagramリールで隠れる場所に物が入っていないか調べる（12/20 たいちさん「被る位置把握してる？」）。

使い方: python3.13 scripts/safe-check.py <静止画PNGのフォルダ>
見る場所（1080×1920換算・SKILL.md「セーフエリア」と同じ）:
  上: y<250（上のアカウント名など） / 下: y>1510（キャプション帯） / 右下: x>850 かつ y1150–1520（いいね列）
背景色（紙の色）から大きく離れた色があればNG。紙の罫線（薄い）は無視。
"""
import sys, glob, os
from collections import Counter
from PIL import Image

ZONES = {"上(y<250)": (0, 0, 1080, 250), "下(y>1510)": (0, 1510, 1080, 1920), "右下いいね列": (850, 1150, 1080, 1520)}

def check(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size; k = w / 1080
    px = im.load()
    samp = Counter()
    for y in range(0, h, 16):
        for x in range(0, w, 16):
            r, g, b = px[x, y]; samp[(r // 16 * 16, g // 16 * 16, b // 16 * 16)] += 1
    bg = samp.most_common(1)[0][0]
    out = {}
    for name, (x0, y0, x1, y1) in ZONES.items():
        n = 0
        for y in range(int(y0 * k), int(y1 * k), 3):
            for x in range(int(x0 * k), int(x1 * k), 3):
                r, g, b = px[x, y]
                if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > 120: n += 1
        if n > 30: out[name] = n
    return out

if __name__ == "__main__":
    fs = sorted(glob.glob(os.path.join(sys.argv[1], "*.png")))
    ng = 0
    for f in fs:
        r = check(f)
        if r:
            ng += 1; print("NG", os.path.basename(f), " / ".join(f"{a}({b})" for a, b in r.items()))
    print(f"→ {ng}/{len(fs)}枚がNG" if ng else "OK：Instagramで隠れる場所には何もない")
