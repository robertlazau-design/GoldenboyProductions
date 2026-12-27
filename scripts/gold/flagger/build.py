"""Step 1: his body and skeleton -> base.blend, base.npz"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('FLAGGER_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
import bpy, json
import numpy as np, body, rig
from mathutils import Vector as Ve
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
mix=body.macro({'caucasian':.45,'african':.25,'asian':.3},.45,.45,.4)
mix.update({'head/head-rectangular':.4,'head/head-age-incr':.6,'nose/nose-width2-incr':.4,'nose/nose-hump-incr':.4,'chin/chin-width-incr':.6,'chin/chin-prominent-incr':.3,'neck/neck-scale-horiz-incr':.4})
V,F,G=body.person(mix); V*=1.80/(V[:13380,2].max()-V[:13380,2].min()); V[:,2]-=V[:13380,2].min()
GR=rig.groups(); J=lambda n: V[GR['joint-'+n]].mean(0)
R=rig.armature(V)
bodyF=[f for f,g in zip(F,G) if g=='body']; tights=[f for f,g in zip(F,G) if g=='helper-tights']
B=rig.mesh('body',V,bodyF+[f for f,g in zip(F,G) if g in('helper-l-eye','helper-r-eye')]); rig.skin(B,R,np.arange(len(V)))
np.savez(WORK+'/base.npz',V=V)
T=V[15328:18002]
bpy.ops.wm.save_as_mainfile(filepath=WORK+'/base.blend')
