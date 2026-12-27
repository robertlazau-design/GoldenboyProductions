# The flagger

The road flagger on the People Who Run Portland block. Everything he's made of is ours or free to use:

- **Body, skeleton and skin weights:** MakeHuman's base mesh, released as CC0. Take them from the `src/mpfb/data` folder of github.com/makehumancommunity/mpfb2. Only that data is used; none of its code is copied here (its license is different).
- **Clothes, hard hat, glasses, pole and sign:** made by these scripts.
- **Lettering on the sign:** Overpass ExtraBold (SIL Open Font License), from `@fontsource/overpass`, saved as a .ttf.

## Making him again

```
pip install bpy numpy scipy opencv-python OpenEXR pillow playwright
export MPFB_DATA=<mpfb2>/src/mpfb/data OVERPASS=<overpass-800.ttf> FLAGGER_WORK=<an empty folder>
python3 build.py          # body and skeleton
python3 sim.py            # his moves, and how the clothes follow (about 17 minutes)
python3 render.py 0 96    # light and shapes (SPP and PCT are quality and size; 20 to 30 minutes)
python3 encode.py         # public/home/gold/flagger.mp4 and flagger.webp
```

- `pose.py` is how he stands and moves: 96 drawings, 12 a second.
- `paint.py` is what he looks like: the tape on the vest, the sign, how dark each thing is.
- The crayon itself is the shader in `src/flagger.tsx`. Change it there and run `encode.py` so the still matches.
- `paint.py 0 40` writes two drawings to look at, before their crayon.
