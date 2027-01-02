exec(open('/tmp/claude-0/s/961976080155/scratchpad/fb/book.py').read())
import json,subprocess,re,io,cairosvg,numpy as np
from urllib.parse import quote
TXT='奨学金の基本的な'
L=json.load(open(S+'/fm/list.json')); com={f['id']:f.get('com') for f in L}
def fm(id_,size=118):
    fp=f'{S}/fb/fm_{id_}.svg'
    subprocess.run(['curl','-s','-m','20','-o',fp,f"https://font-meister.com/api/fonts/preview/{id_}.svg?text={quote(TXT)}&size=100"])
    svg=open(fp).read()
    def fn():
        vb=re.search(r'viewBox="([-\d. ]+)"',svg).group(1).split(); w=float(vb[2]); sc=size/1024
        s2=re.sub(r'width="[\d.]+" height="[\d.]+"','width="%d" height="%d"'%(int(w*sc),size+10),svg,1).replace('currentColor','#fff')
        png=cairosvg.svg2png(bytestring=s2.encode(),background_color='black')
        g=Image.open(io.BytesIO(png)).convert('L'); m=Image.new('L',(1080,360)); m.paste(g,((1080-g.width)//2,180-size//2-5))
        return m
    return fn
def refimg():
    r=Image.open(S+'/r3/v2/f/01135.jpg').convert('RGB').resize((1080,1920)).crop((0,1010,1080,1370)).resize((540,180),Image.LANCZOS)
    out=Image.new('RGB',(540,240),'#f4f1e8'); out.paste(r,(0,0)); d=ImageDraw.Draw(out)
    d.text((6,186),'お手本：女性のインスタ',font=ImageFont.truetype(D+'MPLUS1p-Black.ttf',22),fill='#b00'); d.text((6,213),'キャップカット内蔵の字と思われる（無料では完全一致なし）',font=ImageFont.truetype(D+'MPLUS1p-Black.ttf',16),fill='#666'); return out
items=[('1','LINE Seed JP ExtraBold',ttf(D+'LINESeedJP-ExtraBold.ttf'),'一致度2位(0.74)・無料・商用OK'),
('2','和風ゴシック',fm(341),'一致度1位(0.75)・フォントマイスター'),
('3','冒険ゴシック',fm(985),'一致度0.72'),
('4','しんばしごちっく',fm(1008),'一致度0.72'),
('5','つなぎゴシック',fm(704),'一致度0.72'),
('6','コーポレート・ロゴ',fm(765),'一致度0.72・太く四角い'),
('7','やさしさゴシックボールド',fm(1227),'一致度0.69・やわらかい'),
('8','Noto Sans JP Black',ttf(S+'/fb/nsj900.ttf'),'一致度0.72・いちばん普通'),
('9','M PLUS 1p Black（今の字）',ttf(D+'MPLUS1p-Black.ttf'),'一致度0.73・シンプルと言われた字'),
('10','Murecho Black',ttf(D+'Murecho[wght].ttf',var=('wght',900)),'一致度0.73・細長め'),
('11','M PLUS 2 Black',ttf(D+'MPLUS2[wght].ttf',var=('wght',900)),'一致度0.72'),
('12','Zen角ゴシック New Black',ttf(D+'ZenKakuGothicNew-Black.ttf'),'一致度0.72'),
('13','Zen丸ゴシック Black',ttf(D+'ZenMaruGothic-Black.ttf'),'丸ゴ'),
('14','M PLUS Rounded 1c 800',ttf(S+'/fb/mpr800.ttf'),'丸ゴ（参考の強調の1語に近い）'),
('15','RocknRoll One',ttf(D+'RocknRollOne-Regular.ttf'),'少しポップ'),
('16','Dela Gothic One',ttf(D+'DelaGothicOne-Regular.ttf',104),'超極太'),
('17','Mochiy Pop One',ttf('public/fonts/MochiyPopOne-Regular.ttf'),'ポップ')]
tiles=[refimg()]
for k,l,fn,n in items:
    try: tiles.append(tile(fn,f'{k}. {l}',n))
    except Exception as e: print('skip',l,e)
W=3; Hn=(len(tiles)+W-1)//W
out=Image.new('RGB',(W*550+10,Hn*250+10),'#f4f1e8')
for i,t in enumerate(tiles): out.paste(t,(10+(i%W)*550,10+(i//W)*250))
out.save('out/preview/font_book.jpg',quality=90); print(len(tiles), {i:com.get(i) for i in (341,985,1008,704,765,1227)})
