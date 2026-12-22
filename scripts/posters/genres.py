"""The five posters in "Now put yours up", one per genre. None of them uses a frame from
a real job. Each is a museum picture (see src/museum/SOURCES.md) in two or three inks, with
one bright thing from running a business printed over it.
g_<name>() saves .build/g-<name>.png with no lettering and returns what stands in front of the name."""
import cv2,numpy as np,math
from PIL import Image,ImageDraw,ImageFont
from press import *
M=SRC+'museum/'
def pic(n,x,y,w):
    im=cv2.imread(M+n+'.webp',0); k=w/im.shape[1]; return cv2.warpAffine(im,np.float32([[k,0,x],[0,k,y]]),(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=255 if n in ('rhino','skeleton','bronco') else 0).astype(np.float32)/255
def cut(n,x,y,w):
    im=cv2.imread(M+n+'-matte.webp',0); k=w/im.shape[1]; return cv2.warpAffine(im,np.float32([[k,0,x],[0,k,y]]),(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC).astype(np.float32)/255
class Thing:
    """a small object drawn in flat inks, in its own coordinates, then turned and placed"""
    def __init__(s,x,y,turn=0,k=1): s.x,s.y,s.k=x,y,k; a=math.radians(turn); s.c,s.n=math.cos(a),math.sin(a); s.im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); s.d=ImageDraw.Draw(s.im); s.dark=np.zeros((H,W),np.float32)
    def p(s,pts): return [((s.x+(a*s.c-b*s.n)*s.k)*2,(s.y+(a*s.n+b*s.c)*s.k)*2) for a,b in pts]
    def fill(s,pts,col): s.d.polygon(s.p(pts),fill=tuple(int(v) for v in rgb(col))+(255,)); return s
    def line(s,pts,col,w): s.d.line(s.p(pts),fill=tuple(int(v) for v in rgb(col))+(255,),width=int(w*2*s.k),joint='curve'); [s.d.ellipse([a-w*s.k,b-w*s.k,a+w*s.k,b+w*s.k],fill=tuple(int(v) for v in rgb(col))+(255,)) for a,b in s.p(pts)]; return s
    def shade(s,pts,v): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.array(s.p(pts))/2*16)],255,cv2.LINE_AA,4); s.dark=np.maximum(s.dark,m.astype(np.float32)/255*v); return s
    def text(s,t,x,y,size,face,col,sy=1):
        f=ImageFont.truetype(font(face),int(size*4)); w=int(f.getlength(t))+40; g=Image.new('L',(w,int(size*6)),0); ImageDraw.Draw(g).text((20,int(size*4.4)),t,font=f,fill=255,anchor='ls'); g=np.asarray(g); q=s.k*.5
        A=np.float32([[q*s.c,-q*s.n*sy,0],[q*s.n,q*s.c*sy,0]]); ax,ay=w/2,size*4.4; px,py=s.p([(x,y)])[0]; A[0,2]=px-(A[0,0]*ax+A[0,1]*ay); A[1,2]=py-(A[1,0]*ax+A[1,1]*ay); m=cv2.warpAffine(g,A,(W*2,H*2),flags=cv2.INTER_AREA); s.im.paste(Image.new('RGBA',s.im.size,tuple(int(v) for v in rgb(col))+(255,)),(0,0),Image.fromarray(m)); return s
    def on(s,sheet,inkcol,p=7,edge=5):
        """print it: a dark outline, flat colour, halftone shadow. returns sheet, coverage"""
        a=cv2.resize(np.asarray(s.im),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); al=a[...,3]/255; col=a[...,:3]*(255/np.maximum(a[...,3:],1)); r=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(edge*2+1,)*2); full=np.clip(cv2.GaussianBlur(cv2.dilate(al,r),(0,0),.8),0,1)
        sheet=ink(sheet,full,inkcol); sheet=sheet*(1-al[...,None])+np.clip(col,0,255)*al[...,None]; return ink(sheet,half(s.dark,p,38)*al*(s.dark>0),inkcol),full
YX=lambda:np.mgrid[0:H,0:W].astype(np.float32)
arc=lambda cx,cy,rx,ry,a,b,n=30:[(cx+rx*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
# --- Drama: Sir John Herschel by Julia Margaret Cameron, 1867, with a carpenter's pencil behind his ear
def g_drama():
    a=(-215,-90,1500); g=pic('herschel',*a); g=np.clip((g-.17)/(.76-.17),0,1); yy,xx=YX(); K='#0b1036'; s=blank('#ffdcc4')
    s=ink(s,half(np.clip(1.02-g*1.15,0,1),9,75),'#4c5fe6'); s=ink(s,half(np.clip(1.04-g**.85*1.22,0,1),8,40),K)
    b=np.clip((yy-1090)/260,0,1); b=np.maximum(b,np.clip((230-yy)/230,0,1)*.7)[...,None]; s=s*(1-b)+rgb(K)*b
    hair=np.clip((cv2.GaussianBlur(g,(0,0),1.2)-.42)*5,0,1)
    t=Thing(232,420,233); L=225; t.fill([(-L,-17),(L-60,-17),(L-60,17),(-L,17)],'#ffc21a').fill([(-L,-17),(L-60,-17),(L-60,-6),(-L,-6)],'#ffdf6b').fill([(-L,7),(L-60,7),(L-60,17),(-L,17)],'#f09a00').fill([(-L-34,-18),(-L,-18),(-L,18),(-L-34,18)],'#cfd6e6').fill([(-L-78,-16),(-L-34,-17),(-L-34,17),(-L-78,16),(-L-86,8),(-L-86,-8)],'#ff7d8f').fill([(L-60,-17),(L,-3),(L,3),(L-60,17)],'#f6d3a4').fill([(L-24,-8),(L,-2),(L,2),(L-24,8)],'#8f9ae8')
    p,al=t.on(blank('#ffffff'),K,6,4); d=((xx-417)*.785+(yy-433)*.62)+34   # past this line it is behind the lock of hair
    al=al*np.clip(.5-d,0,1)*(1-hair*np.clip((d+58)/20,0,1)); s=s*(1-al[...,None])+p*al[...,None]
    save('g-drama',finish(s,'#fff1e4',31,.3)); return None
# --- Western: "Bucking Bronco" by John C. H. Grabill, 1888, and a coffee to go
def g_western():
    a=(55,338,1211*1.05); K='#2a0c10'; s=blank('#25b3a8'); yy,xx=YX(); s=ink(s,disc(590,1010,470),'#fff0cf'); s=ink(s,half(np.clip((yy-950)/620,0,1)*.8,11,0,shape='line')*disc(590,1010,470),'#ff8a4a')
    hill=1500+16*np.sin(xx*.006+2)+9*np.sin(xx*.021); s=ink(s,np.clip(yy-hill,0,1),'#b5321f'); r=np.random.default_rng(8); tuft=np.zeros((H,W),np.uint8)
    for i in range(420):
        x=r.uniform(0,W); y=r.uniform(1500,1640); h=r.uniform(6,20)*(y-1440)/120; cv2.line(tuft,(int(x*8),int(y*8)),(int((x+r.uniform(-6,6))*8),int((y-h)*8)),255,2,cv2.LINE_AA,3)
    s=ink(s,tuft.astype(np.float32)/255,K); m=cut('bronco',*a); g=np.clip((pic('bronco',*a)-.42)/(.86-.42),0,1)
    sh=cv2.warpAffine(m,np.float32([[1,-.9,1480],[0,.10,1400]]),(W,H)); s=ink(s,half(cv2.GaussianBlur(sh,(0,0),3)*.8,8,45)*(yy>1505),K)
    k=1.05; hx,hy=a[0]+640*k,a[1]+282*k; c=Thing(hx+31,hy+20,-9,1.02); top,bot,h=66,48,200
    body=[(-top,-h/2)]+[(top,-h/2)]+arc(0,h/2,bot,12,0,180)
    c.fill(body,'#fffaf0').fill([(-top+4,-h/2+42)]+[(top-4,-h/2+42)]+[(bot+7,h/2-44)]+[(-bot-7,h/2-44)],'#ff5a1f').fill([(-top-7,-h/2+12),(-top-7,-h/2-4)]+arc(0,-h/2-6,top+5,10,180,360)+[(top+7,-h/2-4),(top+7,-h/2+12)]+arc(0,-h/2+12,top+7,9,0,180),K).fill([(-top+6,-h/2-12),(-top+13,-h/2-30)]+[(top-13,-h/2-30),(top-6,-h/2-12)],K).shade([(18,-h/2+10),(top,-h/2+10),(bot,h/2+12),(8,h/2+12)],.42)
    s,cm=c.on(s,K,7,5); s=ink(s,m,'#fff0cf'); s=ink(s,half(np.clip(1.03-g,0,1),8,45)*m,K); 
    e=np.clip(cv2.dilate(m,np.ones((5,5)))-m,0,1); s=ink(s,e*.9,K); save('g-western',finish(s,'#fff3df',32,.4)); return np.maximum(np.maximum(m,cm),e)
# --- Monster movie: The Rhinoceros by Albrecht Durer, 1515, a traffic cone, a small downtown
def g_monster():
    k=.86; a=(-985,255,2247*k); K='#230b4a'; s=blank('#c4f02a'); yy,xx=YX(); ang=np.arctan2(yy-1050,xx-480); s=ink(s,np.clip(np.sin(ang*13)*60+.5,0,1)*np.clip((np.hypot(xx-480,yy-1050)-200)/300,0,1),'#a9dc10')
    m=cut('rhino',*a); l=pic('rhino',*a); s=ink(s,m,'#ff62ad'); s=ink(s,np.clip((1-l)*1.15,0,1)*m,K)
    X=lambda x,y:(a[0]+x*k,a[1]+y*k); tx,ty=X(2156,878); t=Thing(tx-26,ty+66,17,.86); f=lambda y0,y1,r=lambda y:26+(y+165)*.30:[(-r(y0),y0),(r(y0),y0)]+[(r(y1),y1)]+arc(0,y1,r(y1),9,0,180)+[(-r(y1),y1)]
    t.fill([(-9,-196),(9,-190),(20,-160),(-20,-160)],'#ff62ad').fill([(-150,112),(150,112),(160,142),(-160,142)],'#ff5310').fill(f(-165,112),'#ff5310').fill(f(-98,-46),'#fffbe8').fill(f(6,58),'#fffbe8').shade([(6,-170),(26,-165),(110,118),(24,118)],.5).shade([(20,112),(150,112),(160,142),(30,142)],.45)
    s,cm=t.on(s,K,7,6)
    r=np.random.default_rng(21); city=Image.new('L',(W*2,H*2),0); win=Image.new('L',(W*2,H*2),0); dc,dw=ImageDraw.Draw(city),ImageDraw.Draw(win); x=-20
    R=lambda d,x0,y0,x1,y1:d.rectangle([x0*2,y0*2,x1*2,y1*2],fill=255)
    while x<W+20:
        w=r.integers(58,118); mid=1-abs((x+w/2)-600)/600; h=int(r.uniform(60,140)+90*mid*r.random()); y=1640-h; R(dc,x,y,x+w,H); kind=r.integers(5)
        if kind==0: R(dc,x+w*.35,y-34,x+w*.65,y); dc.line([(x+w*.5)*2,(y-34)*2,(x+w*.5)*2,(y-74)*2],fill=255,width=7)
        if kind==1: dc.polygon([(x*2,y*2),((x+w)*2,y*2),((x+w)*2,(y-26)*2)],fill=255)
        if kind==2: R(dc,x+w*.2,y-14,x+w*.24,y); R(dc,x+w*.5,y-14,x+w*.54,y); dc.polygon([((x+w*.12)*2,(y-14)*2),((x+w*.12)*2,(y-46)*2),((x+w*.37)*2,(y-62)*2),((x+w*.62)*2,(y-46)*2),((x+w*.62)*2,(y-14)*2)],fill=255)
        for wy in range(int(y)+14,1640,24):
            for wx in range(int(x)+11,int(x+w)-14,19):
                if r.random()<.42: R(dw,wx,wy,wx+9,wy+13)
        x+=w+r.integers(-7,0)
    q=lambda i:cv2.resize(np.asarray(i),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; C,V=q(city),q(win); s=ink(s,cv2.dilate(C,np.ones((9,9))),'#c4f02a'); s=ink(s,C,K); s=ink(s,V*C,'#ffe45c')
    save('g-monster',finish(s,'#f4ffd6',33,.4)); return np.clip(np.maximum(np.maximum(m,cm),cv2.dilate(C,np.ones((9,9)))),0,1)
# --- Dark comedy: J. Tinney's 1743 engraving after Vesalius, still waiting at the counter
def g_comedy():
    k=1.2; a=(-104,345,1147*k); K='#160d1c'; s=blank('#c3adff'); X=lambda x,y:(a[0]+x*k,a[1]+y*k); P=lambda q:[X(190+x/1.45,40+y/1.45) for x,y in q]
    def pol(p): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.array(p)*16)],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
    s=ink(s,pol(P([(672,729),(1500,729),(1500,1112),(452,1112)])),'#ff6a4d'); front=pol(P([(452,1111),(1500,1105),(1500,1150),(1500,2600),(605,2600),(605,1262),(578,1258),(560,1228),(520,1165),(452,1150)])); s=ink(s,front,'#f23d25'); m=cut('skeleton',*a); l=pic('skeleton',*a); top=pol(P([(672,729),(1500,729),(1500,1112),(452,1112)]))
    ex=a[0]+1078*k; xx=YX()[1]; col=l[:,int(ex)-3:int(ex)-2]; l=np.where(xx>ex-2,np.where(YX()[0]<X(0,935)[1],col,1),l)
    s=ink(s,m,'#fff4dc'); s=ink(s,np.clip((1-l)*1.2,0,1),K)
    t=Thing(872,1530,-4,.9); t.line([(-150,-104),(0,-222),(150,-104)],K,3).fill([(-215,-110),(215,-110),(215,110),(-215,110)],'#ffd91c').fill([(-201,-96),(201,-96),(201,96),(-201,96)],K).fill([(-195,-90),(195,-90),(195,90),(-195,90)],'#ffd91c').text('BACK IN',0,-14,76,'bill',K).text('5 MINUTES',0,76,98,'bill',K); s,cm=t.on(s,K,7,4); n=Thing(872,1331); n.fill(arc(0,0,9,9,0,360),'#fff4dc'); s,_=n.on(s,K,7,4)
    save('g-comedy',finish(s,'#fbf6ff',34,.35)); return np.clip(np.maximum(np.maximum(m,np.maximum(front,top)),cv2.GaussianBlur(np.clip((1-l)*1.4,0,1),(0,0),1.2)),0,1)
# --- Disaster: T. Sutherland's 1809 print of Etna erupting in 1669, and a wet floor
def g_disaster():
    k=1.25; g=pic('aetna',-150,-14,1168*k); g=np.clip((g-.10)/(.86-.10),0,1); yy,xx=YX(); D,R_,L=rgb('#170726'),rgb('#e02a16'),rgb('#ffd23a'); u=g[...,None]; mid=.44
    s=np.where(u<mid,D+(R_-D)*np.clip(u/mid,0,1)**1.25,R_+(L-R_)*np.clip((u-mid)/(1-mid),0,1)**.9).astype(np.float32); b=np.clip((420-yy)/420,0,1)[...,None]*.6; s=s*(1-b)+D*b; b=np.clip((yy-1640)/110,0,1)[...,None]*.85; s=s*(1-b)+D*b
    K='#170726'; t=Thing(945,1405,3,1.08); t.fill([(-40,-190),(62,-190),(150,150),(118,158)],'#c99a00').fill([(-68,-196),(56,-196),(108,160),(-120,160)],'#ffe11a').fill([(-68,-196),(56,-196),(59,-172),(-71,-172)],'#ffee7a').text('CAUTION',-11,-116,47,'bill',K)
    F=lambda q,w:t.line(q,K,w); t.fill(arc(38,-72,17,17,0,360),K); F([(22,-48),(-18,-14)],13); F([(-18,-14),(28,8),(62,-16)],9); F([(-18,-14),(-4,34),(44,40)],9); F([(16,-40),(-22,-58),(-44,-36)],7); F([(14,-38),(34,-14)],7); F([(-70,62),(66,62)],4)
    t.text('WET FLOOR',-12,132,58,'bill',K).shade([(40,-196),(56,-196),(108,160),(80,160)],.35); s,cm=t.on(s,K,7,5); wave=np.zeros((H,W),np.float32)
    for i,(rx,ry) in enumerate(((190,20),(260,30))): e=np.zeros((H,W),np.uint8); cv2.ellipse(e,(940,1588),(rx,ry),0,0,360,255,4-i,cv2.LINE_AA); wave=np.maximum(wave,e.astype(np.float32)/255)
    s=ink(s,wave*(1-cm)*.9,'#ffd23a'); save('g-disaster',finish(s,'#fff0dc',35,.35)); return None   # the sign stands below the name
G=dict(drama=g_drama,western=g_western,monster=g_monster,comedy=g_comedy,disaster=g_disaster)
if __name__=='__main__':
    import sys
    for n in (sys.argv[1:] or G): f=G[n](); print(n,'front' if f is not None else 'flat')
