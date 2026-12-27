"""The pictures people see when a link to the site is shared (public/share/<name>.jpg, 1200 x 630).

    pip install numpy opencv-python pillow fonttools brotli
    python3 scripts/gold/share.py [name ...]     # all of them, or just these; --look also writes one contact sheet to /tmp/share.png

Same idea as the site: real footage, whoever is in it turned solid gold, and the title
changing color where it crosses them. Each film uses one frame of its own opening
(public/cuts). To add one: a line in PICS, run it, then the page picks it up by name
(`shareOf` in src/seo.ts). Keep them under about 200 KB: some apps skip bigger ones.
`golden-boy` starts from share/plate.webp, a still of the homepage's opening just after
it goes off, with the words hidden."""
import io,sys
from pathlib import Path
import cv2,numpy as np
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
B=Path(__file__).resolve().parents[2]; CUTS=B/'public/cuts'; OUT=B/'public/share'; W,H=1200,630; S=2   # drawn at twice the size
GOLD,WORD,DARK=(np.array(c,np.float32) for c in ((235,181,23),(245,243,236),(11,11,10)))
def face(f):
    t=TTFont(B/f'public/fonts/{f}.woff2'); t.flavor=None; o=io.BytesIO(); t.save(o); return o.getvalue()
REG,MED=face('GoldenBoyGothic-Regular'),face('GoldenBoyGothic-Medium')
SUN=(B/'src/effects.tsx').read_text().split('SUN_SOLID = "')[1].split('"')[0]
# name: (picture, frame of its clip, title, its size, where to look across and down, how close, what turns gold)
# solid: whoever is in it. sign: all but the red sign. mark: only the mark on the bag. None: nobody, so the title is gold instead.
PICS={
 'hayes-hustle':('hayes-hustle',52,'Hayes Hustle',205,.52,.46,1.34,'solid'),
 'strain':('strain',12,'Strain',300,.50,.50,1.0,'solid'),
 'matman-trucking':('matman-trucking',0,'Matman Trucking',166,.50,.62,1.12,'solid'),
 'valentines-model-mash':('valentines-model-mash',23,'Valentines\nModel Mash',176,.5,.5,1.0,'solid'),
 'emopi':('emopi',0,'EMOPI',300,.52,.5,1.0,'solid'),
 'disaster-preparedness':('disaster-preparedness',9,'Disaster Preparedness',122,.55,.60,1.16,'sign'),
 'hive-recovery':('hive-recovery',None,'Hive Recovery',186,.5,.5,1.0,None),
 'refined-kollective':('refined-kollective',None,'Refined\nKollective',190,.52,.52,1.22,'mark'),
 'video-production':('video',40,'Video production',166,.5,.45,1.0,'solid'),
 'nonprofit-video':('nonprofit',0,'Nonprofit video',180,.42,.42,1.0,'solid'),
 'web-design':('web-design',None,'Websites',190,.5,.5,1.0,None),
 'trucking-towing-trades':('trades',13,'Trucking,\ntowing, trades',172,.5,.4,1.0,'solid'),
}
MARK=(700,250,190,150)   # where the bag's mark is in its picture: middle x and y, half width and height
def shot(art,k):
    if k is None:
        a=cv2.imread(str(CUTS/f'{art}.webp')); m=cv2.imread(str(CUTS/f'{art}-shape.webp'),0)
        m=cv2.resize(m,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC); lo,hi=.36,.64
    else:
        c=cv2.VideoCapture(str(CUTS/f'{art}.mp4'))
        for _ in range(k+1): f=c.read()[1]
        h=f.shape[0]//2; a,m=f[:h],f[h:,:,1]; lo,hi=.36,.64
    return a[...,::-1].astype(np.float32),m.astype(np.float32)/255,lo,hi
def crop(im,x,y,z):
    h,w=im.shape[:2]; s=min(w/W,h/H)/z; cw,ch=W*s,H*s; x0=min(w-cw,max(0,x*w-cw/2)); y0=min(h-ch,max(0,y*h-ch/2))
    return cv2.warpAffine(im,np.float32([[1/s*S,0,-x0/s*S],[0,1/s*S,-y0/s*S]]),(W*S,H*S),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def write(d,x,y,text,data,px,track,lead=.86):   # letter by letter, so the spacing is the site's; y: the last line's baseline
    f=ImageFont.truetype(io.BytesIO(data),px*S); lines=text.split('\n')
    for i,l in enumerate(lines):
        cx=x*S; by=(y-(len(lines)-1-i)*px*lead)*S
        for j,ch in enumerate(l):
            d.text((cx,by),ch,font=f,fill=255,anchor='ls'); cx+=(f.getlength(l[j:j+2])-f.getlength(l[j+1:j+2]) if j+1<len(l) else 0)+track*px*S
def sun(d,cx,cy,r):   # the logo's sun, from the same outline as the site's
    import re
    q=re.findall(r'([MQZ])([^MQZ]*)',SUN); k=r/372; at=lambda x,y:((cx+(x-380)*k)*S,(cy+(y-373)*k)*S); subs=[]; cur=[]; p=(0,0)
    for c,v in q:
        n=[float(t) for t in re.findall(r'-?[\d.]+',v)]
        if c=='M': cur=[(n[0],n[1])]; p=(n[0],n[1])
        elif c=='Q':
            for i in range(0,len(n),4):
                a,b=(n[i],n[i+1]),(n[i+2],n[i+3]); cur+=[((1-t)**2*p[0]+2*(1-t)*t*a[0]+t*t*b[0],(1-t)**2*p[1]+2*(1-t)*t*a[1]+t*t*b[1]) for t in (.2,.4,.6,.8,1)]; p=b
        else: subs.append(np.array([at(*z) for z in cur]))
    im=np.zeros((H*S,W*S),np.uint8); cv2.fillPoly(im,[np.round(s*16).astype(np.int32) for s in subs],255,cv2.LINE_AA,4); return im.astype(np.float32)/255
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def finish(pic,gold,title,px,word=WORD,logo=True):
    lay=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(lay); write(d,38,H-52,title,REG,px,-.06); t=np.asarray(lay,np.float32)/255
    small=np.zeros_like(t)
    if logo: im=Image.new('L',(W*S,H*S),0); write(ImageDraw.Draw(im),88,73,'GOLDEN BOY',MED,32,-.02); small=np.maximum(np.asarray(im,np.float32)/255,sun(None,60,62,21))
    y=np.linspace(0,1,H*S,dtype=np.float32)[:,None,None]; pic=pic*(1-.50*sm(.45,1,y))*(1-.35*sm(.30,0,y))
    g=GOLD*(1.05-.14*y); c=pic*(1-gold[...,None])+g*gold[...,None]
    for l,color in ((t,word),(small,WORD)): c=c*(1-l[...,None])+(color*(1-gold[...,None])+DARK*gold[...,None])*l[...,None]
    return cv2.resize(c.clip(0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)
def film(n):
    art,k,title,px,x,y,z,how=PICS[n]; a,m,lo,hi=shot(art,k); a,m=crop(a,x,y,z),crop(m,x,y,z); m=sm(lo,hi,cv2.GaussianBlur(m,(0,0),1.2*S)); lum=a@np.float32([.3,.59,.11])/255; pic=a*.58+lum[...,None]*255*.06
    if how is None: return finish(a*.86,m*0,title,px,GOLD)
    if how=='sign': m=m*(1-sm(.10,.22,cv2.GaussianBlur((a[...,0]-np.maximum(a[...,1],a[...,2])).clip(0)/255,(0,0),6*S))); pic=a*.8          # the red sign stays red
    if how=='mark':   # the light on the mark goes gold, and nothing else
        yy,xx=np.mgrid[0:H*S,0:W*S]; near=np.exp(-(((xx/S-MARK[0])/MARK[2])**4+((yy/S-MARK[1])/MARK[3])**4)); l=np.clip((lum-.13)*3.4,0,1)*near
        return finish(a*(1-near[...,None]*.6)+GOLD*l[...,None],m*0,title,px,GOLD)
    return finish(pic,m,title,px)
def home():
    a=cv2.imread(str(B/'scripts/gold/share/plate.webp'))[...,::-1].astype(np.float32); a=cv2.resize(a,(W*S,H*S),interpolation=cv2.INTER_CUBIC)
    near=np.abs(a/np.maximum(a.max(2,keepdims=True),1)-GOLD/235).sum(2); m=sm(.30,.16,near)*sm(120,170,a.max(2)); m=cv2.GaussianBlur(m,(0,0),.8*S)
    return finish(a,m,'Golden\nBoy',232,logo=False)
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if a!='--look'] or ['golden-boy',*PICS]; OUT.mkdir(parents=True,exist_ok=True); done=[]
    for n in want:
        im=home() if n=='golden-boy' else film(n); q=88
        while True:
            Image.fromarray(im).save(OUT/f'{n}.jpg',quality=q,optimize=True,progressive=True,subsampling=0)
            if (OUT/f'{n}.jpg').stat().st_size<190_000 or q<70: break
            q-=4
        done.append(im); print(n,(OUT/f'{n}.jpg').stat().st_size//1024,'KB')
    if '--look' in sys.argv:
        r=(len(done)+2)//3; o=np.zeros((r*319,3*604,3),np.uint8)+255
        for i,im in enumerate(done): o[(i//3)*319:(i//3)*319+315,(i%3)*604:(i%3)*604+600]=cv2.resize(im,(600,315),interpolation=cv2.INTER_AREA)
        Image.fromarray(o).save('/tmp/share.png')
