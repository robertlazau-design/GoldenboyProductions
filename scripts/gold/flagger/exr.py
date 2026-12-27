import os,OpenEXR,numpy as np
WORK=os.environ.get('FLAGGER_WORK',os.path.join(os.path.dirname(os.path.abspath(__file__)),'work'))
def load(k):
    f=OpenEXR.File(f'{WORK}/passes/{k:03d}.exr'); o={}
    for i in range(len(f.parts)):
        for n,c in f.channels(i).items():
            o[n.split('.',1)[1]]=c.pixels.astype(np.float32)
    return o
