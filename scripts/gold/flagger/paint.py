"""passes/NNN.exr -> what the page's shader needs: a grey drawing without its grain, and flat color under it."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('FLAGGER_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
import numpy as np,cv2,exr
from PIL import Image,ImageDraw,ImageFont
W,H=950,1070
LIME=(214,255,0); ORANGE=(255,92,24); RED=(226,42,28); WHITE=(255,255,255)
def letters(word,face,ink):   # one side of the paddle, 1024 px for 0.64 m
    s=1024; im=Image.new('L',(s,s),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(os.environ['OVERPASS'],340); b=d.textbbox((0,0),word,font=f); d.text(((s-b[2]-b[0])/2,(s-b[3]-b[1])/2),word,font=f,fill=255); im=np.asarray(im,np.float32)/255
    im=cv2.resize(im,(int(s*.86),int(s*1.12)))   # tall and narrow, like the real ones
    y0=(im.shape[0]-s)//2; im=im[y0:y0+s]; o=np.zeros((s,s),np.float32); x0=(s-im.shape[1])//2; o[:,x0:x0+im.shape[1]]=im; return o
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grad(a): return np.hypot(cv2.Sobel(a,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(a,cv2.CV_32F,0,1,ksize=3))/8
TXT=None; SUN=cv2.imread(HERE+'/sun.png',0).astype(np.float32)/255
def paint(k):
    global TXT
    if TXT is None: TXT=(letters('STOP',0,0),letters('SLOW',0,0))
    o=exr.load(k)
    if o['Combined'].shape[1]!=W: o={n:cv2.resize(np.where(np.isfinite(v),v,0) if n!='Depth.Z' else np.minimum(v,9),(W,H),interpolation=cv2.INTER_LINEAR) for n,v in o.items()}
    C=o['Combined']; a=np.clip(C[...,3],0,1); un=lambda x:x/np.maximum(a,1e-3)[...,None]
    L=np.clip(un(C[...,:3])[...,1],0,4); R=un(o['rest'][...,:3]); ids=np.concatenate([o[f'id{i}'][...,:3] for i in range(4)],2); vest,jack,trou,skin,hat,glass,sign,pole,fur,glove=[np.clip(ids[...,i],0,1) for i in range(10)]
    N=np.stack([o['Normal.'+c] for c in 'XYZ'],2); Z=np.where(a>.02,np.minimum(o['Depth.Z'],9),7.); x,y,z=R[...,0],R[...,1],R[...,2]
    g=lambda v,k_=1.: np.clip(v*k_,0,1)**(1/2.2)
    T=np.ones((H,W),np.float32); T=T*(1-vest)+vest*g(L,1.05); T=T*(1-jack)+jack*g(L,3.6)*.84; T=T*(1-trou)+trou*g(L,1.9)*.95; T=T*(1-skin)+skin*g(L,1.9); T=T*(1-hat)+hat*g(L,.95); T=T*(1-glass)+glass*g(L,1.); T=T*(1-pole)+pole*g(L,1.2)
    P=np.ones((H,W,3),np.float32)*np.array(WHITE,np.float32)
    lay=lambda P,c,m: P*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    # the vest: lime, two bands and two braces of tape with orange edges, a zip
    band=np.minimum(np.abs(z-1.10),np.abs(z-.945)); brace=np.abs(np.abs(x)-.128); t=np.minimum(band,brace); e=.0022
    tape=1-sm(.0265-e,.0265+e,t); edge=(1-sm(.0345-e,.0345+e,t))*(1-tape); P=lay(P,LIME,vest); P=lay(P,ORANGE,edge*vest); P=lay(P,WHITE,tape*vest)
    zipp=(1-sm(.002,.0045,np.abs(x)))*(y<0)*(z<1.29); T*=1-.75*zipp*vest; T=np.where(vest*tape>.5,np.clip(T*1.06,0,1),T)
    # the paddle
    fr=(y<0)[...,None]; s=1024/.64; u=np.where(y<0,x,-x)*s+512; v=512-z*s; txt=np.where(y<0,cv2.remap(TXT[0],u.astype(np.float32),v.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR),cv2.remap(TXT[1],u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR))
    q=np.maximum(np.maximum(np.abs(x),np.abs(z)),(np.abs(x)+np.abs(z))/2**.5); rim=sm(.268,.272,q)*(1-sm(.281,.285,q))
    face=np.where(fr,np.array(RED,np.float32),np.array(ORANGE,np.float32)); mark=np.clip(txt+rim,0,1); isF=np.abs(y)<.02
    col=np.where(fr,face*(1-mark[...,None])+255*mark[...,None],face); P=P*(1-sign[...,None])+col*sign[...,None]
    st=np.clip(g(L,.75),0,1)*.22+.60; st=np.where(y<0,st,st*(1-.93*mark)); T=T*(1-sign)+sign*st
    sun=cv2.remap(SUN,((x/.021+1)*128).astype(np.float32),((1.777-z)/.021*128+128).astype(np.float32),cv2.INTER_LINEAR)*hat*(y<-.10); T=T*(1-.88*sun)
    # lines: where one thing meets another, where it steps back, where it folds
    b=lambda m,s_: cv2.GaussianBlur(m,(0,0),s_)
    out=sum(grad(ids[...,i]) for i in range(8))+grad(a); dz=np.clip((grad(b(Z.astype(np.float32),.7))-.006)*22,0,1); cr=sum(grad(b(N[...,i].astype(np.float32),.8)) for i in range(3)); cr=np.clip((cr-.10)*3.2,0,1)*(1-.55*vest)*(1-hat*.3)
    line=np.clip(np.maximum(np.maximum(np.clip(b(out,.8)*3.2,0,1),dz),cr*(.75-.3*skin)),0,1); line=np.clip(b(line.astype(np.float32),.7)*1.25,0,1)*(1-glass)
    T=T*(1-.93*line)
    # a little wider than the figure, so its outline has somewhere to sit
    A=np.clip(cv2.dilate(a.astype(np.float32),np.ones((3,3),np.uint8)),0,1); T=np.where(a<.5,np.minimum(T,1-line),T)
    # a speck of jacket or trousers showing through the vest: paint it out
    bad=np.zeros((H,W),np.uint8)
    for q_ in (jack,trou): n,l,st,_=cv2.connectedComponentsWithStats((q_>.25).astype(np.uint8)); bad|=np.isin(l,[i for i in range(1,n) if st[i,4]<320]).astype(np.uint8)
    if bad.any():
        bad=cv2.dilate(bad,np.ones((11,11),np.uint8))*(a>.99); T=cv2.inpaint((np.clip(T,0,1)*255).astype(np.uint8),bad,5,cv2.INPAINT_TELEA)/255.; P=cv2.inpaint(P.clip(0,255).astype(np.uint8),bad,5,cv2.INPAINT_TELEA).astype(np.float32)
    return np.clip(T,0,1).astype(np.float32),P,A
def sheet(k):
    T,P,A=paint(k); return np.vstack([np.repeat((T*A+(1-A)*0)[...,None],3,2)*255,P*A[...,None]]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    for k in map(int,sys.argv[1:]): cv2.imwrite(f'{WORK}/sheet{k}.png',sheet(k)[...,::-1])
