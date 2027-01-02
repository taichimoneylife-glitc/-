# 1字ずつの形比べ：参考の字を1字ずつ切り分け、候補の字を同じ箱に合わせて重ね、IoUの平均で比べる
import cv2,numpy as np,sys,itertools,glob
from PIL import Image,ImageDraw,ImageFont
R='/tmp/claude-0/s/961976080155/scratchpad'
def refmask(v,k,y0,y1,x0,x1,thr,near):
  a=cv2.resize(cv2.imread(f'{R}/r3/{v}/f/{k:05d}.jpg'),(1080,1920),interpolation=cv2.INTER_CUBIC)[y0:y1,x0:x1]
  g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); m=(g>thr).astype(np.uint8)
  if near: m&=(cv2.erode(g,np.ones((41,41),np.uint8))<near)
  n,l,st,_=cv2.connectedComponentsWithStats(m); k=np.zeros_like(m)
  for i in range(1,n):
    x,y,w,h,ar=st[i]
    if ar>40 and x>0 and y>0 and x+w<m.shape[1] and y+h<m.shape[0]: k[l==i]=1
  return k
def chars(m,n):
  col=m.sum(0)>0; xs=np.nonzero(col)[0]; x0,x1=xs.min(),xs.max()+1
  gaps=[];s=None
  for x in range(x0,x1):
    if not col[x] and s is None: s=x
    if col[x] and s is not None: gaps.append((x-s,s,x)); s=None
  gaps=sorted(gaps,reverse=True)[:n-1]; cuts=sorted([(a+b)//2 for _,a,b in gaps])
  edges=[x0]+cuts+[x1]; return [(edges[i],edges[i+1]) for i in range(n)]
def glyph(font,ch,d,sk,size=200):
  f=ImageFont.truetype(font,size); im=Image.new('L',(size*2,size*2),0); ImageDraw.Draw(im).text((size//2,size//3),ch,font=f,fill=255)
  m=(np.array(im)>128).astype(np.uint8)
  if d: m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*d+1,2*d+1)))
  if sk: M=np.float32([[1,-np.tan(np.radians(sk)),np.tan(np.radians(sk))*m.shape[0]],[0,1,0]]); m=cv2.warpAffine(m,M,(m.shape[1]+int(abs(np.tan(np.radians(sk)))*m.shape[0]),m.shape[0]))
  ys,xs=np.nonzero(m); return m[ys.min():ys.max()+1,xs.min():xs.max()+1]
def score(ref,boxes,text,font,d,sk,retvis=False):
  tot=0; vis=np.zeros(ref.shape+(3,),np.uint8); vis[...,0]=ref*255
  for (a,b),ch in zip(boxes,text):
    r=ref[:,a:b]; ys=np.nonzero(r.sum(1))[0]; y0,y1=ys.min(),ys.max()+1; r=r[y0:y1]
    g=cv2.resize(glyph(font,ch,d,sk),(b-a,y1-y0),interpolation=cv2.INTER_AREA)>0
    tot+=(g&(r>0)).sum()/((g|(r>0)).sum()+1)
    vis[y0:y1,a:b,1]=g*255
  return (tot/len(text),vis) if retvis else tot/len(text)
BOX={'banban':[(120,262),(262,380),(380,535),(535,652)],'shinrai':[(100,252),(248,422),(424,586),(584,727),(728,885)]}
CFG={'shinrai':(('v2',3150,1000,1170,40,1040,215,150),'信頼なんて'),'banban':(('v2',3412,1045,1215,300,990,238,0),'バンバン'),'sarenai':(('v2',3150,1178,1330,40,1040,215,150),'されない')}
if __name__=='__main__':
  name=sys.argv[1]; a,text=CFG[name]; ref=refmask(*a); boxes=BOX.get(name) or chars(ref,len(text))
  cv2.imwrite(f'{R}/fonts/ref_{name}.png',ref*255)
  fonts=sorted(glob.glob('/home/user/-/remotion-zukai-reel/public/fonts/deco/*')+glob.glob(f'{R}/fonts/kz/*.otf'))
  res=[]
  for fn in fonts:
    best=max(((score(ref,boxes,text,fn,d,sk),d,sk) for d in [0,3,6,9,13,17] for sk in [0,-6,-12]),key=lambda x:x[0])
    res.append((best,fn)); print(f'{best[0]:.3f} 太らせ{best[1]} ななめ{best[2]} {fn.split("/")[-1]}',flush=True)
  res.sort(reverse=True); (s,d,sk),fn=res[0]
  _,vis=score(ref,boxes,text,fn,d,sk,True); cv2.imwrite(f'{R}/fonts/fit_{name}.png',vis)
