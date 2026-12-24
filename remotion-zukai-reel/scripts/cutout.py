# 白背景を外側から塗りつぶして透明にし、余白を詰めて保存
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(np.int16)
white = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
lab, _ = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
bg = ndimage.binary_opening(bg, iterations=1)
alpha = np.where(bg, 0, 255).astype(np.uint8)
# ふちを少しなめらかに
soft = ndimage.gaussian_filter(alpha.astype(np.float32), 0.8)
alpha = np.clip(soft, 0, 255).astype(np.uint8)
out = np.dstack([np.asarray(im), alpha])
o = Image.fromarray(out, "RGBA")
fg = np.asarray(o.getchannel("A")) > 20
lab2, n2 = ndimage.label(fg)
if n2:
    sz = ndimage.sum(fg, lab2, range(1, n2+1))
    keep = np.isin(lab2, [i+1 for i,s in enumerate(sz) if s >= fg.size*0.0005])
    al = np.asarray(o.getchannel("A")).copy(); al[~keep & (al>0)] = np.where(ndimage.binary_dilation(keep, iterations=3)[~keep & (al>0)], al[~keep & (al>0)], 0)
    o.putalpha(Image.fromarray(al))
bb = o.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
o = o.crop((max(0, bb[0]-8), max(0, bb[1]-8), min(o.width, bb[2]+8), min(o.height, bb[3]+8)))
m = 1000
if max(o.size) > m:
    s = m / max(o.size); o = o.resize((round(o.width*s), round(o.height*s)), Image.LANCZOS)
o.save(dst, optimize=True)
print(dst, o.size)
