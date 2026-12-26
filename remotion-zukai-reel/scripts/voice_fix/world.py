import sys, numpy as np, soundfile as sf, pyworld as pw
from scipy.signal import medfilt
x,fs=sf.read(sys.argv[1]); x=x.astype(np.float64)
semi=float(sys.argv[3]); alpha=float(sys.argv[4]); apk=float(sys.argv[5])
f0,t=pw.dio(x,fs,f0_floor=70,f0_ceil=400,frame_period=5); f0=pw.stonemask(x,f0,t,fs)
sp=pw.cheaptrick(x,f0,t,fs); ap=pw.d4c(x,f0,t,fs)
# 高さの細かいブレをならす（有声の区間ごと）
v=f0>0; g=f0.copy(); i=0
while i<len(g):
    if v[i]:
        j=i
        while j<len(g) and v[j]: j+=1
        if j-i>=5: g[i:j]=np.exp(medfilt(np.log(g[i:j]),5))
        i=j
    else: i+=1
g[v]*=2**(semi/12)
# 声道の形（F1あたり）を少し上へ：低い所ほど強く
n=sp.shape[1]; fr=np.arange(n)*fs/2/(n-1)
a=np.where(fr<1000,alpha,np.where(fr<3000,alpha+(1-alpha)*(fr-1000)/2000,1.0))
src=fr/a
sp2=np.array([np.interp(src,fr,row) for row in sp])
ap2=np.clip(ap**apk,1e-6,1)
y=pw.synthesize(g,sp2,ap2,fs,frame_period=5)
sf.write(sys.argv[2],(y/np.max(np.abs(y))*0.9).astype(np.float32),fs)
