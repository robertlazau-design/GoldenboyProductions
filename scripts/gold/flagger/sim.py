"""Step 2: dresses him and moves him -> sim.npz (about 17 minutes on two cores). An argument stops it early, for a look."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('FLAGGER_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
import bpy,time,bmesh; os.chdir(WORK)
import numpy as np, rig, pose, body
from mathutils import Vector as Ve
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=WORK+'/base.blend'); sc=bpy.context.scene; p=rig.Poser(bpy.data.objects['rig']); Bo=bpy.data.objects['body']
V=np.load('base.npz')['V']; _,F,G=body.obj(); T=[f for f,g in zip(F,G) if g=='helper-tights']
N0=pose.LEAD; END=N0+pose.LOOP+(12 if len(sys.argv)<2 else 0); END=int(sys.argv[1]) if len(sys.argv)>1 else END
Bo.hide_viewport=True; t=time.time()
for f in range(1,END+1,2):
    pose.pose(p,(f-N0)%pose.LOOP if f>=N0 else 0,pose.ease((f-4)/(N0-24)) if f<N0 else 1.); p.key(f)
Bo.hide_viewport=False; print('posed',round(time.time()-t),flush=True)
def shell(name,keep,grow,levels,shape=None):
    fs=[f for f in T if keep(V[f].mean(0))]; used=sorted({i for f in fs for i in f}); ix={v:i for i,v in enumerate(used)}
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(V[i]) for i in used],[],[[ix[i] for i in f] for f in fs]); bm=bmesh.new(); bm.from_mesh(me)
    big=max((lambda isl:isl)(islands(bm)),key=len); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in big],context='VERTS')
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
    if sum(f.normal.dot(f.calc_center_median()-Ve((0,0,f.calc_center_median().z))) for f in bm.faces if abs(f.calc_center_median().x)<.12)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces); bm.normal_update()
    for _ in range(3): n={v:sum((e.other_vert(v).normal for e in v.link_edges),v.normal*1.).normalized() for v in bm.verts}; [setattr(v,'normal',x) for v,x in n.items()]
    P=[(v,v.co+v.normal*grow(v.co)) for v in bm.verts]
    for v,c in P: v.co=shape(c) if shape else c
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    if levels: m=o.modifiers.new('s','SUBSURF'); m.levels=levels; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='s')
    me.shade_smooth(); return o
def islands(bm):
    left=set(bm.verts); out=[]
    while left:
        s=[left.pop()]; c=set(s)
        while s:
            for e in s.pop().link_edges:
                for w in e.verts:
                    if w in left: left.discard(w); c.add(w); s.append(w)
        out.append(c)
    return out
hem=.905
jacket=shell('jacket',lambda c:c[2]>hem and not(c[2]>1.575 and abs(c[0])<.1),lambda c:.030 if abs(c.x)<.2 else .021,2,lambda c:Ve((c.x,c.y,c.z)))
trous=shell('trousers',lambda c:c[2]<1.03 and c[2]>.10 and abs(c[0])<.3,lambda c:.022+.014*max(0,min(1,(.9-c.z)/.5)),2)
# the vest: a loose tube off his torso, its hem pulled straight down, then the neck and armholes cut clean
def inside(c):   # > 0 is cloth. In rest space
    x,y,z=c; ax=abs(x); r=.05
    u,w=1.235-z,.176-.012*pose.ease((z-1.30)/.2)-ax; h=max(0,min(1,.5+.5*(u-w)/r)); arm=w*(1-h)+u*h+r*h*(1-h)          # armholes: below 1.235, or this close to the middle, with a round corner
    k=pose.ease((y+.035)/.07); neck=(1.285+ax*3.1)*(1-k)+(1.525+ax*.40)*k-z                                          # a V at the front, a scoop at the back
    return min(arm,neck,1.572-z)
def make_vest():
    o=shell('vest',lambda c:c[2]>.955 and c[2]<1.575 and abs(c[0])<.30,lambda c:.046 if c.z<1.35 else .040,0); me=o.data; bm=bmesh.new(); bm.from_mesh(me)
    low=[e for e in bm.edges if e.is_boundary and max(v.co.z for v in e.verts)<1.02]
    for v in {v for e in low for v in e.verts}: v.co.z=.955
    for k in range(4):
        r=bmesh.ops.extrude_edge_only(bm,edges=low); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; low=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge) and all(v in vs for v in g.verts)]
        for v in vs: v.co.z-=.030; v.co.x*=1.008; v.co.y=(v.co.y)*1.01
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    m=o.modifiers.new('s','SUBSURF'); m.levels=2; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='s'); bm=bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if inside(f.calc_center_median())<0],context='FACES'); big=max(islands(bm),key=len); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in big],context='VERTS')
    for _ in range(3):   # ragged corners off
        bad=[f for f in bm.faces if sum(e.is_boundary for e in f.edges)>=2 and f.calc_center_median().z>.9]
        bmesh.ops.delete(bm,geom=bad,context='FACES')
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    edge={v for e in bm.edges if e.is_boundary for v in e.verts if v.co.z>.9}; bm.normal_update()
    for _ in range(6):   # and the edge pulled onto the curve
        for v in edge:
            c=v.co.copy(); g=inside(c); h=.002; d=Ve([(inside(c+Ve(e)*h)-inside(c-Ve(e)*h))/(2*h) for e in ((1,0,0),(0,1,0),(0,0,1))]); d-=v.normal*d.dot(v.normal)
            if d.length>.2 and abs(g)<.05: v.co=c-d*(g/d.length_squared)*.7
        for v in edge:
            nb=[e.other_vert(v).co for e in v.link_edges if e.is_boundary]
            if len(nb)==2: v.co=v.co*.6+(nb[0]+nb[1])*.2
    bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if v not in edge and v.co.z>.9],factor=.4,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.to_mesh(me); bm.free(); me.shade_smooth(); return o
vest=make_vest()
for o in (jacket,trous,vest): print(o.name,len(o.data.vertices),np.array([v.co for v in o.data.vertices]).min(0).round(2),np.array([v.co for v in o.data.vertices]).max(0).round(2)); np.save(f'rest-{o.name}.npy',np.array([v.co[:] for v in o.data.vertices])); np.savez(f'faces-{o.name}.npz',f=np.array([(list(p.vertices)+[-1])[:4] for p in o.data.polygons]))
def cloth(o,mass,air,tension,bend,dist,q,pin=None,shrink=0):
    m=o.modifiers.new('c','CLOTH'); s=m.settings; s.quality=q; s.mass=mass; s.air_damping=air; s.tension_stiffness=s.compression_stiffness=tension; s.shear_stiffness=tension*.5; s.bending_stiffness=bend; s.tension_damping=s.compression_damping=s.shear_damping=8; s.bending_damping=.8; s.shrink_min=shrink
    c=m.collision_settings; c.use_collision=True; c.distance_min=dist; c.collision_quality=3; c.friction=12; c.use_self_collision=False
    if pin is not None:
        g=o.vertex_groups.new(name='pin'); [g.add([i],float(w),'REPLACE') for i,w in enumerate(pin) if w>0]; s.vertex_group_mass='pin'; s.pin_stiffness=.6
        # pinned parts follow the body
    m.point_cache.frame_start=1; m.point_cache.frame_end=END; return m
# pins: the cuffs and the waistband ride along with him (skinned from the nearest base vertex), the rest is loose
base=V[15328:18002]
from scipy.spatial import cKDTree
near=lambda P: cKDTree(base).query(P)[1]+15328
def dress(o,pin,**k):
    P=np.load(f'rest-{o.name}.npy'); rig.skin(o,bpy.data.objects['rig'],near(P)); cloth(o,pin=pin(P),**k)
wristL=V[rig.groups()['joint-l-hand']].mean(0); elbow=V[rig.groups()['joint-l-elbow']].mean(0); ax=(wristL-elbow)/np.linalg.norm(wristL-elbow)
def cuff(P): d=((np.abs(P[:,0])[:,None]*[1,0,0]+P*[0,1,1])-wristL)@ax; return np.where((d>-.035)&(np.abs(P[:,0])>.3),1.,0.)
dress(jacket,cuff,mass=.35,air=1.5,tension=18,bend=.12,dist=.005,q=7,shrink=-.06)
dress(trous,lambda P:np.where(P[:,2]>.985,1.,0.),mass=.4,air=1.5,tension=20,bend=.25,dist=.005,q=6,shrink=-.05)
dress(vest,lambda P:np.zeros(len(P)),mass=.22,air=1.5,tension=16,bend=.7,dist=.024,q=7)
c=Bo.modifiers.new('hit','COLLISION'); Bo.collision.thickness_outer=.004; Bo.collision.cloth_friction=20
# only his skin collides, not the helper points
sc.frame_start=1; sc.frame_end=END
t=time.time(); keep={k:[] for k in ('body','jacket','trousers','vest')}; H=[]
P_=p.b
for f in range(1,END+1):
    sc.frame_set(f); dg=bpy.context.evaluated_depsgraph_get()
    if f>=N0 and (f-N0)%2==0 or f==END:
        for k in keep:
            e=bpy.data.objects[k].evaluated_get(dg); m=e.to_mesh(); a=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',a); keep[k].append(a.reshape(-1,3)); e.to_mesh_clear()
        H.append(np.array(P_['head'].matrix)); 
    if f%20==0: print(f,round(time.time()-t),flush=True)
np.savez('sim.npz',head=np.array(H),head0=np.array(bpy.data.objects['rig'].data.bones['head'].matrix_local),**{k:np.array(v) for k,v in keep.items()}); print('done',time.time()-t,len(H))
