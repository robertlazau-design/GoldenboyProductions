"""The poster designs. Each p_<name>() prints one 1200x1800 sheet to .build/<name>.png.
photo = halftone ink on a flat color; type is set in the free fonts in fonts/ (see OFL.txt)."""
import cv2,numpy as np,math,sys
from PIL import Image,ImageDraw,ImageFont
W,H=1200,1800
from pathlib import Path
HERE=Path(__file__).parent; SRC=str(HERE/'src')+'/'; WEB=HERE.parent.parent/'public/fonts'
FONTS={'sprat-cond':WEB/'SpratCondensed-Black.woff2','savate':WEB/'Savate.woff2','exile':WEB/'Exile.woff2','matemasie':WEB/'Matemasie.woff2','barrio':WEB/'Barrio.woff2','bill':WEB/'LeagueGothic.woff2'}
font=lambda n:str(FONTS.get(n,HERE/'fonts'/f'{n}.woff2'))
TMP=HERE/'.build'; TMP.mkdir(exist_ok=True); P=str(HERE.parent.parent/'public')+'/'
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)
def load(p,m=None):
    im=cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2RGB); return im,(cv2.imread(m,0) if m else None)
def place(im,m,x,y,w,flip=False,rot=0):
    """put a picture (and matte) on the W x H sheet; x,y top left, w width"""
    k=w/im.shape[1]; M=np.float32([[k,0,x],[0,k,y]])
    if flip: im=im[:,::-1]; m=m[:,::-1] if m is not None else None
    if rot: c=(im.shape[1]/2,im.shape[0]/2); R=cv2.getRotationMatrix2D(c,rot,1); R=np.vstack([R,[0,0,1]]); M=(np.vstack([M,[0,0,1]])@R)[:2].astype(np.float32)
    a=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); q=np.full(im.shape[:2],255,np.uint8) if m is None else m
    return a.astype(np.float32),cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC).astype(np.float32)/255
def gray(a,lo=.04,hi=.96,g=1): v=(a@np.array([.3,.59,.11],np.float32))/255; return np.clip((v-lo)/(hi-lo),0,1)**g
def half(g,p=9,ang=45,soft=1.0,shape='dot'):
    """ink coverage 0..1 -> antialiased halftone. g = darkness"""
    y,x=np.mgrid[0:H,0:W].astype(np.float32); a=math.radians(ang); u=(x*math.cos(a)+y*math.sin(a))/p*2*math.pi; v=(-x*math.sin(a)+y*math.cos(a))/p*2*math.pi
    t=(np.cos(u)+np.cos(v))/4+.5 if shape=='dot' else np.cos(v)/2+.5
    return np.clip((g*1.12-.06-(1-t))*p*.55*soft+.5,0,1)
def ink(sheet,cov,col,mode='over'):
    c=rgb(col); return sheet*(1-cov[...,None])+(c if mode=='over' else sheet*c/255)*cov[...,None]
def txt(lines,S=2):
    al=np.zeros((H,W),np.float32)
    for L in lines:
        im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(font(L['font']),int(L.get('size',200)*S)); tr=L.get('track',0)
        w=f.getlength(L['text'])+tr*f.size*(len(L['text'])-1)
        if L.get('fit'): f=ImageFont.truetype(font(L['font']),int(L.get('size',200)*S*L['fit']*S/w)); w=f.getlength(L['text'])+tr*f.size*(len(L['text'])-1)
        x=L['x']*S-(w/2 if L.get('a')=='m' else w if L.get('a')=='r' else 0); px=0
        if tr:
            for i,c in enumerate(L['text']): d.text((x+f.getlength(L['text'][:i+1])-f.getlength(c)+tr*f.size*i,L['y']*S),c,font=f,fill=255,anchor='ls')
        else: d.text((x,L['y']*S),L['text'],font=f,fill=255,anchor='ls')
        a=cv2.resize(np.asarray(im),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        if L.get('sy',1)!=1: a=cv2.warpAffine(a,np.float32([[1,0,0],[0,L['sy'],L['y']*(1-L['sy'])]]),(W,H),flags=cv2.INTER_LINEAR)
        if L.get('rot'): a=cv2.warpAffine(a,cv2.getRotationMatrix2D((L['x'],L['y']),L['rot'],1),(W,H),flags=cv2.INTER_CUBIC)
        al=np.maximum(al,np.clip(a,0,1))
    return al
def block(lines,y,col_w=1040,size=44,face=font('bill'),lead=1.12,x=600):
    """billing block: [(small words, BIG words)...] per line, centred"""
    S=2; im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im); fb=ImageFont.truetype(face,size*S); fs=ImageFont.truetype(face,int(size*S*.52))
    for ln in lines:
        parts=[]; w=0
        for small,big in ln:
            for t,f in ((small,fs),(big,fb)):
                if t: parts.append((t,f,w)); w+=f.getlength(t)+size*S*.16
            w+=size*S*.12
        x0=x*S-(w-size*S*.28)/2
        for t,f,px in parts: d.text((x0+px,y*S),t,font=f,fill=255,anchor='ls')
        y+=size*lead
    return cv2.resize(np.asarray(im),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
rng=np.random.default_rng(5)
def noise(s,seed=0,o=4):
    r=np.random.default_rng(seed); a=np.zeros((H,W),np.float32); amp=1
    for k in range(o): n=r.random((max(2,int(H/s)),max(2,int(W/s)))).astype(np.float32); a+=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)*amp; amp*=.55; s=max(2,s/2.1)
    return (a-a.min())/(a.max()-a.min())
def finish(s,paper='#f3ecdc',seed=1,wear=.35):
    """press it: ink misses the paper a little, folds rub, paper fibre"""
    pap=rgb(paper); n=noise(5,seed,3); miss=np.clip((n-.80)*9,0,1)*wear; big=noise(240,seed+7,4); fold=np.zeros((H,W),np.float32)
    for q in (H//2,): fold[q-1:q+2]=1
    fold[:, W//2-1:W//2+2]=1; fold=cv2.GaussianBlur(fold,(0,0),2.2)*1.6*np.clip((noise(14,seed+3,3)-.42)*5,0,1); m=np.clip(miss+fold*.55,0,.85)[...,None]
    s=s*(1-m)+pap*m; s=s*(.955+.075*big[...,None])+rng.normal(0,3.4,(H,W,1)).astype(np.float32); return np.clip(s,0,255).astype(np.uint8)
def blank(c): return np.ones((H,W,3),np.float32)*rgb(c)
def save(n,s): cv2.imwrite(str(TMP/f'{n}.png'),cv2.cvtColor(s,cv2.COLOR_RGB2BGR)); print(n,flush=True)
def disc(x,y,r): yy,xx=np.mgrid[0:H,0:W]; return np.clip(r-np.hypot(xx-x,yy-y)+.5,0,1).astype(np.float32)
# --- 1 Golden Boy: Robert, printed in black and gold
def p_golden():
    im,m=load(SRC+'robert.webp',SRC+'robert-matte.webp'); a,_=place(im,None,-60,-20,1320); g=gray(a,.02,.62,.8); s=blank('#f7b51c')
    d=1-g; s=ink(s,half(np.clip(d*1.06,0,1)*(d>.05),8,52),'#15110a'); hl=np.clip((g-.72)*3,0,1); s=ink(s,half(hl,8,22),'#fff3cf')
    band=np.clip((np.mgrid[0:H,0:W][0]-1130)/420,0,1).astype(np.float32); s=s*(1-band[...,None])+rgb('#15110a')*band[...,None]
    t=txt([dict(text='Golden',font='sprat-cond',fit=1090,x=600,y=1330,a='m',track=-.02,sy=1.5),dict(text='Boy',font='sprat-cond',fit=640,x=600,y=1590,a='m',track=-.02,sy=1.1)]); s=ink(s,t,'#f7b51c')
    s=ink(s,block([[('films, photos and websites by','ROBERT LAZAU'),('starring','YOU')]],1768,size=46),'#f7b51c'); save('golden',finish(s,'#fff1c9',1,.3))
# --- 2 Strain: flat colour, cut paper, a sheet that turns into the title
def p_strain():
    im,m=load(SRC+'strain-beret.webp',SRC+'strain-beret-matte.webp'); s=blank('#1f2bd6'); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); a=np.arctan2(yy-900,xx-600); r=np.hypot(xx-600,yy-900); ray=np.clip((np.sin(a*9+r*.0042)*.5)*r*.10+.5,0,1); s=ink(s,ray,'#ff4a2a')
    s=ink(s,disc(600,930,490),'#ffd21f'); b,q=place(im,m,30,505,2320); q=np.clip((q-.25)*1.6,0,1); g=gray(b,.02,.5,.62); s=ink(s,q,'#fff4d8'); s=ink(s,half(np.clip(1-g,0,1),8,45)*q,'#160f3a')
    t=txt([dict(text='Strain',font='exile',fit=1110,x=600,y=560,a='m',sy=2.0)]); back=t*(1-q); s=ink(s,back,'#160f3a'); 
    s=ink(s,block([[('a 4/20 dark comedy','MADE IN 48 HOURS')],[('nominated at the','48 HOUR FILM PROJECT')],[('directed and produced by','ROBERT LAZAU')]],1644,size=58),'#fff4d8'); save('strain',finish(s,'#fbeed0',2,.4))
# --- 3 Cousin Jerry: a monster picture
def p_jerry():
    im,m=load(SRC+'jerry.webp',SRC+'jerry-matte.webp'); s=blank('#ffd400'); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    s=ink(s,np.clip((yy-(980-.34*xx))*.5,0,1),'#ff7a1a'); s=ink(s,np.clip((yy-(1420-.30*xx))*.5,0,1),'#c3121f')
    # the gutter comes down
    pts=np.float32([[1230,560],[1240,690],[330,1500],[262,1420]]); gm=np.zeros((H,W),np.uint8); cv2.fillPoly(gm,[np.int32(pts*16)],255,cv2.LINE_AA,4); gm=gm.astype(np.float32)/255; d=((xx-262)*(-860)-(yy-1420)*(968))/-1295; s=ink(s,gm,'#fff3d6'); 
    for k,(o,w,c) in enumerate(((18,5,'#1c0f12'),(70,3,'#1c0f12'),(98,5,'#1c0f12'))):
        L=np.zeros((H,W),np.uint8); p0=(262+o*.55,1420+o*.68); p1=(1230+o*.12,560+o*1.05); cv2.line(L,(int(p0[0]*16),int(p0[1]*16)),(int(p1[0]*16),int(p1[1]*16)),255,w,cv2.LINE_AA,4); s=ink(s,L.astype(np.float32)/255*gm,c)
    e=cv2.Canny((gm*255).astype(np.uint8),50,150); s=ink(s,np.clip(cv2.GaussianBlur((e>0).astype(np.float32),(0,0),2)*2.6,0,1),'#1c0f12')
    b,q=place(im,m,-880,-470,3900); g=gray(b,.05,.85,.8); s=ink(s,q,'#fff3d6'); s=ink(s,half(1-g,8,38)*q,'#1c0f12')
    # red hat: find it in the frame
    hsv=cv2.cvtColor(np.clip(b,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV); red=(((hsv[...,0]<8)|(hsv[...,0]>172))&(hsv[...,1]>120)&(hsv[...,2]>70)).astype(np.float32)*(q>.5)*(np.mgrid[0:H,0:W][0]<1010); red=cv2.GaussianBlur(cv2.morphologyEx(red,cv2.MORPH_OPEN,np.ones((5,5))),(0,0),1.5); s=ink(s,red*.92,'#ff3a24','mul')
    sh=lambda L,dx,dy:cv2.warpAffine(L,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
    t=txt([dict(text='Cousin',font='matemasie',fit=1040,x=70,y=390,rot=5),dict(text='Jerry',font='matemasie',fit=800,x=230,y=660,rot=5)]); s=ink(s,sh(t,12,14),'#1c0f12'); s=ink(s,t,'#e4141c')
    t=txt([dict(text='vs. the gutter',font='matemasie',fit=1010,x=600,y=1650,a='m',rot=2)]); s=ink(s,sh(t,8,9),'#1c0f12'); s=ink(s,t,'#ffd400'); s=ink(s,block([[('a commercial for','ARMADAS EXTERIOR'),('directed by','ROBERT LAZAU')]],1748,size=50),'#fff3d6'); save('jerry',finish(s,'#fff2cd',3,.45))
# --- 4 Hayes Hustle: a western, in three inks
def p_hayes():
    im,m=load(SRC+'hayes-horse.webp',SRC+'hayes-horse-matte.webp'); s=blank('#f6dfb4'); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); s=ink(s,disc(600,860,500),'#f2621f'); s=ink(s,half(np.clip((yy-560)/900,0,1)*.9,12,0,shape='line')*disc(600,860,500),'#b51d1d')
    hill=1240+40*np.sin(xx*.004+1)+18*np.sin(xx*.013); s=ink(s,np.clip(yy-hill,0,1),'#2a1512'); 
    R=np.random.default_rng(3); tr=np.zeros((H,W),np.uint8)
    for x in np.arange(-20,1240,34):
        if 250<x<960 and R.random()<.55: continue
        h=R.uniform(90,260); y=hill[0,int(np.clip(x,0,W-1))]+12; cv2.fillPoly(tr,[np.int32([[x-h*.17,y],[x,y-h],[x+h*.17,y]])],255,cv2.LINE_AA)
    s=ink(s,tr.astype(np.float32)/255,'#2a1512'); b,q=place(im,m,-1130,-150,3150); g=gray(b,.05,.8,.8); q=np.clip((q-.3)*1.7,0,1); s=ink(s,q,'#2a1512'); s=ink(s,half(np.clip(g-.18,0,1)*1.15,8,45)*q,'#f2a24a')
    s=ink(s,txt([dict(text='Hayes',font='savate',fit=1080,x=60,y=330,track=-.02)]),'#2a1512'); s=ink(s,txt([dict(text='Hustle',font='savate',fit=1080,x=60,y=1610,track=-.02)]),'#f6dfb4')
    s=ink(s,block([[('kids, horses and sewing machines at','HAYES HUSTLE'),('directed by','ROBERT LAZAU')]],1740,size=48),'#f6dfb4'); save('hayes',finish(s,'#fbecc9',4,.5))
# --- 5 EMOPI: games poster, flat bands of colour
def p_emopi():
    im,m=load(SRC+'emopi-court.webp',SRC+'emopi-court-matte.webp'); s=blank('#0f7a5a'); b,q=place(im,m,-385,300,1888); g=cv2.GaussianBlur(gray(b,.02,.95,.8),(0,0),2.6); pal=['#0b2f6b','#1467c8','#12a5a0','#7fd13b','#e8f06a']
    for i,c in enumerate(pal[1:]): s=ink(s,np.clip((g-(.12+.2*i))*46+.5,0,1),c)
    s=ink(s,np.clip((q-.5)*6+.5,0,1),'#0b2f6b'); g2=cv2.GaussianBlur(gray(b,.0,.42,.75),(0,0),2.2)
    for i,(c,t) in enumerate((('#ff4f2e',.34),('#ffb21c',.58),('#fff2b0',.8))): s=ink(s,np.clip((g2-t)*46+.5,0,1)*np.clip((q-.5)*6+.5,0,1),c)
    yy=np.mgrid[0:H,0:W][0].astype(np.float32); s=ink(s,np.clip(yy-1330,0,1),'#0b2f6b'); s=ink(s,np.clip(302-yy,0,1),'#0b2f6b')
    for i,c in enumerate(('#ff4f2e','#ffb21c','#e8f06a','#7fd13b','#1467c8')): s=ink(s,np.clip(yy-(302-i*46-34),0,1)*np.clip(302-i*46-yy,0,1),c)
    s=ink(s,txt([dict(text='EMOPI',font='climate-crisis',fit=1090,x=600,y=1610,a='m',sy=1.35)]),'#e8f06a'); s=ink(s,block([[('the people behind','THE PROGRAM'),('filmed in','GRESHAM, OREGON')]],1730,size=54),'#ffffff'); save('emopi',finish(s,'#eef4e4',5,.3))
# --- 6 Valentines: two pinks, printed twice
def p_val():
    im,_=load(SRC+'valentines.webp'); s=blank('#ffd6e4'); a,_=place(im,None,-560,-60,3340); g=gray(a,.08,.80,.9); b,_=place(im,None,-520,-40,3340); g3=gray(b,.08,.80,.9)
    s=ink(s,half(np.clip(1.0-g3,0,1)*.9,12,75),'#ff8a3c','mul'); s=ink(s,half(np.clip(1.04-g,0,1),12,15),'#ff1f86','mul'); 
    t=txt([dict(text='Valentines',font='interlope',fit=1130,x=600,y=700,a='m',rot=8),dict(text='Model',font='interlope',fit=720,x=130,y=1150,rot=8),dict(text='Mash',font='interlope',fit=700,x=430,y=1480,rot=8)]); s=ink(s,cv2.dilate(t,np.ones((5,5))),'#ffffff')
    s=ink(s,block([[('models, photographers and','FILMMAKERS')],[('directed by','ROBERT LAZAU')]],1680,size=56),'#ffffff'); save('val',finish(s,'#fff0f5',6,.35))
# --- 7 Hive: quiet
def p_hive():
    im=cv2.cvtColor(cv2.imread(P+'projects/hive-recovery.webp'),cv2.COLOR_BGR2RGB); s=blank('#efe3d3'); a,_=place(im,None,-520,300,1900); hexm=np.zeros((H,W),np.uint8); cx,cy,r=600,840,500; cv2.fillPoly(hexm,[np.int32([[cx+r*math.cos(math.pi/6+k*math.pi/3),cy+r*math.sin(math.pi/6+k*math.pi/3)] for k in range(6)])],255,cv2.LINE_AA); h=hexm.astype(np.float32)/255; g=gray(a,.06,.82,.85)
    s=ink(s,h,'#f0b184'); s=ink(s,half(1-g,7,45)*h,'#7a2b22'); s=ink(s,txt([dict(text='Hive Recovery',font='cantique',fit=1080,x=60,y=270)]),'#7a2b22'); s=ink(s,block([[('a website film for','HIVE RECOVERY COLLECTIVE')],[('visual director','ROBERT LAZAU')]],1580,size=54),'#7a2b22'); save('hive',finish(s,'#fbf4ea',7,.25))
# --- 8 Disaster: a warning
def p_dis():
    im,_=load(SRC+'fairview-siren.webp'); s=blank('#e4061c'); a,_=place(im,None,-640,120,2300); g=np.clip(a[...,0]/255*1.25,0,1)**.8; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); s=ink(s,half(np.clip(1.05-g,0,1),14,0,shape='line'),'#120305'); 
    t=txt([dict(text='Disaster',font='barrio',fit=1070,x=64,y=1240),dict(text='Prepared-',font='barrio',fit=1070,x=64,y=1470),dict(text='ness',font='barrio',size=250,x=64,y=1672)]); s=ink(s,t,'#fff1e4'); s=ink(s,block([[('for the','CITY OF FAIRVIEW')],[('produced and directed by','ROBERT LAZAU')]],1624,size=46,x=845),'#fff1e4'); save('dis',finish(s,'#ffe9dc',8,.45))
# --- 9 The door
def p_door():
    im,_=load(SRC+'royal-gloves.webp'); s=blank('#e9e3d2'); a,_=place(im,None,-880,0,2700); g=gray(a,.02,.8,.75); hsv=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV); red=cv2.GaussianBlur((((hsv[...,0]<9)|(hsv[...,0]>168))&(hsv[...,1]>120)&(hsv[...,2]>45)).astype(np.float32),(0,0),2)
    s=ink(s,red,'#f0301c'); s=ink(s,half(np.clip(1-g,0,1),8,45),'#17120f'); t=txt([dict(text='The',font='trickster',fit=560,x=64,y=1270),dict(text='door',font='trickster',fit=1070,x=64,y=1600)]); s=ink(s,cv2.dilate(t,np.ones((13,13))),'#17120f'); s=ink(s,t,'#ffc21a'); s=ink(s,cv2.dilate(block([[('for','ROYAL BRAND WOODWORKING')],[('photographs by','GRANT PAULI'),('website by','ROBERT LAZAU')]],1716,size=46),np.ones((15,15))),'#17120f'); s=ink(s,block([[('for','ROYAL BRAND WOODWORKING')],[('photographs by','GRANT PAULI'),('website by','ROBERT LAZAU')]],1716,size=46),'#ffffff'); save('door',finish(s,'#f7f2e4',9,.35))
# --- blank only: black and gold portrait for "Put yours up"
def p_classic():
    im,m=load(SRC+'armadas-woman.webp',SRC+'armadas-woman-matte.webp'); s=blank('#f7b51c'); a,q=place(im,m,-330,-30,2700); g=gray(a,.05,.82,.8)
    bg=gray(a,.05,.9,1); s=ink(s,half(np.clip(.95-bg*.55,0,1)*(1-q),8,52),'#15110a'); s=ink(s,q,'#fff3cf'); s=ink(s,half(np.clip(1-g,0,1),8,45)*q,'#15110a')
    yy=np.mgrid[0:H,0:W][0].astype(np.float32); b=np.clip((yy-1080)/330,0,1); t=np.clip((200-yy)/200,0,1)*.6; b=np.maximum(b,t)[...,None]; s=s*(1-b)+rgb('#15110a')*b; save('classic',finish(s,'#fff1c9',12,.3))
A=dict(classic=p_classic,golden=p_golden,strain=p_strain,jerry=p_jerry,hayes=p_hayes,emopi=p_emopi,val=p_val,hive=p_hive,dis=p_dis,door=p_door)
