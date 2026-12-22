"""Prints every poster on the homepage wall (public/home/wall/).

    pip install pillow numpy opencv-python
    python3 scripts/posters/build.py            # everything
    python3 scripts/posters/build.py strain     # one poster (or one genre: drama, western, ...)

To add a poster: put the picture (and a matte, if someone is cut out) in src/,
write a p_<name>() in press.py, add it to WALL below with a new seed, then add
the job to `wall` in src/data.ts. Real films and real facts only."""
import sys,cv2,numpy as np
import press as P, pasteup as U, genres as G, sites as S
OUT=P.HERE.parent.parent/'public/home/wall'; OUT.mkdir(parents=True,exist_ok=True)
# name: (seed for creases and tears, print width in pixels)
WALL=dict(golden=(11,1000),strain=(18,820),jerry=(25,820),hayes=(32,820),emopi=(39,820),val=(46,820),hive=(53,820),dis=(60,820),door=(67,820),portland=(98,820),
          matman=(105,820),refined=(112,820),towguys=(119,820),fx4=(126,820),paw=(133,820),kyree=(140,820),maple=(147,820),cause=(161,820))
Q=dict(golden=70,val=62,door=66,drama=68,western=72,refined=60,towguys=60,kyree=62,matman=70,cause=62)   # fine halftone weighs more, so it is packed harder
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
# The fence, repainted for each film's page, plus the green for the other inner pages. Those pages have
# more words on the boards, so less bare wood shows through and cream text stays readable.
PAINT=dict(green='#1c4a30',hayes='#6d2015',strain='#1c2488',val='#8c144f',dis='#7c0913',hive='#6a3324',emopi='#0c326e',refined='#1b1a22',matman='#0a4672')
def extras():
    save('boards',U.boards(),(1440,),q=72); save('paint',U.paint(),(1100,),q=50)
    for n,c in PAINT.items(): save('boards-'+n,U.boards(col=tuple(int(c[i:i+2],16)*1.0 for i in (5,3,1)),chips=(.755,.5)),(1440,),q=66)
    # torn edges for photos: masks the page stretches over any picture
    for n,(w,h) in enumerate(((900,600),(900,600),(600,900))):
        y,x=np.mgrid[0:h,0:w].astype(np.float32); e=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y)); t=U.nz(h,w,70,70,40+n*7,5); t2=U.nz(h,w,9,9,41+n*7,3); m=np.clip((e-(3+(t**3)*26+t2*4))*.9,0,1)
        cv2.imwrite(str(OUT/f'torn-{n+1}.webp'),np.dstack([np.zeros((h,w,3),np.uint8),(m*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,60])
    # Robert, as a big black and white print
    a=cv2.cvtColor(cv2.imread(str(P.HERE.parent.parent/'assets/robert_portrait.webp')),cv2.COLOR_BGR2GRAY); a=cv2.resize(cv2.createCLAHE(1.6,(6,6)).apply(a),(1200,1800),interpolation=cv2.INTER_CUBIC); a=np.dstack([a]*3).astype(np.float32)*1.06+np.random.default_rng(3).normal(0,5,(1800,1200,1))
    cv2.imwrite(str(P.TMP/'robert.png'),np.clip(a,0,255).astype(np.uint8)); save('print-robert',U.paste('robert',45,w=820),(912,480),q=72)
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
