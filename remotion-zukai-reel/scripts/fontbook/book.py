import sys,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
S='/tmp/claude-0/s/961976080155/scratchpad'; D='public/fonts/deco/'; F='public/fonts/'
bg=Image.open(S+'/img/t.png').convert('RGB').crop((0,1080,1080,1440))
def tile(font_img_fn,label,note):
    im=bg.copy(); txt=font_img_fn()  # L mask 1080x360
    halo=txt.filter(ImageFilter.GaussianBlur(14)); halo2=txt.filter(ImageFilter.GaussianBlur(5))
    dark=Image.new('RGB',im.size,(0,0,0))
    im=Image.composite(dark,im,halo.point(lambda v:int(v*0.75))); im=Image.composite(dark,im,halo2.point(lambda v:int(v*0.6)))
    im=Image.composite(Image.new('RGB',im.size,(255,255,255)),im,txt)
    im=im.resize((540,180),Image.LANCZOS); out=Image.new('RGB',(540,240),'#f4f1e8'); out.paste(im,(0,0))
    d=ImageDraw.Draw(out); lf=ImageFont.truetype(D+'MPLUS1p-Black.ttf',22); d.text((6,186),label,font=lf,fill='#222'); d.text((6,213),note,font=ImageFont.truetype(D+'MPLUS1p-Black.ttf',16),fill='#666')
    return out
def ttf(path,size=118,var=None,spacing=-2,text='奨学金の基本的な'):
    def fn():
        f=ImageFont.truetype(path,size)
        if var:
            try: f.set_variation_by_axes([var[1]])
            except Exception: pass
        m=Image.new('L',(1080,360),0); d=ImageDraw.Draw(m)
        w=sum(f.getlength(c) for c in text)+spacing*(len(text)-1); x=(1080-w)/2
        for c in text: d.text((x,180),c,font=f,fill=255,anchor='lm'); x+=f.getlength(c)+spacing
        return m
    return fn
