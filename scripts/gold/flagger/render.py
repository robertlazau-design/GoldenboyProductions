"""Step 3: python3 render.py 0 96: light, shapes and what is what -> passes/NNN.exr (12 to 20 seconds each)"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('FLAGGER_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
import bpy,time; os.chdir(WORK)
import numpy as np, rig, pose, body
from mathutils import Vector as Ve, Matrix as Ma
from mathutils.bvhtree import BVHTree
S=dict(np.load('sim.npz')); V=np.load('base.npz')['V']; NF=len(S['vest']); os.makedirs('passes',exist_ok=True)
N=pose.LOOP//2
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
_,F,G=body.obj(); GR=rig.groups(); J=lambda n: V[GR['joint-'+n]].mean(0)
wr=J('l-hand'); el=J('l-elbow'); ax=(wr-el)/np.linalg.norm(wr-el); A=np.abs(V[:,0])[:,None]*[1,0,0]+V*[0,1,1]; dh=(A-wr)@ax; hand=(dh>-.03)&(np.abs(V[:,0])>.3)
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x,y,z=V.T
lipz=1.606; line=1.624+np.clip(y+.165,0,.2)*.34
beard=sm(-.006,.006,line-z)*sm(-.046,-.058,y)*sm(1.520,1.548,z)*(1-sm(1.25,.85,np.hypot(x/.030,(z-lipz)/.0085))*(y<-.13))
ear=(np.abs(x)>.0735)&(z>1.632)&(z<1.705)&(y>-.062)&(y<-.004)
hair=sm(-.052,-.040,y-np.clip(z-1.66,0,1)*.1)*sm(1.612,1.640,z)*(~ear)*(1-hand)*(z>1.6)
fur=np.maximum(beard,hair)*(~hand); tone=np.where(hand,.34,.62)*(1-.80*fur)
bodyF=[f for f,g in zip(F,G) if g=='body' and (hand[f].all() or z[f].min()>1.46)]
def attr(me,n,a,kind='FLOAT_VECTOR'): t=me.attributes.new(n,kind,'POINT'); t.data.foreach_set('vector' if kind=='FLOAT_VECTOR' else 'value',np.asarray(a,np.float32).ravel())
IDS=('vest','jacket','trousers','skin','hat','glass','sign','pole','fur','glove')
def mat(name,rough=.9,spec=.15,tone=None):
    """grey for the light on it, plus side channels that say what it is and where on it we are"""
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    if tone is None: a=n.new('ShaderNodeAttribute'); a.attribute_name='tone'; l.new(a.outputs['Fac'],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(tone,)*3+(1,)
    a=n.new('ShaderNodeAttribute'); a.attribute_name='rest'; o=n.new('ShaderNodeOutputAOV'); o.aov_name='rest'; l.new(a.outputs['Vector'],o.inputs['Color'])
    for k in range(4):
        o=n.new('ShaderNodeOutputAOV'); o.aov_name=f'id{k}'; c=n.new('ShaderNodeCombineColor'); l.new(c.outputs[0],o.inputs['Color'])
        for j in range(3):
            q=k*3+j
            if q<len(IDS):
                if IDS[q]==name: c.inputs[j].default_value=1.
                if name=='skin' and IDS[q] in('fur','glove'): a=n.new('ShaderNodeAttribute'); a.attribute_name=IDS[q]; l.new(a.outputs['Fac'],c.inputs[j])
    return m
o={}
def add(name,P,fs,rest,m,sub=1,thick=0,tone=None):
    ob=rig.mesh(name,P,fs); attr(ob.data,'rest',rest); ob.data.materials.append(m); o[name]=ob
    if thick: q=ob.modifiers.new('t','SOLIDIFY'); q.thickness=thick; q.offset=1; q.use_rim=True
    if sub: q=ob.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return ob
fc=lambda n: [[i for i in q if i>=0] for q in np.load(f'faces-{n}.npz')['f'].tolist()]
rs=lambda n: np.load(f'rest-{n}.npy')
used=sorted({i for f in bodyF for i in f}); ix={v:i for i,v in enumerate(used)}
b=add('skin',V[used],[[ix[i] for i in f] for f in bodyF],V[used],mat('skin',.75,.25)); attr(b.data,'tone',tone[used],'FLOAT'); attr(b.data,'fur',fur[used],'FLOAT'); attr(b.data,'glove',hand[used]*1.,'FLOAT')
rj=rs('jacket'); jf=[f for f in fc('jacket') if not (rj[f][:,2].max()<1.185 and np.abs(rj[f][:,0]).max()<.262)]   # what the vest hides stays off
add('jacket',rj,jf,rs('jacket'),mat('jacket',tone=.10),1,.004); add('trousers',rs('trousers'),fc('trousers'),rs('trousers'),mat('trousers',tone=.24),1,.003); add('vest',rs('vest'),fc('vest'),rs('vest'),mat('vest',tone=.72),1,.004)
# the hard hat, in head space (rest)
C=np.array([0,-.049,1.722]); a_,b_,h_=.104,.129,.128; nt,ns=144,30; P=[];Q=[]
th=np.arange(nt)/nt*2*np.pi; X=np.sin(th); Y=-np.cos(th)
for s in np.linspace(0,1,ns):   # rim to crown
    c=np.cos(s*np.pi/2)**.62; zz=np.sin(s*np.pi/2)**.92
    px=a_*c*X; py=b_*c*Y; r=.0055*sm(.0195,.0145,np.abs(px))*sm(.02,.25,s)+.0035*(sm(.056,.052,np.abs(px))*sm(.038,.042,np.abs(px)))*sm(.05,.3,s)*sm(-.10,-.02,-np.abs(py)); P.append(np.stack([px*(1+r*4),py*(1+r*4),h_*zz+r],1))
for k,(t,dz) in enumerate(((.0,0),(.35,-.002),(.8,-.006),(1.,-.0095),(1.02,-.0125),(.6,-.009),(.0,-.006))):   # out along the brim and back under
    out=.013+.050*np.clip(np.cos(th),0,1)**1.8; P.insert(0,np.stack([(a_+out*t)*X,(b_+out*t)*Y-0*t,np.full(nt,dz)-.010*t*np.clip(np.cos(th),0,1)**2],1)) if k else None
P=np.array(P); n_=len(P); hatF=[[i*nt+j,i*nt+(j+1)%nt,(i+1)*nt+(j+1)%nt,(i+1)*nt+j] for i in range(n_-1) for j in range(nt)]; HP=P.reshape(-1,3); tilt=np.radians(5); HP=np.stack([HP[:,0],HP[:,1]*np.cos(tilt)+HP[:,2]*np.sin(tilt),-HP[:,1]*np.sin(tilt)+HP[:,2]*np.cos(tilt)],1)+C
add('hat',HP,hatF,HP,mat('hat',.35,.5,tone=.80),1)
# wraparound safety glasses, dark
gt=np.radians(np.linspace(-82,82,60)); gs=np.linspace(0,1,9); gp=[]
for s in gs:
    top=1.7125-.004*np.abs(gt/1.43)**2; bot=1.668+.010*np.exp(-(gt/.13)**2)+.012*np.abs(gt/1.43)**2.2; zz=bot+(top-bot)*s; bul=.004*np.sin(s*np.pi); gp.append(np.stack([(.0835+bul)*np.sin(gt)**1 ,-.050-(.1235+bul-.010*np.exp(-(gt/.10)**2))*np.cos(gt)**.9,zz],1))
gp=np.array(gp); ng=len(gt); add('glass',gp.reshape(-1,3),[[i*ng+j,i*ng+j+1,(i+1)*ng+j+1,(i+1)*ng+j] for i in range(8) for j in range(ng-1)],gp.reshape(-1,3),mat('glass',.08,.9,tone=.015),1,.0025)
tm=[];tf=[]
for sd in (-1,1):
    for yy,zt,zb,xx in ((-.068,1.7085,1.690,.0855),(-.030,1.704,1.694,.0905),(.005,1.700,1.692,.090)): tm+=[(sd*xx,yy,zt),(sd*xx,yy,zb)]
    k=0 if sd<0 else 6; tf+=[[k,k+1,k+3,k+2],[k+2,k+3,k+5,k+4]]
add('temple',np.array(tm),tf,np.array(tm),mat('glass',.3,.4,tone=.03),0,.003)
# the pole and the paddle
R0=.300; SZ=1.735; oct_=np.array([(np.cos(np.pi/8+k*np.pi/4),np.sin(np.pi/8+k*np.pi/4)) for k in range(8)])*R0/np.cos(np.pi/8)*.96
pv=[(0,0,0,)]; sp=np.array([(p[0],d,p[1]) for d in (-.004,.004) for p in oct_]); sg=add('sign',sp,[list(range(8)),list(range(15,7,-1))]+[[i,(i+1)%8,8+(i+1)%8,8+i][::-1] for i in range(8)],sp,mat('sign',.5,.3,tone=.8),0); sg.data.shade_flat()
nr=20; pr=[(.0155*np.cos(t),.0155*np.sin(t)*1.0,zz) for zz in np.linspace(-1.75,-.262,40) for t in np.arange(nr)/nr*2*np.pi]; add('pole',np.array(pr),[[i*nr+j,i*nr+(j+1)%nr,(i+1)*nr+(j+1)%nr,(i+1)*nr+j] for i in range(39) for j in range(nr)],np.array(pr),mat('pole',.5,.3,tone=.55),0)
# camera and light
RX,RY=950,1070; cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
DIST=5.2; HI=1.67; co.location=(-.185+35*1.67/1070,-DIST,1.285); co.rotation_euler=(np.radians(90),0,0); cam.lens=DIST*36/1000/HI*1000
def light(loc,e,size,to=(0,0,1.35)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; lo=bpy.data.objects.new('l',l); lo.location=loc; lo.rotation_euler=(Ve(to)-Ve(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(lo)
light((-2.6,-2.6,3.3),165,.55); light((2.6,.9,2.3),70,.8); light((1.2,-3.6,1.5),26,2.2)
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.10,.10,1)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(os.environ.get('SPP',28)); sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.render.film_transparent=True; sc.render.resolution_x=RX; sc.render.resolution_y=RY; sc.render.resolution_percentage=int(os.environ.get('PCT',100)); sc.view_settings.view_transform='Raw'; sc.render.use_persistent_data=True; sc.cycles.filter_width=1.3
vl=sc.view_layers[0]; vl.use_pass_normal=True; vl.use_pass_z=True
for n in ('rest','id0','id1','id2','id3'): a=vl.aovs.add(); a.name=n; a.type='COLOR'
im=sc.render.image_settings
try: im.media_type='MULTI_LAYER_IMAGE'
except Exception: pass
im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='16'; im.exr_codec='ZIP'
def at(name,k):   # the last few drawings lean into the first, so the loop closes
    a=S[name][k%N].copy(); c=9
    if NF>N and k%N>=N-c: t=(k%N-(N-c)+1)/(c+1); a=a*(1-t)+(a+(S[name][0]-S[name][min(NF-1,N)]))*t
    return a
def put(ob,P): ob.data.vertices.foreach_set('co',np.asarray(P,np.float32).ravel()); ob.data.update()
vf=fc('vest'); under=np.where((rj[:,2]<1.235)&(np.abs(rj[:,0])<.262))[0]
import scipy.sparse as sps
nv=len(rs('vest')); ij=np.array([(f[i],f[(i+1)%len(f)]) for f in vf for i in range(len(f))]); Ad=sps.coo_matrix((np.ones(len(ij)),(ij[:,0],ij[:,1])),shape=(nv,nv)).tocsr(); Ad=((Ad+Ad.T)>0).astype(np.float32); Ad=sps.diags(1/np.asarray(Ad.sum(1)).ravel())@Ad
if __name__=='__main__':
    a=[int(v) for v in sys.argv[1:]]; t0=time.time()
    for k in range(*a):
        kk=min(k,NF-1) if NF<N else k
        j=at('jacket',kk); put(o['jacket'],j); put(o['trousers'],at('trousers',kk)); v=at('vest',kk)
        vb=BVHTree.FromPolygons([tuple(p) for p in v],vf)      # tuck the jacket in under the vest...
        for i in under:
            q,n,_,d=vb.find_nearest(Ve(j[i]),.12)
            if q is not None:
                e=(Ve(j[i])-q).dot(n)
                if e>-.010: j[i]=Ve(j[i])-n*(e+.010)
        put(o['jacket'],j); bv=BVHTree.FromPolygons([tuple(p) for p in j],jf)     # ...and keep the vest off its folds
        hit=np.zeros(nv,np.float32)
        for i,p in enumerate(v):
            q,n,_,d=bv.find_nearest(Ve(p),.06)
            if q is not None:
                e=(Ve(p)-q).dot(n)
                if e<.012: v[i]=Ve(p)+n*(.012-e); hit[i]=1
        for _ in range(4): hit=np.maximum(hit,.85*(Ad@hit))
        for _ in range(5): v=v+(Ad@v-v)*(.6*np.clip(hit,0,1))[:,None]      # and smooth where it was pushed
        put(o['vest'],v)
        B=S['body'][kk%N if NF>=N else kk][used]; me=o['skin'].data; put(o['skin'],B)
        nn=np.empty(len(used)*3,np.float32); me.vertices.foreach_get('normal',nn); nn=nn.reshape(-1,3); put(o['skin'],B+nn*(hand[used]*.0035+fur[used]*.0035)[:,None])
        M=Ma(S['head'][kk%N if NF>=N else kk].tolist())@Ma(S['head0'].tolist()).inverted()
        for n in ('hat','glass','temple'): o[n].matrix_world=M
        lean=Ma.Translation((pose.POLE[0]+pose.GRIP*np.tan(np.radians(2.2)),pose.POLE[1],0))@Ma.Rotation(np.radians(-2.2),4,'Y')@Ma.Translation((0,0,SZ))@Ma.Rotation(np.radians(pose.sign(2*k)),4,'Z')
        o['sign'].matrix_world=o['pole'].matrix_world=lean
        sc.render.filepath=f'{WORK}/passes/{k:03d}.exr'; bpy.ops.render.render(write_still=True); print('frame',k,round(time.time()-t0,1),flush=True)
