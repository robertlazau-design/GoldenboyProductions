"""Portland as a black model at night (homepage, "Made right around here."). Not part of the build.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/gold/town.py -- wide
  ... -- phone        the tall picture for phones, looking east from the West Hills
  ... -- gresham      close on Gresham, for the opening of /gresham: writes public/cuts/gresham.webp
                      and its cutout, and prints nothing for data.ts
  ... -- wide draft   small and quick, to look at
  ... -- wide keep    skip the renders and only redo the pictures from the last run

Renders the dark city once, then the light of each screen by itself, so the page can switch them on
one at a time. Writes public/home/gold/town/<view>-off.webp, <view>-<job>.webp (that screen's light,
laid over the dark city with mix-blend-mode: screen) and <view>.webp (all on: no JavaScript, reduce
motion), and prints the `spots` lines for goldTown in src/data.ts.
Rivers, bridges, islands and hills are at their real places, checked against USGS map tiles on
Dec 30, 2026. The rivers are drawn a little wide and the hills and downtown tall. The blocks are
made up. A screen stands in its job's town, never at an address.
"""
import bpy,sys,math,time,json,os,tempfile,numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')); args=sys.argv[sys.argv.index('--')+1:]
PHONE='phone' in args; CLOSE='gresham' in args; DRAFT='draft' in args; NAME='gresham' if CLOSE else 'phone' if PHONE else 'wide'; VIEW='west' if PHONE else 'south'
RES,ASP=(1600,16/9) if CLOSE else (900,.82) if PHONE else (1800,1.9); RES=RES//2 if DRAFT else RES; SPP=12 if DRAFT else 24
OUT=os.path.join(ROOT,'public/home/gold/town'); TMP=os.path.join(tempfile.gettempdir(),'gb-town'); os.makedirs(OUT,exist_ok=True); os.makedirs(TMP,exist_ok=True)
t0=time.time(); rng=np.random.default_rng(503)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
P=lambda la,lo: ((lo+122.56)*77.9,(la-45.53)*111.2)   # km east, km north
def lin(h): return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in [int(h[i:i+2],16)/255 for i in (1,3,5)])+(1,)
def smooth(p,n=14):
    p=np.array(p,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        for t in np.arange(n)/n: o.append(.5*((2*q[i])+(-q[i-1]+q[i+1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t*t+(-q[i-1]+3*q[i]-3*q[i+1]+q[i+2])*t**3))
    return np.array(o+[q[-2]])
COL=smooth([P(*c)+(w,) for *c,w in [(45.66,-121.80,.9),(45.60,-122.02,.9),(45.560,-122.24,1.0),(45.552,-122.33,.95),(45.557,-122.38,1.0),(45.5605,-122.42,1.3),(45.5695,-122.47,1.9),(45.5795,-122.52,2.25),(45.589,-122.548,2.0),(45.598,-122.60,1.6),(45.608,-122.64,1.6),(45.6155,-122.676,1.65),(45.627,-122.71,1.4),(45.643,-122.745,1.05),(45.660,-122.765,.95),(45.69,-122.772,.9),(45.74,-122.765,.9),(45.82,-122.79,.9)]])
WIL=smooth([P(*c)+(w,) for *c,w in [(45.33,-122.64,.3),(45.357,-122.607,.3),(45.375,-122.60,.32),(45.395,-122.625,.32),(45.41,-122.652,.34),(45.43,-122.657,.36),(45.447,-122.655,.38),(45.464,-122.665,.42),(45.482,-122.667,.5),(45.500,-122.665,.46),(45.513,-122.670,.42),(45.523,-122.668,.42),(45.530,-122.671,.42),(45.538,-122.682,.46),(45.548,-122.70,.55),(45.563,-122.72,.6),(45.575,-122.745,.58),(45.585,-122.763,.56),(45.602,-122.785,.6),(45.625,-122.786,.6),(45.642,-122.776,.6),(45.655,-122.766,.6)]])
RIV=np.vstack([COL,WIL])
def rdist(x,y):
    d=np.full(x.shape,1e9)
    for px,py,w in RIV: d=np.minimum(d,np.hypot(x-px,y-py)-w/2)
    return d
def hill(x,y):
    z=np.zeros(x.shape)
    for la,lo,h,r in [(45.512,-122.594,.10,.75),(45.546,-122.566,.10,.55),(45.490,-122.497,.13,1.0),(45.458,-122.55,.24,1.6),(45.478,-122.44,.18,1.3),(45.468,-122.405,.2,1.5),(45.497,-122.555,.07,.6)]:
        px,py=P(la,lo); z+=h*np.exp(-((x-px)**2+(y-py)**2)/(2*r*r))
    r0,r1=np.array(P(45.628,-122.842)),np.array(P(45.465,-122.698)); d=r1-r0; L=np.hypot(*d); d=d/L   # Tualatin Mountains
    s=(x-r0[0])*d[0]+(y-r0[1])*d[1]; q=(x-r0[0])*-d[1]+(y-r0[1])*d[0]; z+=.30*np.exp(-(q**2)/(2*1.35**2))*(1/(1+np.exp((s-L)*1.4)))*(.8+.2*np.sin(s*1.3))
    return z*2.4
def mesh(n,V,F,m):
    me=bpy.data.meshes.new(n); me.vertices.add(len(V)); me.vertices.foreach_set('co',np.asarray(V,np.float32).ravel()); F=np.asarray(F,np.int32); k=F.shape[1]
    me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(len(F),dtype=np.int32)*k); me.update(calc_edges=True); me.validate(); me.materials.append(m)
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def mat(n,col,rough=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=col; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.18; return m
def glow(n,col=None,tex=None,cast=1.):   # exact color to the eye, its own strength as a light
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; l=m.node_tree.links; e=N.new('ShaderNodeEmission'); lp=N.new('ShaderNodeLightPath'); mr=N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=cast; mr.inputs['To Max'].default_value=1
    l.new(lp.outputs['Is Camera Ray'],mr.inputs['Value']); l.new(mr.outputs[0],e.inputs['Strength'])
    if tex: t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); t.extension='EXTEND'; l.new(t.outputs[0],e.inputs['Color'])
    else: e.inputs['Color'].default_value=col
    m['cast']=cast; l.new(e.outputs[0],N['Material Output'].inputs['Surface']); return m
def power(m,eye,cast):
    q=next(n for n in m.node_tree.nodes if n.type=='MAP_RANGE'); q.inputs['To Max'].default_value=eye; q.inputs['To Min'].default_value=cast
land=mat('land',(.030,.029,.026,1),.85); block=mat('block',(.085,.082,.075,1),.7); steel=mat('steel',(.05,.05,.046,1),.5); gold=glow('gold',lin('#ebb517'),cast=.55)
# ground: an architect's model, cut in steps
X0,X1,Y0,Y1=(-30,26,-20,30) if VIEW=='south' else (-26,60,-26,26); nx,ny=(620,540) if VIEW=='south' else (900,540); gx,gy=np.meshgrid(np.linspace(X0,X1,nx),np.linspace(Y0,Y1,ny)); STEP=.075
gz=hill(gx,gy); gz*=np.clip(rdist(gx,gy)/.5,0,1); gz=np.floor(gz/STEP)*STEP
i=np.arange(nx*ny).reshape(ny,nx); mesh('land',np.stack([gx,gy,gz],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),land)
def ribbon(n,p,z):
    d=np.gradient(p[:,:2],axis=0); d/=np.hypot(d[:,0],d[:,1])[:,None]; nn=np.stack([-d[:,1],d[:,0]],1); L=p[:,:2]+nn*p[:,2:]/2; R=p[:,:2]-nn*p[:,2:]/2; k=len(p); V=np.vstack([np.c_[L,np.full(k,z)],np.c_[R,np.full(k,z)]]); j=np.arange(k-1); mesh(n,V,np.stack([j,j+k,j+k+1,j+1],1),gold)
ribbon('columbia',COL,.030); ribbon('willamette',WIL,.034)
def island(la0,lo0,la1,lo1,w):
    p,q=np.array(P(la0,lo0)),np.array(P(la1,lo1)); t=np.linspace(0,1,26); c=p+(q-p)*t[:,None]; ww=w*np.sin(np.pi*np.clip(t,.01,.99))**.55; d=(q-p)/np.hypot(*(q-p)); nn=np.array([-d[1],d[0]]); V=np.vstack([np.c_[c+nn*ww[:,None]/2,np.full(26,.05)],np.c_[c-nn*ww[:,None]/2,np.full(26,.05)]]); j=np.arange(25); mesh('island',V,np.stack([j,j+26,j+27,j+1],1),land)
island(45.5855,-122.556,45.5675,-122.452,.85); island(45.6165,-122.716,45.6068,-122.650,.45); island(45.496,-122.6645,45.482,-122.6655,.17)
def boxes(n,cx,cy,sx,sy,z0,h,ang,m):
    k=len(cx); c,s=np.cos(ang),np.sin(ang); V=np.zeros((k,8,3))
    for q,(u,v) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1)]):
        dx,dy=u*sx/2,v*sy/2; X=cx+dx*c-dy*s; Y=cy+dx*s+dy*c; V[:,q]=np.stack([X,Y,z0],-1); V[:,q+4]=np.stack([X,Y,z0+h],-1)
    F=np.array([[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]); return mesh(n,V.reshape(-1,3),(F[None]+np.arange(k)[:,None,None]*8).reshape(-1,4),m)
# the street grid
C=.235; bx,by=np.meshgrid(np.arange(-17,17,C),np.arange(-13,15,C)); bx,by=bx.ravel(),by.ravel(); g=lambda la,lo,r:np.exp(-((bx-P(la,lo)[0])**2+(by-P(la,lo)[1])**2)/(2*r*r))
hz=hill(bx,by); wood=hz>.28; pdx=(np.abs(bx-P(45.589,-122.597)[0])<2.0)&(np.abs(by-P(45.589,-122.597)[1])<.75)
dens=.12+1.1*g(45.52,-122.62,5.4)+.9*g(45.503,-122.44,3.4)+.8*g(45.632,-122.655,2.4)+.6*g(45.50,-122.54,3.6); keep=(rng.random(len(bx))<np.clip((dens-.30)*1.9,0,.97))&(rdist(bx,by)>.17)&~wood&~pdx; bx,by,hz=bx[keep],by[keep],hz[keep]
H=.05+.07*rng.random(len(bx)); down=g(45.5165,-122.679,.62); H+=down*(.45+1.75*rng.random(len(bx))**1.6)+.32*g(45.530,-122.656,.45)*rng.random(len(bx))+.14*g(45.500,-122.431,.6)*rng.random(len(bx))+.18*g(45.627,-122.672,.4)*rng.random(len(bx))+.2*g(45.499,-122.671,.35)*rng.random(len(bx))
sz=C*(.70+.12*rng.random((2,len(bx)))); boxes('blocks',bx,by,sz[0],sz[1],np.floor(hz/STEP)*STEP,H,np.zeros(len(bx)),block)
# the bridges
for la,lo,over in [(45.585,-122.7635,1),(45.538,-122.6825,1),(45.5318,-122.674,1),(45.5275,-122.669,1),(45.523,-122.6675,1),(45.5179,-122.6695,1),(45.5132,-122.6708,1),(45.508,-122.669,1),(45.5012,-122.6648,1),(45.4643,-122.6655,1),(45.6175,-122.6755,0),(45.593,-122.548,0)]:
    R=WIL if over else COL; x,y=P(la,lo); k=int(np.argmin(np.hypot(R[:,0]-x,R[:,1]-y))); d=R[min(k+1,len(R)-1),:2]-R[max(k-1,0),:2]; boxes('bridge',np.array([R[k,0]]),np.array([R[k,1]]),R[k,2]+.55,.085,np.array([.09]),np.array([.045]),np.array([math.atan2(d[1],d[0])+math.pi/2]),steel)
# the jobs, each in its own town (not at an address)
JOBS=[('door',-4.6,-4.6),('kyree',-3.4,2.0),('emopi',5.8,-2.4),('hive-recovery',7.2,-6.8),('towguys',9.4,-2.3),('disaster-preparedness',8.6,2.1),('matman-trucking',13.0,-2.8),('fx4',12.2,1.9)] if VIEW=='south' else [('door',-2.8,-4.9),('kyree',-2.4,3.4),('emopi',5.6,-5.7),('towguys',6.0,-1.9),('disaster-preparedness',8.7,2.0),('matman-trucking',12.4,-6.0),('hive-recovery',12.6,-2.2),('fx4',13.4,1.8)]
if CLOSE: JOBS=[('towguys',8.1,-1.0),('matman-trucking',11.9,-1.0),('emopi',7.7,-7.0),('hive-recovery',10.7,-7.0)]
sw=3.7 if PHONE else 2.7 if CLOSE else 3.1; sh=sw/1.6; lift=.7; cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
D={'south':((2.0,-42,23.5),(2.0,-.9,0),59),'west':((-25,-1.6,26.5),(2.6,-1.3,0),50)}[VIEW]
if CLOSE: D=((5.6,-24,12.5),(6.2,-3.2,0),44)
co.location=D[0]; cam.lens=D[2]; co.rotation_euler=(Vector(D[1])-Vector(D[0])).to_track_quat('-Z','Y').to_euler(); r=sc.render; r.resolution_x=RES; r.resolution_y=int(RES/ASP); bpy.context.view_layer.update()
CAST=60
SPOT={}; QUAD={}
for n,x,y in JOBS:
    z=float(np.floor(hill(np.array([x]),np.array([y]))[0]/STEP)*STEP)+lift; yaw=math.atan2(D[0][1]-y,D[0][0]-x)+math.pi/2; tilt=math.radians(14 if VIEW=='south' else 26)
    ux=Vector((math.cos(yaw),math.sin(yaw),0)); bk=Vector((-math.sin(yaw),math.cos(yaw),0)); up=Vector((0,0,math.cos(tilt)))+bk*math.sin(tilt); o=Vector((x,y,z)); q=[o-ux*sw/2,o+ux*sw/2,o+ux*sw/2+up*sh,o-ux*sw/2+up*sh]
    s=mesh(n,[tuple(v) for v in q],[[0,1,2,3]],glow(n,tex=ROOT+'/public/cuts/r-'+n+'.webp',cast=CAST)); uv=s.data.uv_layers.new(); uv.data.foreach_set('uv',[0,0,1,0,1,1,0,1])
    for e in (-.36,.36): p=o+ux*sw*e+bk*.12; boxes('post',np.array([p.x]),np.array([p.y]),.1,.1,np.array([z-lift]),np.array([lift+.1]),np.array([yaw]),steel)
    c=[world_to_camera_view(sc,co,v) for v in q]; QUAD[n]=[(v.x,1-v.y) for v in c]; SPOT[n]=[min(v.x for v in c),1-max(v.y for v in c),max(v.x for v in c),1-min(v.y for v in c)]
def area(loc,to,size,e,col): l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
K=.3; area((-24,10,15),(-4,-1,0),9,9000*K,(1,.95,.88)); area((20,16,18),(6,-2,0),12,3000*K,(.86,.92,1)); area((-13,-7,5),(-9.2,-1.4,.6),2.5,520,(1,.86,.62))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.012,.012,.012,1)
r.engine='CYCLES'; r.film_transparent=False; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='16'; r.use_persistent_data=True
c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=4; c.sample_clamp_indirect=4
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; c.device='GPU'
lamps=[o.data for o in sc.objects if o.type=='LIGHT']; watts=[l.energy for l in lamps]; mats={n:bpy.data.objects[n].data.materials[0] for n,_,_ in JOBS}; sky=w.node_tree.nodes['Background'].inputs[1]
def shoot(name,city,on=None,box=None,every=False):
    for l,e in zip(lamps,watts): l.energy=e if city else 0
    sky.default_value=1 if city else 0; power(gold,1 if city else 0,.55 if city else 0)
    for n,m in mats.items(): power(m,*((1,CAST) if n==on or every else (.045,0) if city else (0,0)))
    r.use_border=bool(box)
    if box: r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=box[0],box[2],1-box[3],1-box[1]
    r.filepath=os.path.join(TMP,NAME+'-'+name+'.exr'); t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER %s %.1fs'%(name,time.time()-t),flush=True)
# how far each screen's light is kept: it falls toward us, so mostly below
def reach(n):
    x0,y0,x1,y1=SPOT[n]; W,H=x1-x0,y1-y0; return [max(0,x0-1.05*W),max(0,y0-.45*H),min(1,x1+1.05*W),min(1,y1+2.4*H)]
if CLOSE:   # one picture with its four screens on, and their shapes: the part that turns gold
    if 'keep' not in args: shoot('all',True,every=True)
if 'keep' not in args and not CLOSE:
    shoot('off',True)
    for n in SPOT: shoot(n,False,n,reach(n))
# ── pictures ──
def read(name):
    im=bpy.data.images.load(os.path.join(TMP,NAME+'-'+name+'.exr'),check_existing=False); W,H=im.size; p=np.empty(W*H*4,np.float32); im.pixels.foreach_get(p); bpy.data.images.remove(im); return np.maximum(p.reshape(H,W,4)[::-1,:,:3],0)
def srgb(x): x=np.clip(x,0,1); return np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055)
def write(x,name,q):
    H,W=x.shape[:2]; o=bpy.data.images.new(name,W,H,alpha=False); o.pixels.foreach_set(np.dstack([x[::-1],np.ones((H,W),np.float32)]).astype(np.float32).ravel()); o.filepath_raw=os.path.join(OUT,name+'.webp'); o.file_format='WEBP'; o.save(quality=q); bpy.data.images.remove(o); print('%-28s %4d x %4d %4d KB'%(name,W,H,os.path.getsize(os.path.join(OUT,name+'.webp'))//1024))
if CLOSE:
    OUT=os.path.join(ROOT,'public/cuts'); write(srgb(read('all')),'gresham',84); W,H=960,540; yy,xx=np.mgrid[0:H*3,0:W*3]; xx=(xx+.5)/(W*3); yy=(yy+.5)/(H*3); m=np.zeros(xx.shape,np.float32)
    for q in QUAD.values():
        k=[(q[(i+1)%4][0]-q[i][0])*(yy-q[i][1])-(q[(i+1)%4][1]-q[i][1])*(xx-q[i][0]) for i in range(4)]; m[np.all([v<=0 for v in k],0)|np.all([v>=0 for v in k],0)]=1
    m=m.reshape(H,3,W,3).mean((1,3)); write(np.repeat(m[...,None],3,2),'gresham-shape',80); sys.exit()
off=read('off'); H,W=off.shape[:2]; every=off.copy(); base=srgb(off); write(base,NAME+'-off',82); ramp=lambda n,a,b: np.minimum(np.clip(np.arange(n)/max(a,1),0,1),np.clip((n-1-np.arange(n))/max(b,1),0,1))
print('spots:')
for n in SPOT:
    b=reach(n); x0,y0,x1,y1=int(b[0]*W),int(b[1]*H),math.ceil(b[2]*W),math.ceil(b[3]*H); L=read(n); L=L if L.shape[:2]==(y1-y0,x1-x0) else L[y0:y1,x0:x1]; h,k=L.shape[:2]
    s0=SPOT[n]; fx=ramp(k,s0[0]*W-x0,x1-s0[2]*W); fy=ramp(h,s0[1]*H-y0,(y1-s0[3]*H)*.6); f=fy[:,None]*fx[None]; f=f*f*(3-2*f); L=L*f[...,None]; every[y0:y1,x0:x1]+=L
    B=base[y0:y1,x0:x1]; T=srgb(off[y0:y1,x0:x1]+L); write(np.clip(1-(1-T)/np.maximum(1-B,.02),0,1),NAME+'-'+n,93) # less, and the darkest tones turn into steps
    pc=lambda v: [round(float(q)*100,2) for q in v]; print(json.dumps({'job':n,'light':pc([x0/W,y0/H,(x1-x0)/W,(y1-y0)/H]),'screen':pc([s0[0],s0[1],s0[2]-s0[0],s0[3]-s0[1]])}))
write(srgb(every),NAME,82)
