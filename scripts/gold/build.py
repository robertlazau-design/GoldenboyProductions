"""The pictures and clips on the "everyone turns gold" homepage (src/gold.tsx).

    pip install numpy opencv-python onnxruntime
    python3 scripts/gold/build.py <folder with the two cutout models> [robert hayes panes phones close stills]

Each scene is a picture on top and its cutout underneath, in one file, so the
two can't drift apart: the cutout is the shape that turns gold. The models are
u2net_human_seg.onnx and isnet-general-use.onnx from github.com/danielgatis/rembg
(release v0.0.0). They're only needed here, never on the site.

The photos of the Photos scene come from photos.py, the tall screenshots for phones from sites.py,
and the man on the People Who Run Portland block from flagger/.
The clips come from public/home/hero.mp4 and friends (720p to 900p). Swap in the
camera originals for a sharper full-screen picture."""
import sys,os,subprocess,cv2,numpy as np
from pathlib import Path
B=Path(__file__).resolve().parents[2]; OUT=B/'public/home/gold'; HOME=B/'public/home'; MODELS=Path(sys.argv[1]); want=sys.argv[2:] or 'robert hayes panes phones close stills'.split(); N={}
def cut(f):
    import onnxruntime as ort
    s=N.setdefault('h',None) or ort.InferenceSession(str(MODELS/'u2net_human_seg.onnx')); N['h']=s
    x=cv2.cvtColor(cv2.resize(f,(320,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32); x/=max(x.max(),1e-6); x=(x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; o=(o-o.min())/(o.max()-o.min()+1e-6); return cv2.resize(o,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
def webp(n,im,q): cv2.imwrite(str(OUT/n),im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,im.shape,(OUT/n).stat().st_size//1024,'KB')
def enc(n,fr,crf):
    h,w=fr[0].shape[:2]; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-c:v','libx264','-preset','slow','-crf',str(crf),'-x264-params','aq-mode=3:aq-strength=1.1:deblock=-1,-1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-an',str(OUT/n)],stdin=subprocess.PIPE)
    for x in fr: p.stdin.write(x.tobytes())
    p.stdin.close(); p.wait(); print(n,w,h,len(fr),(OUT/n).stat().st_size//1024,'KB')
g3=lambda m:cv2.cvtColor((np.clip(m,0,1)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)
bounce=lambda f:f+f[-2:0:-1]   # there and back, so a short shot loops
def video(p,a,b):
    c=cv2.VideoCapture(str(p)); r=[]
    for i in range(b):
        ok,f=c.read()
        if not ok: break
        if i>=a: r.append(f)
    return r
def biggest(m,k):
    b=cv2.morphologyEx((m>.8).astype(np.uint8),cv2.MORPH_OPEN,np.ones((41,41),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(b); return cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((k,k),np.uint8))
if 'robert' in want:
    f=cv2.imread(str(B/'assets/robert_portrait.webp')).astype(np.float32); m=cut(f.astype(np.uint8)); h,w=m.shape; m=np.clip((m*biggest(m,23)-.45)/.4,0,1).astype(np.float32)
    # the projector light goes October Gold; he keeps his own color
    lum=(f@np.array([.114,.587,.299],np.float32))/255; t=np.clip((lum-.16)/.62,0,1)[...,None]; ramp=np.clip(np.dstack([lum*.34+lum**3*.42,lum*.80+lum**3*.13,lum*1.05])*255,0,255); keep=cv2.GaussianBlur(m,(0,0),3)[...,None]
    k=np.clip(t*1.1,0,1)*(1-keep*.55); c=np.clip((f*np.array([.90,.97,1.04],np.float32)*(1-k)+ramp*k)*1.12,0,255)
    # the photo stops at his shoulder: carry the outline of the arm on, for the gold shape only
    E=300; M=np.zeros((h,w+E),np.float32); M[:,:w]=m; top=int(np.argmax(m[:,w-3]>.5)); sl=max(.2,(top-int(np.argmax(m[:,w-60]>.5)))/57)
    for x in range(E): M[min(h,round(top+sl*x+h*.62*(x/E)**2.6)):,w+x]=1
    M=cv2.GaussianBlur(M,(0,0),1.3); C=np.zeros((h,w+E,3),np.float32); C[:,:w]=c; W=1728; H=round(h*W/(w+E)); up=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4)
    c=up(C); c=c+(c-cv2.GaussianBlur(c,(0,0),1.6))*.45; webp('robert.webp',np.vstack([np.clip(c,0,255).astype(np.uint8),g3(up(M))]),84)
if 'hayes' in want:
    fr=video(HOME/'hero.mp4',146,172); M=np.stack([cut(f) for f in fr]); P=np.pad(M,((1,1),(0,0),(0,0)),mode='edge'); M=np.median(np.stack([P[:-2],P[1:-1],P[2:]]),0); M=[cv2.GaussianBlur(np.clip((m-.5)/.3,0,1).astype(np.float32),(0,0),1.2) for m in M]
    for w in (1600,900):
        h=w*9//16//2*2; g=lambda a:cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) if w<1600 else a; fs=bounce([np.vstack([g(f),g3(g(m))]) for f,m in zip(fr,M)]); enc(f'hayes-{w}.mp4',fs,20 if w==1600 else 22); webp(f'hayes-{w}.webp',fs[0],74)
if 'panes' in want:   # nine shots from Robert's films, three by three, in one clip
    T=[(HOME/'hero.mp4',30,60),(HOME/'hero.mp4',119,142),(HOME/'hero.mp4',368,396),(HOME/'hero.mp4',309,339),(HOME/'hero.mp4',79,104),(HOME/'hero.mp4',423,447),(HOME/'hero.mp4',502,525),(B/'public/work/clips/valentines-model-mash.mp4',4,40),(HOME/'fairview.mp4',4,40)]; L=48; cells=[]
    for p,a,b in T:
        z=.88 if a in (309,423) else 1; fr=[]   # those two have a mark in the corner: cropped out
        for f in video(p,a,b): hh,ww=f.shape[:2]; k=min(ww/16,hh/9)*z; x=int(ww-16*k) if z<1 else int((ww-16*k)/2); y=0 if z<1 else int((hh-9*k)/2); fr.append(cv2.resize(f[y:y+int(9*k),x:x+int(16*k)],(480,270),interpolation=cv2.INTER_AREA))
        lo=bounce(fr); cells.append([lo[int(i*len(lo)/L)] for i in range(L)])
    fs=[np.vstack([np.hstack([cells[r*3+c][i] for c in range(3)]) for r in range(3)]) for i in range(L)]; enc('panes.mp4',fs,23); webp('panes.webp',fs[0],74)
if 'phones' in want:   # six homepages as they look on a phone, two screens tall: scripts/gold/sites.py takes them
    a=[cv2.imread(str(MODELS/f'sites/tall/{n}.png'))[:3400,:780] for n in ('royal','towguys','kyree','paw','fx4','maple')]
    for n,w in (('phones.webp',560),('phones-small.webp',400)): webp(n,np.hstack([cv2.resize(x,(w,round(w*3400/780)),interpolation=cv2.INTER_AREA) for x in a]),72 if w>400 else 70)
if 'close' in want: l=cv2.imread(str(B/'assets/robert_background.jpg')).astype(np.float32).max(2)/255; g=np.dstack([l**1.5*.30,l**1.12*.76,l**.92]); webp('close.webp',(np.clip(cv2.resize(g,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_LANCZOS4),0,1)*255).astype(np.uint8),80)
if 'stills' in want:
    r=lambda n:cv2.imread(str(OUT/n)); s=lambda a,w,h:cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); webp('still-robert.webp',s(r('robert.webp')[:1802,:1200],800,1201),80); webp('still-hayes.webp',s(r('hayes-1600.webp')[:900],1200,675),80)
