import cv2,numpy as np,json,re,os,subprocess,cairosvg,sys
S='/tmp/claude-0/s/961976080155/scratchpad'; R=S+'/r3'
im=cv2.imread(R+'/v2/f/01135.jpg')
def chars(y0,y1,x0,x1,text):
  m=(im[y0:y1,x0:x1].min(2)>215).astype(np.uint8)
  n,lab,st,_=cv2.connectedComponentsWithStats(m)
  for i in range(1,n):
    if st[i,4]<6: m[lab==i]=0
  cols=m.sum(0); xs=np.nonzero(cols>0)[0]; seg=[];s=xs[0];p=xs[0]
  for x in xs[1:]:
    if x-p>3: seg.append((s,p));s=x
    p=x
  seg.append((s,p))
  # merge to len(text) by smallest gaps
  while len(seg)>len(text):
    g=[seg[i+1][0]-seg[i][1] for i in range(len(seg)-1)]; i=int(np.argmin(g)); seg[i:i+2]=[(seg[i][0],seg[i+1][1])]
  out=[]
  for (a,b),ch in zip(seg,text):
    r=m[:,a:b+1]; ys=np.nonzero(r.sum(1))[0]; out.append((ch,r[ys.min():ys.max()+1]))
  return out,len(seg)
A,na=chars(555,665,180,560,'圧倒的な'); B,nb=chars(665,770,100,700,'信頼を得ること')
print('segs',na,nb,[c for c,_ in A+B],file=sys.stderr)
REF=A+B; TEXT=''.join(c for c,_ in REF)
for ch,r in REF: cv2.imwrite(f'{S}/fm/std/ref_{ch}.png',r*255)
TOFU='M50 0L50 700L450 700L450 0Z'
def glyphs(svg):
  body=svg.split('transform="scale(1,-1)">',1)[1].rsplit('</g>',1)[0]
  items=re.findall(r'<g transform="translate\(([-\d.]+), ?0\)">(.*?)</g>|(<path d="[^"]*" ?/>)',body,re.S)
  return [bare or inner for tx,inner,bare in items]
def raster(p):
  s=f'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="-150 -1050 1300 1300"><g fill="#fff" transform="scale(1,-1)">{p}</g></svg>'
  m=(cv2.imdecode(np.frombuffer(cairosvg.svg2png(bytestring=s.encode(),background_color='black'),np.uint8),0)>128).astype(np.uint8)
  ys,xs=np.nonzero(m)
  return None if len(ys)==0 else m[ys.min():ys.max()+1,xs.min():xs.max()+1]
def iou(g,r):
  g=cv2.resize(g,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA)>0; r=r>0
  return (g&r).sum()/((g|r).sum()+1)
L=json.load(open(S+'/fm/list.json')); res=[]
os.makedirs(S+'/fm/std/svg',exist_ok=True)
from urllib.parse import quote
for k,f in enumerate(L):
  fp=f"{S}/fm/std/svg/{f['id']}.svg"
  if not os.path.exists(fp):
    subprocess.run(['curl','-s','-m','20','-o',fp,f"https://font-meister.com/api/fonts/preview/{f['id']}.svg?text={quote(TEXT)}&size=100"])
  try:
    gs=glyphs(open(fp).read())
    if len(gs)!=len(REF) or any(TOFU in g for g in gs): continue
    sc=[]
    for g,(ch,r) in zip(gs,REF):
      gm=raster(g)
      if gm is None: raise Exception
      best=max(iou(cv2.dilate(gm,np.ones((2*d+1,2*d+1),np.uint8)) if d else gm,r) for d in (0,2,4))
      sc.append(best)
    res.append((float(np.mean(sc)),f['id'],f.get('name','')))
  except Exception: pass
  if k%100==0: print(k,len(res),file=sys.stderr,flush=True)
res.sort(reverse=True); json.dump(res,open(S+'/fm/std/scores.json','w'),ensure_ascii=False)
for r in res[:25]: print(r)
