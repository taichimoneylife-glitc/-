# 2回目の詰め：0.14秒より長い無音を、声の後0.06秒＋声の前0.08秒（＝約0.14秒）に縮める。元の時刻→新しい時刻の対応も出す
import subprocess, re, sys, json, numpy as np, wave
src, dst, mapf = sys.argv[1], sys.argv[2], sys.argv[3]
AFTER, BEFORE = 0.05, 0.09
raw=subprocess.run(["ffmpeg","-loglevel","error","-i",src,"-f","s16le","-ac","1","-ar","44100","-"],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(np.float32); sr=44100; L=len(x)/sr
out=subprocess.run(["ffmpeg","-i",src,"-af","silencedetect=noise=-42dB:d=0.14","-f","null","-"],capture_output=True,text=True).stderr
st=[float(v) for v in re.findall(r"silence_start: (-?[\d.]+)",out)]; en=[float(v) for v in re.findall(r"silence_end: ([\d.]+)",out)]
pieces=[]; pos=0; cuts=[]
for a,b in zip(st,en):
    a=max(a,0); ca=a+AFTER; cb=b-BEFORE
    if a<=0.01: ca=0; cb=b-0.04
    if b>=L-0.01: cb=L; ca=a+0.3
    if cb-ca<0.01: continue
    pieces.append(x[int(pos*sr):int(ca*sr)]); pos=cb; cuts.append((ca,cb))
pieces.append(x[int(pos*sr):])
f=int(0.005*sr); res=[]
for p in pieces:
    p=p.copy()
    if len(p)>2*f: p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    res.append(p)
y=np.concatenate(res).clip(-32768,32767).astype(np.int16)
w=wave.open(dst,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes()); w.close()
json.dump(cuts,open(mapf,"w"))
print(f"{L:.1f}s -> {len(y)/sr:.1f}s, {len(cuts)}か所")
