"""Posters for the films that never had one (Matman, Refined Kollective) and for the
websites Robert builds. The website posters use museum pictures (src/museum/SOURCES.md) with
one bright thing from the client's day printed over them; lifting one shows the real site.
Each p_<name>() prints .build/<name>.png, like the ones in press.py."""
from press import *
from genres import Thing,YX,arc
M=SRC+'museum/'
def put(im,x,y,w,fill=255,inter=cv2.INTER_CUBIC):
    k=w/im.shape[1]; return cv2.warpAffine(im,np.float32([[k,0,x],[0,k,y]]),(W,H),flags=cv2.INTER_AREA if k<1 else inter,borderMode=cv2.BORDER_CONSTANT,borderValue=fill).astype(np.float32)
def pair(n,x,y,w,d=M): return put(cv2.imread(d+n+'.webp',0),x,y,w)/255,put(cv2.imread(d+n+'-matte.webp',0),x,y,w,0)/255
sh=lambda L,dx,dy:cv2.warpAffine(L,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
grow=lambda m,r:cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r*2+1,)*2)),(0,0),.8)
# --- Matman Trucking: the driver, big as a superhero
def p_matman():
    K='#08123a'; s=blank('#17b4f2'); yy,xx=YX(); an=np.arctan2(yy-1010,xx-560); s=ink(s,np.clip(np.sin(an*16)*70+.5,0,1)*np.clip((np.hypot(xx-560,yy-1010)-120)/160,0,1),'#5fd0fa')
    im=cv2.cvtColor(cv2.imread(SRC+'matman-driver.webp'),cv2.COLOR_BGR2RGB); m=cv2.imread(SRC+'matman-driver-matte.webp',0); a=(60,520,1070)
    t=txt([dict(text='MAT',font='danfo',fit=1080,x=600,y=476,a='m',sy=1.0),dict(text='MAN',font='danfo',fit=1080,x=600,y=930,a='m')]); s=ink(s,sh(t,14,14),K); s=ink(s,t,'#ffffff')
    b=np.dstack([put(im[...,i],*a,0) for i in range(3)]); q=np.clip((put(m,*a,0)/255-.35)*2,0,1); g=gray(b,.03,.86,.86); hsv=cv2.cvtColor(np.clip(b,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV)
    hv=cv2.GaussianBlur(((hsv[...,0]>22)&(hsv[...,0]<42)&(hsv[...,1]>95)&(hsv[...,2]>70)).astype(np.float32),(0,0),2.2); o=grow(q,9); s=ink(s,o,'#ffffff'); s=ink(s,q,'#ffffff'); s=ink(s,np.clip(hv*1.5,0,1)*q,'#d9ff1f'); s=ink(s,half(np.clip(1.02-g,0,1),9,40)*q,K)
    s=ink(s,np.clip(yy-1560,0,1),K); s=ink(s,np.clip(yy-1540,0,1)*np.clip(1560-yy,0,1),'#d9ff1f')
    s=ink(s,block([[('starring',"OREGON'S FIRST")],[('','NATURAL GAS GARBAGE TRANSFER TRUCKS')],[('for','MATMAN TRUCKING'),('directed by','ROBERT LAZAU')]],1630,size=62,lead=1.02),'#ffffff'); save('matman',finish(s,'#eef8ff',11,.35))
# --- Refined Kollective: a fashion masthead over black leather
def p_refined():
    im=cv2.imread(P+'projects/refined-kollective.webp',0); s=blank('#0c0b10'); g=put(im,-1030,0,3200,0,cv2.INTER_LANCZOS4)/255; g=np.clip((g-.03)/.62,0,1)**.72; s=ink(s,half(g,10,22),'#c9ccdb'); s=ink(s,half(np.clip((g-.62)*2.6,0,1),10,22),'#ffffff')
    t=txt([dict(text='Refined',font='bodoni',fit=1100,x=600,y=560,a='m',sy=2.05)]); s=ink(s,cv2.dilate(t,np.ones((9,9))),'#0c0b10'); s=ink(s,t,'#ff5b8a')
    t=txt([dict(text='Kollective',font='bodoni',fit=1100,x=600,y=1560,a='m',sy=2.15)]); s=ink(s,cv2.dilate(t,np.ones((9,9))),'#0c0b10'); s=ink(s,t,'#ffffff')
    c=block([[('a fashion film for','REFINED KOLLECTIVE')],[('directed and shot by','ROBERT LAZAU')]],1668,size=56); s=ink(s,cv2.dilate(c,np.ones((17,17))),'#0c0b10'); s=ink(s,c,'#ffffff'); save('refined',finish(s,'#e9e9ef',12,.3))
# --- Tow Guys: up all night
def p_towguys():
    K='#0b0f3a'; s=blank('#1b2a9c'); yy,xx=YX(); r=np.random.default_rng(6); st=np.zeros((H,W),np.uint8)
    for i in range(170): cv2.circle(st,(int(r.uniform(0,W)*8),int(r.uniform(0,1250)*8)),int(r.uniform(1.2,4.2)*8),255,-1,cv2.LINE_AA,3)
    s=ink(s,st.astype(np.float32)/255,'#cfd8ff'); cx,cy=700,232; an=np.degrees(np.arctan2(yy-cy,xx-cx)); d=np.hypot(xx-cx,yy-cy)
    for c,w in ((8,15),(188,15)):
        e=np.abs((an-c+180)%360-180); s=ink(s,np.clip((w-e)*d*.02,0,1)*np.clip(1.15-d/1500,0,1)**.6*(1-half(np.clip(d/1300,0,1)*.8,11,20)),'#ffb000')
    s=ink(s,disc(640,860,455),'#ffb000'); s=ink(s,half(np.clip((yy-700)/760,0,1)*.85,12,0,shape='line')*disc(640,860,455),'#ff6a13')
    k=1.0; l,m=pair('owl',60,196,1147*.98); s=ink(s,grow(m,4),K); s=ink(s,m,'#fff3d9'); s=ink(s,np.clip((1-l)*1.2,0,1)*m,K)
    e=lambda x,y:(60+x*.98,196+y*.98)
    for x,y in ((671,235),(811,225)):
        X,Y=e(x,y); s=ink(s,disc(X,Y,23),'#ffcf1a'); s=ink(s,disc(X,Y,11),K); s=ink(s,disc(X-4,Y-4,3.4),'#ffffff')
    bx,by=e(715,118); t=Thing(bx,by,4,1.05); t.fill([(-62,-6),(62,-6),(70,20),(-70,20)],K).fill(arc(0,-4,52,84,180,360),'#ff8a00').fill(arc(-14,-10,14,54,180,360)+[(0,-10)],'#ffe08a').fill([(-58,-10),(58,-10),(60,4),(-60,4)],'#fff3d9').shade(arc(0,-4,52,84,270,360)+[(0,-4)],.4); s,_=t.on(s,K,7,5)
    b=np.clip((yy-1230)/170,0,1)[...,None]; s=s*(1-b)+rgb(K)*b
    s=ink(s,txt([dict(text='Tow Guys',font='blaka',fit=1100,x=600,y=1600,a='m',sy=1.5)]),'#ffcf1a'); s=ink(s,block([[('open','ALL NIGHT'),('in','GRESHAM, OREGON')],[('website by','ROBERT LAZAU')]],1700,size=54),'#ffffff'); save('towguys',finish(s,'#e8ecff',13,.35))
# --- FX4 Logistics: Schongauer's elephant (about 1485), strapped down properly
def p_fx4():
    K='#15204d'; s=blank('#f7c3b4'); yy,xx=YX(); s=ink(s,np.clip(yy-1300,0,1),'#e2452b'); s=ink(s,half(np.clip((yy-1300)/420,0,1)*.75,12,0,shape='line')*(yy>1300),K)
    for i in range(6): s=ink(s,((xx>i*230-60)&(xx<i*230+70)&(yy>1450)&(yy<1470)).astype(np.float32),'#fff6e2')
    a=(-92,470,1211*1.07); l,m=pair("elephant",*a); E=lambda x,y:(a[0]+x*1.07,a[1]+y*1.07); x0,y0=E(740,806); e=np.zeros((H,W),np.uint8); cv2.ellipse(e,(int(x0+40),int(y0)),(520,34),0,0,360,255,-1,cv2.LINE_AA); s=ink(s,half(e.astype(np.float32)/255*.85,8,40),K)
    s=ink(s,grow(m,6),K); s=ink(s,m,'#fff6e2'); s=ink(s,np.clip((1-l)*1.15,0,1)*m,K)
    def strap(p,w=26): t=np.zeros((H,W),np.uint8); cv2.polylines(t,[np.int32(np.array([E(*q) for q in p])*16)],False,255,w,cv2.LINE_AA,4); return t.astype(np.float32)/255
    for p in ([(640,92),(700,104),(780,104),(860,98),(920,84)],[(668,84),(700,190),(712,300),(716,420),(700,520),(690,588)],[(886,84),(858,190),(852,300),(842,430),(836,520),(838,572)]):
        q=strap(p,30); o=strap(p,42); s=ink(s,o*np.maximum(m,0),K); s=ink(s,q*m,'#ff7a12'); s=ink(s,strap(p,3)*m*.9,'#ffd2a0')
    X,Y=E(846,400); t=Thing(X,Y,-3,.95); t.fill([(-44,-54),(44,-54),(44,54),(-44,54)],'#c9d2e6').fill([(-44,-54),(44,-54),(44,-34),(-44,-34)],'#8f9bbd').fill([(-56,16),(56,16),(62,44),(-62,44)],'#ff7a12').fill(arc(0,-8,15,15,0,360),K).line([(-34,-20),(-34,10)],K,2).line([(34,-20),(34,10)],K,2).shade([(8,-50),(44,-50),(44,50),(8,50)],.4); s,_=t.on(s,K,7,4)
    s=ink(s,txt([dict(text='FX4',font='gajraj',fit=1090,x=600,y=440,a='m',sy=1.06)]),K); s=ink(s,txt([dict(text='Logistics',font='gajraj',fit=1090,x=600,y=1610,a='m',sy=1.25)]),'#fff6e2')
    s=ink(s,block([[('website for','FX4 LOGISTICS'),('in','WOOD VILLAGE, OREGON')],[('by','ROBERT LAZAU')]],1712,size=46),'#fff6e2'); save('fx4',finish(s,'#fff2ea',14,.4))
# --- Pasture & Paw: Goltzius's boy and his dog (1597), with a tennis ball
def p_paw():
    K='#1a2a1c'; s=blank('#ffb199'); yy,xx=YX(); s=ink(s,disc(860,640,330),'#fff0c2'); hill=1140+60*np.sin(xx*.0042+.6)+18*np.sin(xx*.012); s=ink(s,np.clip(yy-hill,0,1),'#2f8a45'); s=ink(s,half(np.clip((yy-hill)/520,0,1)*.85,12,8,shape='line')*(yy>hill),'#12502a')
    a=(-66,300,1211*1.06); l,m=pair('dog',*a); g=np.clip((l-.20)/(.80-.20),0,1); E=lambda x,y:(a[0]+x*1.06,a[1]+y*1.06); e=np.zeros((H,W),np.uint8); X,Y=E(600,1300); cv2.ellipse(e,(int(X),int(Y)),(560,48),0,0,360,255,-1,cv2.LINE_AA); s=ink(s,half(e.astype(np.float32)/255*.9,8,40),K)
    s=ink(s,grow(m,11),'#fff6e6'); s=ink(s,m,'#fff6e6'); s=ink(s,np.clip((1-g)*1.12-.02,0,1)*m,K)
    X,Y=E(150,408); t=Thing(X+4,Y-46,-18,1); t.fill(arc(0,0,62,62,0,360),'#d9f31f').line(arc(-74,0,52,58,-52,52),'#ffffff',6).line(arc(74,0,52,58,128,232),'#ffffff',6).shade(arc(0,0,62,62,-40,140),.32); p,al=t.on(blank('#ffffff'),K,6,4); hand=np.clip((yy-(Y-6))*.4,0,1)*m*(xx>X-30); al=al*(1-hand); s=s*(1-al[...,None])+p*al[...,None]
    T=[dict(text='Pasture',font='fruktur',fit=1090,x=600,y=330,a='m',sy=1.12)]; q=txt(T); s=ink(s,q*(1-grow(m,11)),K); q=txt([dict(text='& Paw',font='fruktur',fit=900,x=600,y=1640,a='m',sy=.92)]); s=ink(s,sh(q,9,10),K); s=ink(s,q,'#fff6e6')
    s=ink(s,np.clip(yy-1694,0,1),K)
    s=ink(s,block([[('a working farm and dog training in','ENUMCLAW, WASHINGTON'),('website by','ROBERT LAZAU')]],1762,size=46),'#fff6e6'); save('paw',finish(s,'#fff4ec',15,.35))
# --- Kyree Films: Toulouse-Lautrec's Jockey (1899), through the viewfinder
def p_kyree():
    K='#101a3c'; s=blank(K); im=cv2.cvtColor(cv2.imread(M+'jockey.webp'),cv2.COLOR_BGR2RGB); a=(30,60,1140); b=np.dstack([put(im[...,i],*a,235) for i in range(3)])
    f=cv2.GaussianBlur(b,(0,0),3.2); fh=cv2.cvtColor(np.clip(f,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); L=gray(f,0,1)
    p=np.ones((H,W,3),np.float32)*rgb('#ffe9c4'); yy=YX()[0]
    green=np.clip((fh[...,1]-5)/12,0,1)*((fh[...,0]>38)&(fh[...,0]<110)); blue=((fh[...,2]<222)&(fh[...,1]<34)&(yy<560)).astype(np.float32); red=np.clip((fh[...,1]-70)/50,0,1)*((fh[...,0]<14)|(fh[...,0]>168)); tan=np.clip((fh[...,1]-38)/26,0,1)*((fh[...,0]>17)&(fh[...,0]<36))*(L>.45)
    bl=lambda q,k=2:cv2.GaussianBlur(q.astype(np.float32),(0,0),k)
    p=ink(p,bl(blue,2.4)*.9,'#8fb6ff'); p=ink(p,bl(green,4)*.95,'#7fd6b0'); p=ink(p,bl(tan),'#ffc23a'); p=ink(p,bl(red),'#ff5a3c'); g=gray(b,.12,.80,.95); p=ink(p,half(np.clip(1.0-g,0,1),7,45),K)
    fr=np.zeros((H*2,W*2),np.uint8); im2=Image.fromarray(fr); ImageDraw.Draw(im2).rounded_rectangle([64*2,64*2,1136*2,1296*2],radius=90*2,fill=255); fr=cv2.resize(np.asarray(im2),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; s=s*(1-fr[...,None])+p*fr[...,None]
    o=Image.new('L',(W*2,H*2),0); d=ImageDraw.Draw(o); w=14
    for x,y,dx,dy in ((140,140,1,1),(1060,140,-1,1),(140,1220,1,-1),(1060,1220,-1,-1)): d.line([(x*2,(y+dy*110)*2),(x*2,y*2),((x+dx*110)*2,y*2)],fill=255,width=w,joint='curve')
    d.line([(570*2,680*2),(630*2,680*2)],fill=255,width=9); d.line([(600*2,650*2),(600*2,710*2)],fill=255,width=9); o=cv2.resize(np.asarray(o),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; s=ink(s,cv2.dilate(o,np.ones((7,7))),K); s=ink(s,o,'#ffffff')
    r=txt([dict(text='REC',font='bill',size=92,x=244,y=236)]); s=ink(s,cv2.dilate(r,np.ones((13,13))),K); s=ink(s,r,'#ffffff'); s=ink(s,disc(200,204,29),K); s=ink(s,disc(200,204,23),'#ff1f2e')
    s=ink(s,txt([dict(text='Kyree Films',font='risque',fit=1080,x=600,y=1560,a='m',sy=1.35)]),'#ffe9c4'); s=ink(s,block([[('weddings, events and sports by','A PORTLAND VIDEOGRAPHER')],[('website by','ROBERT LAZAU')]],1668,size=54),'#8fb6ff'); save('kyree',finish(s,'#e6ecff',16,.3))
# --- Maple Classic Guide: a 1751 mushroom that turns into a game
def p_maple():
    K='#1d1036'; s=blank('#5b2bd6'); yy,xx=YX(); s=ink(s,disc(600,840,520),'#7d49f2'); c=30; s=ink(s,(((xx//c+yy//c)%2)<1).astype(np.float32)*np.clip((yy-900)/600,0,1)*(yy>1290),'#4a1fbd'); s=ink(s,np.clip(yy-1326,0,1),'#2f8f3c'); s=ink(s,((yy>1326)&(yy<1326+c)).astype(np.float32),'#8be04a')
    im=cv2.cvtColor(cv2.imread(M+'mushrooms.webp'),cv2.COLOR_BGR2RGB); ma=cv2.imread(M+'mushrooms-matte.webp',0); cut=lambda x0,x1:(im[200:620,x0:x1],ma[200:620,x0:x1]); I,A=cut(560,820); a=(150,330,900); B=np.dstack([put(I[...,i],*a,0) for i in range(3)]); q=np.clip((put(A,*a,0)/255-.3)*1.8,0,1); q[1340:]=0
    # left half painted, right half in blocks
    b2=cv2.resize(cv2.resize(B,(W//c,H//c),interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_NEAREST); q2=(cv2.resize(cv2.resize(q,(W//c,H//c),interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_NEAREST)>.5).astype(np.float32)
    n=np.random.default_rng(4).random((H//c,W//c)); n=cv2.resize(n,(W,H),interpolation=cv2.INTER_NEAREST); sw=((xx//c*c-560)/230+n*.9>.55); G=gray(B,.10,.62,.8); G2=gray(b2,.10,.62,.8)
    e=grow(q,7)*(~sw)+cv2.dilate(q2,np.ones((21,21)))*sw; s=ink(s,np.clip(e,0,1),K); p=ink(s,q,'#ffd98a'); capm=(yy<725).astype(np.float32); p=ink(p,q*capm,'#ff8f1f'); p=ink(p,half(np.clip(1.0-G,0,1),8,40)*q,K)
    lev=np.clip(np.floor(G2*4.999),0,4).astype(int); cp=np.array([rgb(h) for h in ('#7a1f12','#c93d12','#ff7a14','#ffa62b','#ffd98a')],np.float32); st=np.array([rgb(h) for h in ('#5a3a2a','#a8703a','#e0a860','#ffd98a','#fff3d0')],np.float32); px=np.where((yy//c*c<725)[...,None],cp[lev],st[lev]); u=s*(1-q2[...,None])+px*q2[...,None]; s=np.where(sw[...,None],u,p)
    r=lambda x0,y0,x1,y1:((xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)).astype(np.float32); s=ink(s,r(270,210,930,276),K); s=ink(s,r(282,222,918,264),'#ffffff'); s=ink(s,r(282,222,760,264),'#ff2f4b'); s=ink(s,r(282,222,760,234),'#ff8f9f')
    s=ink(s,txt([dict(text='HP',font='bill',size=76,x=186,y=270)]),'#ffffff')
    t=txt([dict(text='Maple',font='jacquard',fit=1060,x=600,y=1540,a='m',sy=.92)]); s=ink(s,sh(cv2.dilate(t,np.ones((9,9))),6,8),K); s=ink(s,t,'#ffd21f')
    t=txt([dict(text='Classic Guide',font='jacquard',fit=1060,x=600,y=1680,a='m',sy=1.0)]); s=ink(s,sh(cv2.dilate(t,np.ones((7,7))),4,5),K); s=ink(s,t,'#ffffff'); s=ink(s,block([[('a free fan guide, made for phones by','ROBERT LAZAU')]],1760,size=46),'#ffffff'); save('maple',finish(s,'#f2ecff',17,.35))
# --- Your Cause (the nonprofit page): Goltzius's standard bearer (1587), here to volunteer
def p_cause():
    K='#1b1238'; im=cv2.imread(M+'standard-bearer.webp',0); k=1200/im.shape[1]; g=put(im,0,-4,1200)/255; g=np.clip((g-.24)/(.80-.24),0,1); yy,xx=YX()
    def pol(p): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32([((x-20)*k*16,((y-24)*k-4)*16) for x,y in p])],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
    flag=pol([(20,24),(780,24),(832,72),(905,125),(985,215),(1060,310),(1130,400),(1190,474),(1190,1402),(1140,1395),(1090,1362),(1038,1330),(1045,1290),(1000,1290),(960,1255),(910,1235),(860,1205),(820,1180),(830,1145),(740,1135),(450,1057),(375,997),(340,967),(290,917),(240,837),(200,757),(170,680),(130,600),(92,480),(50,330),(28,200)])
    man=pol([(130,190),(175,180),(215,190),(222,235),(215,262),(240,330),(262,350),(330,400),(385,445),(412,470),(400,410),(430,400),(470,430),(505,445),(485,380),(480,330),(500,270),(540,258),(590,262),(612,212),(645,255),(682,290),(690,330),(650,372),(628,420),(640,447),(700,458),(706,490),(690,522),(640,540),(700,580),(745,620),(800,660),(845,720),(858,780),(840,860),(800,905),(740,932),(690,912),(640,880),(640,930),(690,1030),(742,1160),(850,1270),(920,1360),(975,1425),(1018,1440),(1005,1480),(1000,1535),(960,1545),(945,1465),(880,1395),(790,1310),(700,1235),(610,1160),(625,1230),(642,1320),(638,1420),(610,1560),(615,1640),(570,1655),(518,1645),(560,1590),(565,1480),(545,1350),(535,1230),(490,1150),(450,1060),(440,990),(415,920),(370,950),(345,900),(345,760),(350,680),(395,590),(402,545),(330,550),(210,520),(165,480),(163,380),(190,290),(175,275),(150,250)])
    s=blank('#8fd3ff'); s=ink(s,np.clip((yy-1165)*.02,0,1),'#ffe9b8'); s=ink(s,np.clip(yy-(1590+34*np.sin(xx*.005+2)),0,1),'#39a05a'); s=ink(s,flag*(1-man),'#ff4a26')
    t=txt([dict(text='YOUR',font='gasoek',fit=590,x=250,y=196,rot=-13,sy=1.16)]); t=np.maximum(t,sh(txt([dict(text='CAUSE',font='gasoek',fit=535,x=300,y=600,rot=-45,sy=1.55)]),352,-116)); s=ink(s,t*flag*(1-man),'#fff0cf'); s=ink(s,man,'#fff0cf'); c=np.clip((1-g)*1.14-.03,0,1); cl=flag*(1-man); c=c*(1-cl)+cl*(c**1.25*.80*(1-t)+c**1.7*.52*t); s=ink(s,c,K)   # the engraved folds, lighter where the words are
    x,y=(505-20)*k,(664-24)*k; o=Thing(x,y,9,.82); o.fill([(-128,-84),(128,-84),(128,84),(-128,84)],'#ffffff').fill([(-128,-84),(128,-84),(128,-22),(-128,-22)],'#e3131f').text('HELLO my name is',0,-38,37,'bill','#ffffff').text('Volunteer',0,44,43,'playwrite',K); s,_=o.on(s,K,7,5)
    b=np.clip(yy-1676,0,1); s=ink(s,b,K); s=ink(s,block([[('starring','THE PEOPLE WHO SHOW UP'),('and','EVERYONE WHO GAVE TWENTY BUCKS')],[('directed by','ROBERT LAZAU')]],1728,size=49,lead=1.06),'#fff0cf'); save('cause',finish(s,'#fff7e6',18,.35))
A.update(cause=p_cause,matman=p_matman,refined=p_refined,towguys=p_towguys,fx4=p_fx4,paw=p_paw,kyree=p_kyree,maple=p_maple)
if __name__=='__main__':
    for n in (sys.argv[1:] or ('matman','refined','towguys','fx4','paw','kyree','maple')): A[n]()
