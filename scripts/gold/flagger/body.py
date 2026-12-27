"""The man: MakeHuman's CC0 base mesh and shapes, mixed by hand. Returns numpy arrays, Z up, meters."""
import numpy as np, gzip, json
import os
D=os.environ['MPFB_DATA'].rstrip('/')+'/'
def obj():
    V=[];F=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f': F.append([int(p.split('/')[0])-1 for p in s[1:]]); G.append(g)
    return np.array(V),F,G
def target(name):
    out={}
    for l in gzip.open(D+'targets/'+name+'.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); out[int(a[0])]=[float(x) for x in a[1:4]]
    i=np.array(list(out),dtype=int); return i,np.array(list(out.values()),dtype=float).reshape(-1,3)
def person(mix):
    V,F,G=obj()
    for n,w in mix.items():
        i,d=target(n); V[i]+=d*w
    V=V*.1; V=np.stack([V[:,0],-V[:,2],V[:,1]],1); return V,F,G   # x: his left, y: back, z: up (he faces -y)
def macro(race,old,muscle,weight,height=.0):
    y=1-old; m={}
    for r,w in race.items():
        m[f'macrodetails/{r}-male-young']=w*y; m[f'macrodetails/{r}-male-old']=w*old
    mu={'averagemuscle':1-abs(muscle)}; mu['maxmuscle' if muscle>0 else 'minmuscle']=abs(muscle)
    we={'averageweight':1-abs(weight)}; we['maxweight' if weight>0 else 'minweight']=abs(weight)
    for a,wa in (('young',y),('old',old)):
        for k,wk in mu.items():
            for e,we_ in we.items():
                if wa*wk*we_>0:
                    m[f'macrodetails/universal-male-{a}-{k}-{e}']=wa*wk*we_
                    if height: m[f'macrodetails/height/male-{a}-{k}-{e}-{"max" if height>0 else "min"}height']=wa*wk*we_*abs(height)
    return m
