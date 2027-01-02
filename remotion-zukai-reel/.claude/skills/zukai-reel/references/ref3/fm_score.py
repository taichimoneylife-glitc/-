import re,json,io,sys,numpy as np,cv2,cairosvg
sys.argv=['x']; exec(open('/tmp/claude-0/s/961976080155/scratchpad/fonts/fit2.py').read().split("if __name__")[0])
TEXT='信頼なんてされいバンアカウトプロ即ブック'
# 参考の1字ずつの形
refs={}
def add(name,text,boxes=None):
  a,_=CFG[name]; m=refmask(*a); bx=boxes or chars(m,len(text)); out=[]
  for (x0,x1),ch in zip(bx,text):
    r=m[:,x0:x1]; ys=np.nonzero(r.sum(1))[0]; xs=np.nonzero(r.sum(0))[0]
    out.append((ch,r[ys.min():ys.max()+1,xs.min():xs.max()+1]))
  refs[name]=out
add('shinrai','信頼なんて',BOX['shinrai']); add('banban','バンバン',BOX['banban']); add('sarenai','されない')
CFG['account']=(('v3',125,990,1162,100,990,215,150),'アカウント'); CFG['prompt']=(('v3',540,1016,1198,90,980,215,150),'プロンプト'); CFG['soku']=(('v3',640,1010,1210,65,1020,215,150),'即ブロック')
for w in ('account','prompt','soku'):
  try: add(w,CFG[w][1])
  except Exception as e: print('skip',w,e)
def glyphs(svg):
  body=svg.split('transform="scale(1,-1)">',1)[1].rsplit('</g>',1)[0]
  items=re.findall(r'<g transform="translate\(([-\d.]+), ?0\)">(.*?)</g>|(<path d="[^"]*" ?/>)',body,re.S)
  gs=[]
  for tx,inner,bare in items:
    if bare: gs.append(bare)
    else: gs.append(inner)
  return gs
def raster(pathxml,sk=0,d=0):
  s=f'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="-150 -1050 1300 1300"><g fill="#fff" transform="scale(1,-1)">{pathxml}</g></svg>'
  png=cairosvg.svg2png(bytestring=s.encode(),background_color='black')
  m=(cv2.imdecode(np.frombuffer(png,np.uint8),0)>128).astype(np.uint8)
  if d: m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*d+1,2*d+1)))
  if sk: M=np.float32([[1,-np.tan(np.radians(sk)),np.tan(np.radians(sk))*300],[0,1,0]]); m=cv2.warpAffine(m,M,(360,300))
  ys,xs=np.nonzero(m)
  if len(ys)==0: return None
  return m[ys.min():ys.max()+1,xs.min():xs.max()+1]
def iou(g,r):
  g=cv2.resize(g,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA)>0; r=r>0
  return (g&r).sum()/((g|r).sum()+1)
TOFU='M50 0L50 700L450 700L450 0Z'
L=json.load(open('list.json')); res=[]
for f in L:
  try: svg=open(f"svg/{f['id']}.svg").read(); gs=glyphs(svg)
  except Exception: continue
  if len(gs)!=len(TEXT): continue
  G=dict(zip(TEXT,gs)); row={'id':f['id'],'name':f['name'],'com':f['com'],'url':f['url']}
  for word,rs in refs.items():
    if any(TOFU in G[ch] for ch,_ in rs): row[word]=None; continue
    best=0
    for d in (0,3,6):
      for sk in (0,-8):
        cache={}
        sc=[]
        for ch,r in rs:
          if ch not in cache: cache[ch]=raster(G[ch],sk,d)
          sc.append(iou(cache[ch],r) if cache[ch] is not None else 0)
        best=max(best,np.mean(sc))
    row[word]=round(float(best),3)
  res.append(row)
json.dump(res,open('scores.json','w'),ensure_ascii=False)
for w in refs:
  top=sorted([r for r in res if r.get(w)],key=lambda r:-r[w])[:12]
  print('==',w); [print(r[w],r['name'],'商用OK' if r['com'] else '',r['url']) for r in top]
