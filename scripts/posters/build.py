"""Prints every poster on the homepage wall (public/home/wall/).

    pip install pillow numpy opencv-python
    python3 scripts/posters/build.py            # everything
    python3 scripts/posters/build.py strain     # one poster (or one genre: drama, western, ...)

To add a poster: put the picture (and a matte, if someone is cut out) in src/,
write a p_<name>() in press.py, add it to WALL below with a new seed, then add
the job to `wall` in src/data.ts. Real films and real facts only."""
import sys,cv2,numpy as np
import press as P, pasteup as U, genres as G
OUT=P.HERE.parent.parent/'public/home/wall'; OUT.mkdir(parents=True,exist_ok=True)
# name: (seed for creases and tears, print width in pixels)
WALL=dict(golden=(11,1000),strain=(18,820),jerry=(25,820),hayes=(32,820),emopi=(39,820),val=(46,820),hive=(53,820),dis=(60,820),door=(67,820),portland=(98,820))
Q=dict(golden=70,val=62,door=66,drama=68,western=72)   # fine halftone weighs more, so it is packed harder
SEED=77   # the genre posters for "Put yours up" share one seed, so one crease layer fits them all
def save(name,im,sizes,q=80):
    for w in sizes:
        o=im if w>=im.shape[1] else cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
        f=OUT/f'{name}-{w}.webp'; cv2.imwrite(str(f),o,[cv2.IMWRITE_WEBP_QUALITY,q]); print(f'{f.name:24}{f.stat().st_size//1024:5} KB',flush=True)
def poster(n):
    P.A[n](); seed,w=WALL[n]; save(n,U.paste(n,seed,w=w),(1092,640) if n=='golden' else (912,480),q=Q.get(n,76))
def blanks(names=None):
    """the genre posters without a name on them, plus a cutout of whatever stands in front of the name"""
    over,gx,gy=U.creases(820,SEED); save('creases',over,(456,),q=55); h,w=1230,820; mx,my=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    for n in (names or G.G):
        front=G.G[n](); sheet=U.paste('g-'+n,SEED,tear=.7); save('genre-'+n,sheet,(912,480),q=Q.get(n,74))
        if front is None: continue
        c=cv2.remap(cv2.resize(front.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA),mx+gx*3.2,my+gy*3.2,cv2.INTER_LINEAR); A=np.zeros(sheet.shape[:2],np.float32); A[46:46+h,46:46+w]=np.clip((c-.3)*1.8,0,1)
        f=sheet.astype(np.float32); f[...,3]*=A; f[760:]=0; save('genre-'+n+'-front',f.astype(np.uint8),(912,480),q=Q.get(n,74))   # only as far down as a name can reach
def extras():
    save('boards',U.boards(),(1440,),q=72); save('paint',U.paint(),(1100,),q=50)
    # the saw, as a big black and white print
    a=cv2.imread(P.SRC+'royal-saw.webp'); g=cv2.createCLAHE(2.2,(8,8)).apply(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)); k=max(1800/g.shape[1],1200/g.shape[0]); g=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); y,x=(g.shape[0]-1200)//2,(g.shape[1]-1800)//2; g=np.rot90(g[y:y+1200,x:x+1800])
    big=np.clip(np.dstack([g]*3).astype(np.float32)*1.04+np.random.default_rng(2).normal(0,5,(1800,1200,1)),0,255); cv2.imwrite(str(P.TMP/'saw.png'),(big*np.array([.93,.985,1.0])).astype(np.uint8)); save('print-saw',np.rot90(U.paste('saw',31,w=760,tear=.8),-1).copy(),(1232,640),q=74)
if __name__=='__main__':
    want=sys.argv[1:]
    for n in (want or WALL):
        if n in WALL: poster(n)
    g=[n for n in want if n in G.G]
    if not want or 'blanks' in want or g: blanks(g or None)
    if not want or 'extras' in want: extras()
