# 文章に合わせて間を決める（12/24）：使い方 python pause_by_text.py 1.35倍の声.wav 出力.wav cuts.json（同じ場所に script.txt と words.txt＝whisperの語の時刻が要る）
# 文章に合わせて間を決める：読点・句点・改行・場面の変わり目で長さを変える
import difflib, re, unicodedata, subprocess, sys, json, numpy as np, wave
src, dst, mapf = sys.argv[1], sys.argv[2], sys.argv[3]
def nc(c):
    c=unicodedata.normalize("NFKC",c).lower()
    return c
REP=[("子ども","子供"),("納める","収める"),("分かり","わかり"),("ときに","時に"),("債券","再建"),("払えました","払いました")]
script=open("script.txt").read().strip()
# 比較用の文字列（句読点・空白を除く）と、元の台本の位置
s2=script
for a,b in REP: s2=s2.replace(a,b)
ref=[];refpos=[]
for i,c in enumerate(s2):
    c2=nc(c)
    if re.match(r"[\s、。，,・％%]",c2): continue
    ref.append(c2); refpos.append(i)
W=[l.split(None,2) for l in open("words.txt")]
hyp=[];ht=[]
for a,b,w in W:
    w=unicodedata.normalize("NFKC",w).lower(); w=re.sub(r"[\s、。，,・％%]","",w)
    for k,c in enumerate(w): hyp.append(c); ht.append((float(a)+(float(b)-float(a))*k/max(1,len(w)), float(a)+(float(b)-float(a))*(k+1)/max(1,len(w))))
sm=difflib.SequenceMatcher(None,"".join(ref),"".join(hyp),autojunk=False)
h2r={}
for a,b,n in sm.get_matching_blocks():
    for k in range(n): h2r[b+k]=a+k
SCENE=["ところが","そして春","Bさんは、喜んだ","一方Cさんは","Aさんも","同じ500万円","増やすことも","物価の上昇に","増やすことだけ","どれか一つに"]
CAP={"none":0.10,"、":0.14,"。":0.24,"行":0.30,"場面":0.48}
raw=subprocess.run(["ffmpeg","-loglevel","error","-i",src,"-f","s16le","-ac","1","-ar","48000","-"],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(np.float32); sr=48000; L=len(x)/sr
out=subprocess.run(["ffmpeg","-i",src,"-af","silencedetect=noise=-42dB:d=0.1","-f","null","-"],capture_output=True,text=True).stderr
st=[float(v) for v in re.findall(r"silence_start: (-?[\d.]+)",out)]; en=[float(v) for v in re.findall(r"silence_end: ([\d.]+)",out)]
pieces=[];pos=0;cuts=[];log=[]
for a,b in zip(st,en):
    a=max(a,0)
    if a<=0.01: pieces.append(x[:0]); pos=max(0,b-0.04); cuts.append((0,pos)); continue
    if b>=L-0.01: break
    # 無音の直前の文字
    idx=max([k for k,(t0,t1) in enumerate(ht) if t1<=a+0.08 and k in h2r] or [0])
    ri=refpos[h2r[idx]]
    # 文字の時刻は語の中を等分した目安なので、2文字先までの句読点を見る
    j=ri+1
    for sk in range(5):
        if j+sk<len(s2) and re.match(r"[\s、。，,・]",s2[j+sk]): j=j+sk; break
    punct=""
    while j<len(s2) and re.match(r"[\s、。，,・]",s2[j]): punct+=s2[j]; j+=1
    nxt=s2[j:j+10]
    if any(nxt.startswith(k.replace("債券","再建")) for k in SCENE) and ("。" in punct or "\n" in punct or "、" in punct): typ="場面"
    elif "\n" in punct: typ="行"
    elif "。" in punct: typ="。"
    elif "、" in punct: typ="、"
    else: typ="none"
    if typ=="none" and b-a>0.8: typ="行"  # 長い無音は文の終わり（文字の時刻のずれ対策）
    d=b-a; tgt=min(d,CAP[typ])
    log.append(f"{a:6.2f} {d:.2f}->{tgt:.2f} {typ:3} …{s2[max(0,ri-5):ri+1]}|{nxt[:6]}".replace("\n","⏎"))
    if d-tgt<0.02: continue
    keepA=min(0.06,tgt/2); keepB=tgt-keepA
    ca=a+keepA; cb=b-keepB
    pieces.append(x[int(pos*sr):int(ca*sr)]); pos=cb; cuts.append((ca,cb))
pieces.append(x[int(pos*sr):])
f=int(0.005*sr);res=[]
for p in pieces:
    p=p.copy()
    if len(p)>2*f: p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    res.append(p)
y=np.concatenate(res).clip(-32768,32767).astype(np.int16)
w=wave.open(dst,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes()); w.close()
json.dump(cuts,open(mapf,"w")); open("pause_log.txt","w").write("\n".join(log))
print(f"{L:.1f}s -> {len(y)/sr:.1f}s, {len(cuts)}か所")
