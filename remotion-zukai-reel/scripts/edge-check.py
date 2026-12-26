#!/usr/bin/env python3
"""図解の左右の余白チェック（12/9 たいちさん「次回から必ずサイズの確認も」）。

使い方: python3.13 scripts/edge-check.py out/chk   （静止画PNGのフォルダ）
左右それぞれ 80px（1080幅換算）の帯に、濃い色・鮮やかな色の物が入っていたら NG を出す。
背景色はその静止画の端から自動で判定（暗い背景でも使える・12/12）。紙の罫線（薄い）は無視。字幕帯より下（y>1700相当）とステータス帯（y<120相当）は見ない。
"""
import sys, glob, os
from PIL import Image

MARGIN = 80

def bad(px, bg):
    # 背景色（その静止画の端の多数派の色）から大きく離れた色＝物がある
    r, g, b = px[:3]
    return abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > 120

def check(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    k = w / 1080
    m = int(MARGIN * k)
    y0, y1 = int(120 * k), int(1700 * k)
    px = im.load()
    from collections import Counter
    samp = Counter()
    for y in range(y0, min(y1, h), 8):
        for x in list(range(0, m, 8)) + list(range(w - m, w, 8)):
            r, g, b = px[x, y][:3]
            samp[(r // 16 * 16, g // 16 * 16, b // 16 * 16)] += 1
    bg = samp.most_common(1)[0][0]
    hits = {"左": 0, "右": 0}
    for y in range(y0, min(y1, h), 2):
        for x in range(0, m, 2):
            if bad(px[x, y], bg): hits["左"] += 1
        for x in range(w - m, w, 2):
            if bad(px[x, y], bg): hits["右"] += 1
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
