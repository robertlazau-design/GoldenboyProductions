import bpy, json, numpy as np, mathutils as mu
from mathutils import Vector as Ve, Matrix as Ma
import body
D=body.D
def mesh(name,V,F,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]); me.update()
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def groups():
    g=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json')); return {k:np.concatenate([np.arange(a,b+1) for a,b in v]) for k,v in g.items()}
def armature(V):
    R=json.load(open(D+'rigs/standard/rig.default.json')); R=R.get('bones',R); GR=groups()
    def at(s):
        if s['strategy']=='CUBE': return V[GR[s['cube_name']]].mean(0)
        if s['strategy']=='VERTEX': return V[s['vertex_index']]
        if s['strategy']=='MEAN': return V[s['vertex_indices']].mean(0)
        raise ValueError(s)
    a=bpy.data.armatures.new('rig'); o=bpy.data.objects.new('rig',a); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT')
    for n,b in R.items():
        e=a.edit_bones.new(n); e.head=at(b['head']); e.tail=at(b['tail']); e.roll=b['roll']
    for n,b in R.items():
        if b['parent']: a.edit_bones[n].parent=a.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def skin(o,rig,index):
    """index: for each vertex of o, the base-mesh vertex it follows"""
    W=json.load(open(D+'rigs/standard/weights.default.json'))['weights']; back={}
    for i,s in enumerate(index): back.setdefault(int(s),[]).append(i)
    for b,ws in W.items():
        g=o.vertex_groups.new(name=b)
        for v,w in ws:
            for i in back.get(v,()): g.add([i],w,'REPLACE')
    m=o.modifiers.new('rig','ARMATURE'); m.object=rig; o.parent=rig
class Poser:
    def __init__(s,rig): s.r=rig; s.b=rig.pose.bones; [setattr(p,'rotation_mode','QUATERNION') for p in s.b]
    def reset(s):
        for p in s.b: p.matrix_basis=Ma()
        s.up()
    def up(s): bpy.context.view_layer.update()
    def turn(s,name,axis,deg):
        """turn a bone (and what hangs from it) about a world axis through its head"""
        p=s.b[name]; m=p.matrix.copy(); h=m.translation.copy(); R=Ma.Rotation(np.radians(deg),4,Ve(axis)); p.matrix=Ma.Translation(h)@R@Ma.Translation(-h)@m; s.up()
    def aim(s,name,d,end=None):
        """point a bone (from its head to the head of `end`, or its own tail) along d"""
        p=s.b[name]; now=((s.b[end].head if end else p.tail)-p.head).normalized(); q=now.rotation_difference(Ve(d).normalized()); m=p.matrix.copy(); h=m.translation.copy()
        p.matrix=Ma.Translation(h)@q.to_matrix().to_4x4()@Ma.Translation(-h)@m; s.up()
    def reach(s,side,target,elbow):
        """two-bone arm: wrist to target, elbow pulled toward `elbow`"""
        a,b,w=('upperarm01.'+side,'lowerarm01.'+side,'wrist.'+side); S,E,H=(s.b[n].head.copy() for n in (a,b,w)); l1,l2=(E-S).length,(H-E).length; T=Ve(target); d=T-S; L=min(d.length,(l1+l2)*.999); d.normalize()
        c=(l1*l1+L*L-l2*l2)/(2*l1*L); side_=Ve(elbow)-S; side_=(side_-d*side_.dot(d)).normalized(); E2=S+d*(l1*c)+side_*(l1*max(0,1-c*c)**.5)
        s.aim(a,E2-S,b); s.aim(b,S+d*L-s.b[b].head,w)
    def key(s,f):
        for p in s.b: p.keyframe_insert('rotation_quaternion',frame=f); p.keyframe_insert('location',frame=f)
