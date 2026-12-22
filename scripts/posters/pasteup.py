"""Makes a flat print look pasted on a fence: creases, torn edges, a shadow.
Also the painted fence itself, the crease layer that goes over live type, and
the chipped paint used for painted headings."""
import cv2,numpy as np
from press import TMP
def nz(h,w,sx,sy,seed,o=4):
    r=np.random.default_rng(seed); a=np.zeros((h,w),np.float32); amp=1
    for k in range(o): n=r.random((max(2,int(h/sy)+2),max(2,int(w/sx)+2))).astype(np.float32); a+=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)*amp; amp*=.5; sx=max(2,sx/2); sy=max(2,sy/2)
    a-=a.min(); return a/a.max()
def paste(n,seed,w=820,pad=46,tear=1.0):
    """wrinkle, tear and shadow one printed sheet (.build/<n>.png); returns BGRA"""
    im=cv2.imread(str(TMP/f'{n}.png')).astype(np.float32); h=int(w*1.5); im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
    # wrinkles: ridges that run mostly down the sheet, plus a few air bubbles
    a=nz(h,w,150,420,seed,5); rid=1-np.abs(a*2-1); rid=np.clip((rid-.86)*7,0,1)**1.4; b=nz(h,w,60,190,seed+5,4); r2=np.clip((1-np.abs(b*2-1)-.93)*13,0,1)*.45; hgt=cv2.GaussianBlur(rid+r2,(0,0),1.7)*8+nz(h,w,300,300,seed+9,3)*14
    gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)/8; sh=np.clip(-gx*.75-gy*.55,-1.2,1.2); mx,my=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); im=cv2.remap(im,mx+gx*3.2,my+gy*3.2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    im=im*(1+np.where(sh>0,sh*.34,sh*.42))[...,None]+np.clip(sh,0,1)[...,None]*16
    # torn edge
    H2,W2=h+2*pad,w+2*pad; yy,xx=np.mgrid[0:H2,0:W2].astype(np.float32); d=np.minimum(np.minimum(xx-pad,pad+w-xx),np.minimum(yy-pad,pad+h-yy)); e=nz(H2,W2,90,90,seed+2,5)*20*tear-4; e2=nz(H2,W2,34,34,seed+3,4)*9*tear
    R=np.random.default_rng(seed+4); 
    for k in range(3 if tear>.5 else 1):   # missing corners and bites
        cx,cy=[(pad,pad),(pad+w,pad),(pad,pad+h),(pad+w,pad+h)][R.integers(4)] if k<2 else (pad+(w if R.random()>.5 else 0),pad+R.uniform(.2,.8)*h); rad=R.uniform(40,120)*tear; e=np.maximum(e,(rad-np.hypot((xx-cx)*R.uniform(.8,1.4),(yy-cy)))*1.0+nz(H2,W2,30,30,seed+20+k,4)*26-10)
    A=np.clip(d-e+.5,0,1); inner=np.clip((d-e-e2-1.5)*.7,0,1); full=np.zeros((H2,W2,3),np.float32); full[pad:pad+h,pad:pad+w]=im; core=np.array([222,232,238],np.float32)*(.93+.1*nz(H2,W2,8,8,seed+8,2)[...,None]); rgb=full*inner[...,None]+core*(1-inner[...,None])
    # shadow under it
    S=cv2.GaussianBlur(np.roll(np.roll(A,9,0),5,1),(0,0),8)*.42+cv2.GaussianBlur(A,(0,0),2.4)*.25; al=A+(1-A)*np.clip(S,0,1); out=np.dstack([rgb*A[...,None]/np.maximum(al,1e-3)[...,None],al*255])
    return np.clip(out,0,255).astype(np.uint8)
def boards(w=1440,h=1440,col=(48,74,28),seed=4,chips=(.70,.8)):
    """painted plywood hoarding, tiles in both directions. col is BGR; chips is how much bare wood shows (cut-off, strength)"""
    r=np.random.default_rng(seed)
    def tn(sx,sy,s,o=4):
        a=np.zeros((h,w),np.float32); amp=1; q=np.random.default_rng(s)
        for k in range(o):
            n=q.random((max(2,round(h/sy)),max(2,round(w/sx)))).astype(np.float32); n=np.pad(n,2,mode='wrap'); ky,kx=(n.shape[0]-4),(n.shape[1]-4)
            b=cv2.resize(n,(int(w*(kx+4)/kx),int(h*(ky+4)/ky)),interpolation=cv2.INTER_CUBIC); oy,ox=int(h*2/ky),int(w*2/kx); a+=b[oy:oy+h,ox:ox+w]*amp; amp*=.55; sx=max(2,sx/2.2); sy=max(2,sy/2.2)
        a-=a.min(); return a/a.max()
    big=tn(420,420,1,4); brush=tn(5,300,2,3); grain=tn(3,120,3,2); base=np.ones((h,w,3),np.float32)*np.array(col,np.float32)
    s=base*(.80+.34*big[...,None])*(.93+.14*brush[...,None]); wood=np.array([92,128,158],np.float32)*(.7+.5*grain[...,None])
    ch=np.clip((tn(26,90,7,4)*.75+tn(300,300,8,2)*.25-chips[0])*16,0,1)[...,None]; s=s*(1-ch*chips[1])+wood*ch*chips[1]
    for x in (0,480,960):   # board joints, a shadow and a lit edge
        for d,v in ((0,.30),(1,.34),(2,.55),(3,1.22),(-1,.7)): s[:,(x+d)%w]*=v
    for y in (3,723):
        for d,v in ((0,.4),(1,.5),(2,1.18)): s[(y+d)%h]*=v
    for x in (0,480,960):
        for sx in (18,462):
            for y in range(60,h,240): cv2.circle(s,((x+sx)%w,y),5,(38,48,30),-1,cv2.LINE_AA); cv2.circle(s,((x+sx)%w-1,y-1),3,(104,124,96),-1,cv2.LINE_AA)
    s+=r.normal(0,3.2,(h,w,1)); return np.clip(s,0,255).astype(np.uint8)
def creases(w,seed):
    """the same creases paste() makes for this seed, as light and dark ink with alpha, plus the shift they cause"""
    h=int(w*1.5); a=nz(h,w,150,420,seed,5); rid=1-np.abs(a*2-1); rid=np.clip((rid-.86)*7,0,1)**1.4; b=nz(h,w,60,190,seed+5,4); r2=np.clip((1-np.abs(b*2-1)-.93)*13,0,1)*.45
    hgt=cv2.GaussianBlur(rid+r2,(0,0),1.7)*8+nz(h,w,300,300,seed+9,3)*14; gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)/8; sh=np.clip(-gx*.75-gy*.55,-1.2,1.2)
    al=np.clip(np.where(sh>0,sh*.34,-sh*.42),0,.7); o=np.zeros((h+92,w+92,4),np.float32); o[46:46+h,46:46+w]=np.dstack([np.where(sh>0,255,0).astype(np.float32)]*3+[al*255]); return o.astype(np.uint8),gx,gy
def paint(w=1400,h=700):
    """cream sign paint with chips and brush gaps"""
    c=np.clip((nz(h,w,22,70,8,4)*.8+nz(h,w,300,300,9,2)*.2-.70)*16,0,1); br=np.clip((nz(h,w,4,260,10,3)-.80)*6,0,.5); a=np.clip(1-c-br,0,1)
    n=cv2.resize(np.random.default_rng(3).random((8,300)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); col=np.array([210,236,248],np.float32)*(.93+.09*n[...,None]); return np.dstack([np.clip(col,0,255),a*255]).astype(np.uint8)
