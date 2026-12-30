"""The pictures people see when a link to the site is shared (public/share/<name>.jpg, 1200 x 630).

    pip install numpy opencv-python pillow fonttools brotli
    python3 scripts/gold/share.py [name ...]     # all of them, or just these; --look also writes one contact sheet to /tmp/share.png

A real frame with all its detail, and the name in white under the people in it. Nobody is
turned gold here: Robert saw that version on Dec 27, 2026 and wanted the detail back. The
only gold is the logo's sun. To add one: a line in PICS, run it, then the page picks it up
by name (`shareOf` in src/seo.ts). Pick a frame where you can see faces or what's going
on, and keep the name off them. Keep them under about 200 KB: some apps skip bigger ones.
`golden-boy` starts from share/plate.webp, a still of the homepage with the words hidden."""
import io,sys
from pathlib import Path
import cv2,numpy as np
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
B=Path(__file__).resolve().parents[2]; PUB=B/'public'; OUT=B/'public/share'; W,H=1200,630; S=2   # drawn at twice the size
GOLD,WORD=(np.array(c,np.float32) for c in ((235,181,23),(245,243,236)))
def face(f):
    t=TTFont(B/f'public/fonts/{f}.woff2'); t.flavor=None; o=io.BytesIO(); t.save(o); return o.getvalue()
REG,MED=face('GoldenBoyGothic-Regular'),face('GoldenBoyGothic-Medium')
SUN=(B/'src/effects.tsx').read_text().split('SUN_SOLID = "')[1].split('"')[0]
# name: (picture or film in public/, its frame, title, its size, where to look across and down, how close, how much light)
PICS={
 'golden-boy':('../scripts/gold/share/plate.webp',None,'Golden Boy',170,.5,.555,1.0,1.3),
 'hayes-hustle':('home/hero.mp4',38,'Hayes Hustle',150,.47,.72,1.45,1.0),
 'strain':('home/hero.mp4',135,'Strain',190,.46,.30,1.12,1.0),
 'matman-trucking':('home/hero.mp4',485,'Matman Trucking',138,.52,.62,1.20,1.0),
 'valentines-model-mash':('work/clips/valentines-model-mash.mp4',48,'Valentines\nModel Mash',118,.5,1,1.0,1.0),
 'emopi':('home/hero.mp4',88,'EMOPI',190,.5,.3,1.0,1.0),
 'disaster-preparedness':('home/fairview.mp4',24,'Disaster Preparedness',110,.55,.62,1.16,1.0),
 'hive-recovery':('cuts/hive-recovery.webp',None,'Hive Recovery',150,.5,.35,1.0,1.0),
 'refined-kollective':('cuts/refined-kollective.webp',None,'Refined Kollective',138,.5,.4,1.0,1.5),
 'video-production':('home/films.mp4',125,'Video production',138,.5,.4,1.0,1.0),
 'nonprofit-video':('home/hayes.mp4',42,'Nonprofit video',138,.5,.35,1.0,1.0),
 'web-design':('cuts/web-design.webp',None,'Websites',170,.5,.5,1.0,1.0),
 'gresham':('cuts/gresham.webp',None,'Gresham',170,.62,.4,1.25,1.0),   # the one there now was drawn in Chrome, to the same sums
 'royal-brand':('work/royal-brand/4-join.webp',None,'Royal Brand Woodworking',108,.5,.44,1.0,1.0),   # drawn in Chrome too
 'trucking-towing-trades':('home/hero.mp4',194,'Trucking, towing, trades',110,.45,.2,1.05,1.0),
}
def shot(f,k):
    if k is None: a=cv2.imread(str(PUB/f))
    else:
        c=cv2.VideoCapture(str(PUB/f))
        for _ in range(k+1): a=c.read()[1]
    return a[...,::-1].astype(np.float32)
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
def film(n):
    f,k,title,px,x,y,z,light=PICS[n]; pic=crop(shot(f,k),x,y,z)
    if light!=1: pic=255*(1-np.exp(-pic/255*light*1.25))/(1-np.exp(-light*1.25))   # more light without burning out the bright parts
    lay=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(lay); write(d,40,H-48,title,REG,px,-.055); wide=np.where(np.asarray(lay).max(0)>0)[0].max()/S
    if n!='golden-boy': write(d,88,73,'GOLDEN BOY',MED,32,-.02)
    t=np.asarray(lay,np.float32)/255; tall=px*(1+.86*title.count('\n')); low=1-(48+tall*1.1)/H   # the shade is only as big as the name needs
    y=np.linspace(0,1,H*S,dtype=np.float32)[:,None,None]; x=np.arange(W*S,dtype=np.float32)[None,:,None]/S; c=pic*(1-.72*sm(low-.12,1,y)*(1-.6*sm(wide-40,wide+320,x)))
    if n!='golden-boy':
        yy,xx=np.mgrid[0:H*S,0:W*S].astype(np.float32); c*=1-.55*np.exp(-((xx/S-150)/330)**2-((yy/S-40)/110)**2)[...,None]; g=sun(None,60,62,21)[...,None]; c=c*(1-g)+GOLD*g
    c=c*(1-t[...,None])+WORD*t[...,None]
    return cv2.resize(c.clip(0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if a!='--look'] or list(PICS); OUT.mkdir(parents=True,exist_ok=True); done=[]
    for n in want:
        im=film(n); q=90
        while True:
            Image.fromarray(im).save(OUT/f'{n}.jpg',quality=q,optimize=True,progressive=True,subsampling=0)
            if (OUT/f'{n}.jpg').stat().st_size<190_000 or q<70: break
            q-=4
        done.append(im); print(n,(OUT/f'{n}.jpg').stat().st_size//1024,'KB')
    if '--look' in sys.argv:
        r=(len(done)+2)//3; o=np.zeros((r*319,3*604,3),np.uint8)+255
        for i,im in enumerate(done): o[(i//3)*319:(i//3)*319+315,(i%3)*604:(i%3)*604+600]=cv2.resize(im,(600,315),interpolation=cv2.INTER_AREA)
        Image.fromarray(o).save('/tmp/share.png')
