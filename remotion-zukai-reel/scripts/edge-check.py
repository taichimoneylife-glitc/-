#!/usr/bin/env python3
"""図解の左右の余白チェック（12/9 たいちさん「次回から必ずサイズの確認も」）。

使い方: python3.13 scripts/edge-check.py out/chk   （静止画PNGのフォルダ）
左右それぞれ 80px（1080幅換算）の帯に、濃い色・鮮やかな色の物が入っていたら NG を出す。
紙の罫線（薄い）は無視。字幕帯より下（y>1700相当）とステータス帯（y<120相当）は見ない。
"""
import sys, glob, os
from PIL import Image

MARGIN = 80

def bad(px):
    r, g, b = px[:3]
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    sat = max(r, g, b) - min(r, g, b)
    return luma < 150 or sat > 90

def check(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    k = w / 1080
    m = int(MARGIN * k)
    y0, y1 = int(120 * k), int(1700 * k)
    px = im.load()
    hits = {"左": 0, "右": 0}
    for y in range(y0, min(y1, h), 2):
        for x in range(0, m, 2):
            if bad(px[x, y]): hits["左"] += 1
        for x in range(w - m, w, 2):
            if bad(px[x, y]): hits["右"] += 1
    return {s: n for s, n in hits.items() if n > 20}

if __name__ == "__main__":
    d = sys.argv[1]
    ng = 0
    for p in sorted(glob.glob(os.path.join(d, "s_*.png")) or glob.glob(os.path.join(d, "*.png"))):
        if "sheet" in p: continue
        r = check(p)
        if r:
            ng += 1
            print(f"NG {os.path.basename(p)}: " + " / ".join(f"{s}の端{MARGIN}pxに物がある({n})" for s, n in r.items()))
    print("OK：左右の余白は全部大丈夫" if ng == 0 else f"→ {ng}枚がNG。端から{MARGIN}px内に入らないよう直す")
    sys.exit(1 if ng else 0)
