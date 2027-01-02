import numpy as np, parselmouth as pm, json, sys, re, unicodedata, difflib
from parselmouth.praat import call
from scipy.signal import welch, stft
def load(f):
    s=pm.Sound(f); return s, s.values[0], s.sampling_frequency
def lines(script, wf):
    sc=[l.strip() for l in open(script) if l.strip()]
    W=[l.split(None,2) for l in open(wf)]
    norm=lambda c: unicodedata.normalize("NFKC",c).lower()
    ref=[];ls=[]
    for L in sc:
        L=L.replace("子ども","子供"); ls.append(len(ref))
        for c in L:
            c=norm(c)
            if re.match(r"[\s、。，,・％%「」]",c): continue
            ref.append(c)
    hyp=[];ht=[]
    for a,b,w in W:
        w=re.sub(r"[\s、。，,・％%]","",norm(w))
        for k,c in enumerate(w): hyp.append(c); ht.append((float(a)+(float(b)-float(a))*k/max(1,len(w)),float(a)+(float(b)-float(a))*(k+1)/max(1,len(w))))
    sm=difflib.SequenceMatcher(None,"".join(ref),"".join(hyp),autojunk=False); r2h={}
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): r2h[a+k]=b+k
    def at(i,end=False):
        j=i
        while j not in r2h and 0<j<len(ref)-1: j+= -1 if end else 1
        return ht[r2h.get(j,0)][1 if end else 0]
    out=[]
    for k,s in enumerate(ls):
        e=(ls[k+1] if k+1<len(ls) else len(ref))-1
        out.append((at(s),at(e,True),e-s+1))
    return out
R={}
for name in sys.argv[1:]:
    s,x,sr=load(f"{name}.wav"); d={}
    # 声のある部分
    inten=s.to_intensity(time_step=0.01); iv=inten.values[0]; it=inten.xs()
    thr=np.max(iv)-35; sp=iv>thr
    # 1/3オクターブの帯域（話している所だけ）
    f,t,Z=stft(x,sr,nperseg=2048,noverlap=1536); P=np.abs(Z)**2
    fr_db=10*np.log10(P.sum(0)+1e-12); act=fr_db>np.max(fr_db)-35
    lt=P[:,act].mean(1); bands=[100*2**(k/3) for k in range(0,23)]
    tot=lt[(f>80)&(f<12000)].sum()
    d["ltas"]=[round(10*np.log10(lt[(f>=b/2**(1/6))&(f<b*2**(1/6))].sum()/tot+1e-12),1) for b in bands]
    d["bands"]=[round(b) for b in bands]
    # 高さ（F0）
    p=s.to_pitch_ac(time_step=0.01,pitch_floor=70,pitch_ceiling=400); f0=p.selected_array['frequency']; v=f0>0
    st=12*np.log2(f0[v]/100)
    d["f0_med_hz"]=round(float(np.median(f0[v])),1); d["f0_sd_st"]=round(float(np.std(st)),2)
    d["f0_range_st"]=round(float(np.percentile(st,95)-np.percentile(st,5)),2)
    d["voiced_ratio"]=round(float(v.mean()),3)
    # なめらかさ：10msごとの高さの変化
    dst=np.abs(np.diff(st)); d["f0_jumpiness"]=round(float(np.median(dst)),3)
    # 声の質
    hnr=s.to_harmonicity_cc(time_step=0.01); hv=hnr.values[0]; d["hnr_db"]=round(float(np.mean(hv[hv>-100])),2)
    pc=call(s,"To PowerCepstrogram",60,0.002,5000,50)
    d["cpps"]=round(call(pc,"Get CPPS","yes",0.01,0.001,60,330,0.05,"parabolic",0.001,0,"Straight","Robust"),2)
    pp=call(s,"To PointProcess (periodic, cc)",70,400)
    d["jitter_pct"]=round(100*call(pp,"Get jitter (local)",0,0,0.0001,0.02,1.3),2)
    d["shimmer_pct"]=round(100*call([s,pp],"Get shimmer (local)",0,0,0.0001,0.02,1.3,1.6),2)
    fm=s.to_formant_burg(time_step=0.01,max_number_of_formants=5,maximum_formant=5000)
    for k in (1,2,3):
        vals=[fm.get_value_at_time(k,tt) for tt in p.xs()[v][::3]]; vals=[q for q in vals if q==q]
        d[f"F{k}"]=round(float(np.median(vals)))
    # 強弱
    ivs=iv[sp]; d["int_sd_db"]=round(float(np.std(ivs)),2)
    env=10**(iv/20); env=env-env.mean(); M=np.abs(np.fft.rfft(env*np.hanning(len(env)))); mf=np.fft.rfftfreq(len(env),0.01)
    d["syll_mod_4_8"]=round(float(M[(mf>=4)&(mf<=8)].sum()/M[(mf>=0.5)&(mf<=16)].sum()),3)
    # 子音のくっきりさ：スペクトルの変化量（3k以上）
    hi=P[f>3000][:,act]; flux=np.sqrt((np.diff(np.log(hi+1e-12),axis=1)**2).mean(0)); d["hf_flux"]=round(float(np.median(flux)),3)
    # 余韻：声が終わってからの減り方（文末の後 0〜150ms の落ち方 dB）
    ends=[i for i in range(1,len(sp)) if sp[i-1] and not sp[i]]
    dec=[iv[i-2]-iv[min(len(iv)-1,i+13)] for i in ends if i+13<len(iv)]
    d["tail_drop_db_150ms"]=round(float(np.median(dec)),1)
    d["noise_floor_db"]=round(float(np.percentile(iv,5)-np.max(iv)),1)
    # 間・速さ
    L=lines("script.txt","real_w.txt" if name=="real" else "fake_w.txt")
    d["line_dur"]=[round(b-a,2) for a,b,n in L]; d["chars"]=[n for a,b,n in L]
    gaps=[L[k+1][0]-L[k][1] for k in range(len(L)-1)]; d["line_gaps"]=[round(g,2) for g in gaps]
    d["rate_cps"]=round(sum(d["chars"])/sum(d["line_dur"]),2)
    # 行ごとの高さの形：最初と最後（文末が下がるか）、行の中の幅
    shp=[]
    for a,b,n in L:
        m=(p.xs()>=a)&(p.xs()<=b)&v
        if m.sum()<10: shp.append(None); continue
        y=12*np.log2(f0[m]/100); q=len(y)//4
        shp.append([round(float(np.median(y[:q])),1),round(float(np.median(y[-q:])),1),round(float(np.percentile(y,95)-np.percentile(y,5)),1)])
    d["line_f0_start_end_range"]=shp
    R[name]=d
json.dump(R,open("ana.json","w"),ensure_ascii=False)
keys=[k for k in R[sys.argv[1]] if not isinstance(R[sys.argv[1]][k],list)]
for k in keys: print(f"{k:20s}"+"".join(f"{str(R[n][k]):>12s}" for n in sys.argv[1:]))
print("ltas(dB) band:", R[sys.argv[1]]["bands"])
for n in sys.argv[1:]: print(f"{n:9s}",R[n]["ltas"])
