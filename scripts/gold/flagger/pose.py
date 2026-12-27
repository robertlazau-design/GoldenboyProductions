"""His moves. The loop is 96 drawings at 12 a second = 192 frames at 24."""
import numpy as np
from mathutils import Vector as Ve, Matrix as Ma
POLE=(-.50,-.36); GRIP=1.17; LOOP=192; LEAD=70
ease=lambda t: (lambda t:t*t*t*(t*(6*t-15)+10))(min(1,max(0,t)))
def ramp(f,*keys):   # keys: (frame, value)...
    for (a,x),(b,y) in zip(keys,keys[1:]):
        if f<=a: return x
        if f<=b: return x+(np.asarray(y)-x)*ease((f-a)/(b-a))
    return keys[-1][1]
def sign(f): return ramp(f%LOOP,(0,0),(62,0),(84,180),(150,180),(172,360),(LOOP,360))   # degrees the pole has turned
STOPHAND=((.31,-.44,1.35),(.42,-.02,1.0)); WAVE1=((.10,-.40,1.24),(.44,-.12,1.05)); WAVE2=((.36,-.42,1.12),(.44,.05,1.0)); REST=((.34,-.30,1.02),(.42,.05,1.0))
def left(f):
    f%=LOOP; K=[(0,STOPHAND,(0,-1,0),(0,0,1)),(54,STOPHAND,(0,-1,0),(0,0,1)),(76,WAVE1,(.35,-.35,.87),(-.80,-.50,.30)),(98,WAVE2,(.10,-.72,.68),(.80,-.55,.20)),(116,WAVE1,(.35,-.35,.87),(-.80,-.50,.30)),(138,WAVE2,(.10,-.72,.68),(.80,-.55,.20)),(164,STOPHAND,(0,-1,0),(0,0,1)),(LOOP,STOPHAND,(0,-1,0),(0,0,1))]
    g=lambda i,j=None: Ve(ramp(f,*[(k[0],np.array(k[i] if j is None else k[i][j],float)) for k in K]))
    return g(1,0),g(1,1),g(2).normalized(),g(3).normalized()      # wrist, elbow hint, palm normal, fingers
def hand(p,side,fingers,palm):
    """turn the wrist so the fingers and the palm face these ways"""
    w=p.b['wrist.'+side]; k=lambda n: p.b[n+'.'+side].head.copy(); F=(k('finger3-1')-w.head).normalized(); A=(k('finger2-1')-k('finger5-1')); N=(A.cross(F) if side=='L' else F.cross(A)).normalized()
    f=Ve(fingers).normalized(); n=Ve(palm); n=(n-f*n.dot(f)).normalized(); M=lambda a,b: Ma((a,b,a.cross(b))).transposed(); Q=(M(f,n)@M(F,(N-F*N.dot(F)).normalized()).transposed()).to_4x4(); m=w.matrix.copy(); h=w.head.copy(); w.matrix=Ma.Translation(h)@Q@Ma.Translation(-h)@m; p.up(); return f,n
def curl(p,side,palm,angles,thumb=(0,0,0),spread=0):
    for i in range(2,6):
        a=angles[i-2] if hasattr(angles[0],'__len__') else angles
        for j in range(1,4):
            b=p.b[f'finger{i}-{j}.{side}']; d=(b.tail-b.head).normalized(); p.turn(b.name,d.cross(palm).normalized(),a[j-1])
        if spread: p.turn(f'finger{i}-1.{side}',palm,spread*(3.4-i)*(1 if side=='L' else -1))
    for j in range(1,4):
        b=p.b[f'finger1-{j}.{side}']; d=(b.tail-b.head).normalized(); p.turn(b.name,d.cross(palm).normalized(),thumb[j-1])
def pose(p,f,blend=1.):
    """f: loop frame. blend: 0 is the rest pose, 1 is the full pose"""
    p.reset(); t=2*np.pi*(f%LOOP)/LOOP; B=blend; br=np.sin(3*t)
    p.b['root'].location=(0,0,0)
    p.turn('root',(0,0,1),-9*B); p.turn('root',(0,1,0),(-1.6+.5*np.sin(t))*B)
    p.turn('spine05',(0,1,0),2.2*B); p.turn('spine03',(1,0,0),(1.2+.35*br)*B); p.turn('spine02',(1,0,0),(.5*br)*B); p.turn('spine02',(0,1,0),1.4*B)
    # his head: down the road, then at you, then a nod when he lets you through
    look=ramp(f%LOOP,(0,8.),(20,8.),(36,-27.),(48,-27.),(66,10.),(LOOP,8.)); nod=ramp(f%LOOP,(0,0.),(84,0.),(92,9.),(101,0.),(109,6.),(118,0.),(LOOP,0.)); lift=ramp(f%LOOP,(0,0.),(60,0.),(74,-3.),(160,-3.),(180,0.),(LOOP,0.))
    for n,k in (('neck01',.25),('neck02',.2),('neck03',.2),('head',.35)): p.turn(n,(0,0,1),look*k*B); p.turn(n,(1,0,0),(nod+lift+3)*k*B); p.turn(n,(0,1,0),-3*k*B)
    # legs: weight on his right
    p.turn('upperleg01.L',(0,1,0),3.4*B); p.turn('upperleg01.R',(0,1,0),-2.2*B); p.turn('upperleg01.L',(1,0,0),-3*B); p.turn('lowerleg01.L',(1,0,0),5*B)
    # right arm: on the pole. The hand turns a little with it, then slips back round
    s=sign(f); part=(s%180)/180; tw=30*np.sin(np.pi*part)*(1 if part<.5 else 1); sh=p.b['shoulder01.R']
    p.turn('clavicle.R',(0,1,0),3*B)
    S=p.b['upperarm01.R'].head; tgt=Ve((POLE[0]+.028,POLE[1]+.098,GRIP)); wr=p.b['wrist.R'].head.copy(); p.reach('R',wr.lerp(tgt,B),(S.x-.30,S.y+.10,S.z-.55))
    if B>0:
        f0=Ve((np.sin(np.radians(tw))*.6-.28,-1,-.10)); pn=Ve((1,-.28,0)); w=p.b['wrist.R']; cur=p.b['finger3-1.R'].head-w.head
        fi,pa=hand(p,'R',cur.normalized().lerp(f0.normalized(),B),pn); curl(p,'R',pa,(62*B,78*B,45*B),(30*B,34*B,30*B))
    # left arm
    w,e,pa,fi=left(f); wr=p.b['wrist.L'].head.copy(); S=p.b['upperarm01.L'].head; p.reach('L',wr.lerp(w,B),e)
    if B>0: cur=(p.b['finger3-1.L'].head-p.b['wrist.L'].head).normalized(); fi,pa=hand(p,'L',cur.lerp(fi,B),pa); curl(p,'L',pa,((10*B,14*B,8*B),(8*B,12*B,8*B),(11*B,15*B,9*B),(16*B,18*B,10*B)),(6*B,8*B,6*B),spread=3*B)
