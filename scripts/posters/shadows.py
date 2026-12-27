"""The shadows on the white stretch of fence (src/shadows.tsx).

    pip install pillow numpy opencv-python onnxruntime
    python3 scripts/posters/shadows.py <folder with the two cutout models>

Cuts the people out of three shots from Robert's own films, frame by frame, and
writes for each one:
  shadow-<n>-1280.mp4, -768.mp4   the shot on top, its cutout underneath (one file, so they can't drift apart)
  shadow-<n>-1280.webp, -768.webp the same, one frame, for before the clip plays
  shade-<n>.webp                  just the shadow, for reduce motion and browsers without WebGL
Also the fence painted white, and its brushed edges.
The models are u2net_human_seg.onnx and isnet-general-use.onnx from
github.com/danielgatis/rembg/releases (v0.0.0). They're only needed here, never on the site."""
import sys,subprocess,cv2,numpy as np
import pasteup as U
from build import OUT,save
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]; HOME=ROOT/'public/home'
# name: clip, first and last frame, model, the frame that stands still, crop (x,y,w,h), extra frames held on the last one
SHOTS=dict(
    hayes=(HOME/'hayes.mp4',154,190,'human',30,(0,0,1280,720),0),
    jerry=(HOME/'armadas.mp4',50,94,'human',24,(190,170,978,550),0),
    emopi=(HOME/'hero.mp4',366,396,'isnet',29,(0,0,1600,900),12),
)
FILES=dict(human='u2net_human_seg.onnx',isnet='isnet-general-use.onnx'); NETS={}
def cut(model,f,folder):
    import onnxruntime as ort
    if model not in NETS: NETS[model]=ort.InferenceSession(str(Path(folder)/FILES[model]))
    n=1024 if model=='isnet' else 320; x=cv2.cvtColor(cv2.resize(f,(n,n),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32); x/=max(x.max(),1e-6)
    x=x-.5 if model=='isnet' else (x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    s=NETS[model]; o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; o=(o-o.min())/(o.max()-o.min()+1e-6); return cv2.resize(o,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
def frames(v,a,b):
    c=cv2.VideoCapture(str(v)); r=[c.read()[1] for _ in range(b)]; return r[a:]
def tidy(M):
    """steady the cutouts, drop bystanders and ghosts, fill holes"""
    M=np.stack(M); P=np.pad(M,((1,1),(0,0),(0,0)),mode='edge'); M=np.median(np.stack([P[:-2],P[1:-1],P[2:]]),0); out=[]
    for m in M:
        m=np.clip((m-.45)/.4,0,1); b=(m>.5).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(b); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>.012*b.size]).astype(np.uint8)
        inv=1-keep; n,l,st,_=cv2.connectedComponentsWithStats(inv); hole=np.isin(l,[i for i in range(1,n) if st[i,4]<.002*b.size]); near=cv2.dilate(keep,np.ones((9,9),np.uint8)); out.append(np.where(hole,1,m*near).astype(np.float32))
    return out
def soften(m):
    """a cast shadow is crisp near the top of the wall and soft toward the ground"""
    h=m.shape[0]; k=h/720; sharp=cv2.GaussianBlur(m,(0,0),1.1*k); mid=cv2.GaussianBlur(m,(0,0),5*k); far=cv2.GaussianBlur(m,(0,0),13*k); y=np.linspace(0,1,h,dtype=np.float32)[:,None]
    a=np.clip((y-.30)/.36,0,1); b=np.clip((y-.66)/.34,0,1); return (sharp*(1-a)+mid*a)*(1-b)+far*b
def shade(name,m,w):
    """the shadow alone: solid black that breaks into dots where it goes soft"""
    h=round(m.shape[0]*w/m.shape[1]); m=cv2.resize(m,(w*2,h*2),interpolation=cv2.INTER_AREA); yy,xx=np.mgrid[0:h*2,0:w*2].astype(np.float32); c=9.; u,v=(xx+yy)*.7071/c,(yy-xx)*.7071/c
    d=.5+.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v)); soft=np.clip((yy/(h*2)-.34)/.2,0,1); d=.5+(d-.5)*soft; a=np.clip((m*1.04-d*.94-.05)*(9-3*(1-soft))+.5,0,1)*(m>.02); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    f=OUT/f'shade-{name}.webp'; cv2.imwrite(str(f),np.dstack([np.full((h,w,3),(20,22,23),np.uint8),(a*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,60]); print(f.name,f.stat().st_size//1024,'KB')
def shot(name,folder,cache=None):
    v,a,b,model,still,(x,y,w,h),hold=SHOTS[name]; fr=frames(v,a,b)
    M=[cut(model,f,folder) for f in fr]; M=[soften(m[y:y+h,x:x+w]) for m in tidy(M)]; fr=[f[y:y+h,x:x+w] for f in fr]
    order=list(range(len(fr)))+[len(fr)-1]*hold+list(range(len(fr)-2,0,-1)); order=order[still:]+order[:still]   # there and back, starting on the still
    shade(name,M[still],1280)
    for W,crf in ((1280,27),(768,28)):
        H=W*9//16; one=lambda i:np.vstack([cv2.resize(fr[i],(W,H),interpolation=cv2.INTER_AREA if w>W else cv2.INTER_CUBIC),cv2.cvtColor((cv2.resize(M[i],(W,H),interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)])
        cv2.imwrite(str(OUT/f'shadow-{name}-{W}.webp'),one(still),[cv2.IMWRITE_WEBP_QUALITY,60]); f=OUT/f'shadow-{name}-{W}.mp4'
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H*2}','-r','24','-i','-','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-an',str(f)],stdin=subprocess.PIPE)
        for i in order: p.stdin.write(one(i).tobytes())
        p.stdin.close(); p.wait(); print(f.name,f.stat().st_size//1024,'KB',len(order),'frames')
def robert():
    """Robert, from the photo on the Golden Boy poster: only his shadow is used. The light beam
    behind him isn't part of him, and the photo stops at his shoulder, so the arm is carried on."""
    m=cv2.imread(str(Path(__file__).parent/'src/robert-matte.webp'),0).astype(np.float32)/255; m=m[:930]; h,w=m.shape
    b=cv2.morphologyEx((m>.8).astype(np.uint8),cv2.MORPH_OPEN,np.ones((41,41),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(b); b=(l==1+np.argmax(st[1:,4])).astype(np.uint8); m=np.clip((m*cv2.dilate(b,np.ones((25,25),np.uint8))-.45)/.4,0,1)
    E=300; o=np.zeros((h,w+E),np.float32); o[:,:w]=m; col=m[:,w-3]>.5; top=int(np.argmax(col)); slope=max(.2,(top-int(np.argmax(m[:,w-60]>.5)))/57)
    for x in range(E): o[min(h,round(top+slope*x+h*.62*(x/E)**2.6)):,w+x]=1
    o=soften(cv2.GaussianBlur(o,(0,0),1.2)); W=w+E; shade('robert',o,W)
    im=np.vstack([np.zeros_like(o),o]); f=OUT/'shadow-robert.webp'; cv2.imwrite(str(f),(im*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,70]); print(f.name,f.stat().st_size//1024,'KB',W,h)
def fence():
    white=U.boards(col=(219,232,238),chips=(.9,0)).astype(np.float32); flat=np.median(white.reshape(-1,3),0); white=np.where(white>150,flat+(white-flat)*.6,white); green=U.boards(chips=(.9,0)).astype(np.float32); h,w=white.shape[:2]
    c=np.clip((U.nz(h,w,24,95,57,4)*.7+U.nz(h,w,260,260,58,2)*.3-.775)*15,0,1)[...,None]*.85; im=np.clip(white*(1-c)+green*c,0,255).astype(np.uint8); save('boards-white',im,(1440,),q=64)
    # the brushed edges, cut from the same boards so the joints line up
    H=170; x=np.arange(w,dtype=np.float32); yy=np.arange(H,dtype=np.float32)[:,None]
    for n,s in (('top',71),('foot',83)):
        long=U.nz(8,w,150,8,s,2)[4]; brush=U.nz(8,w,9,8,s+1,3)[4]; e=(18+long*70+brush*46)[None,:]; dry=U.nz(H,w,3,90,s+2,2); a=np.clip((yy-e)*.6,0,1)*np.clip((yy-e)/46+dry*1.5-.35,0,1)
        t=im[h-H:] if n=='top' else im[:H][::-1]; o=np.dstack([t,(a*255).astype(np.uint8)]); o=o if n=='top' else o[::-1]; save('edge-'+n,o,(1440,),q=60)
if __name__=='__main__':
    folder=sys.argv[1]; want=sys.argv[2:]
    if not want or 'fence' in want: fence()
    if not want or 'robert' in want: robert()
    for n in SHOTS:
        if not want or n in want: shot(n,folder)
