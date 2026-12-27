"""The photos you flick through on the homepage (the Photos scene in src/gold.tsx).

    pip install numpy opencv-python onnxruntime
    python3 scripts/gold/photos.py <folder with the two cutout models>

Needs the web-size photos (1800 x 1200) in <models folder>/photos. They come from Robert's
"Golden Boy BTS and Port" folder: matman-*.jpg from Photo/2026-11-02 Matman Trucking/Web,
royal-*.jpg (rb-*.jpg there) from Social/Golden Boy Instagram/royal-brand/web-copies.
Writes to public/home/gold/photos: <name>.webp for each photo, small.webp (all of them, tiny,
shown until the real one is in) and shapes.webp (what turns gold in each). The order here is
the order on the page: keep it the same as `goldPhotos` in src/data.ts."""
import sys, cv2, numpy as np
from pathlib import Path
import cuts                                    # the cutout models and the clean-up
B = cuts.B; SRC = cuts.MODELS / 'photos'; OUT = B / 'public/home/gold/photos'; OUT.mkdir(exist_ok=True)

# name: (how far down the 16:9 crop sits, 0 to 1; how to find the subject)
# 'human' and 'red' find it by themselves. Where they can't, it's drawn by hand (1600 x 900)
# and then pulled onto the real edges.
PHOTOS = {
    'royal-25': (.35, [[(0, 380), (60, 360), (330, 440), (440, 530), (570, 620), (620, 720), (600, 740), (500, 740), (490, 790), (440, 800), (340, 850), (280, 840), (200, 780), (160, 720), (80, 640), (0, 620)], [(630, 20), (880, 60), (1020, 170), (950, 180), (940, 290), (890, 290), (830, 250), (700, 220), (600, 130)]]),
    'matman-175': (.45, 'human'),
    'royal-04': (.5, [[(0, 0), (420, 0), (430, 100), (640, 230), (860, 350), (1030, 480), (1040, 640), (1000, 770), (880, 810), (760, 790), (680, 690), (690, 640), (600, 640), (590, 490), (480, 350), (250, 230), (110, 230), (0, 190)]]),
    'matman-146': (.55, 'human'),
    'royal-36': (.5, 'red'),
    'matman-160': (.4, 'human'),
    'royal-12': (.35, [[(700, 0), (800, 0), (800, 80), (770, 160), (740, 250), (750, 400), (760, 500), (740, 510), (700, 480), (660, 540), (620, 530), (560, 540), (490, 510), (500, 440), (560, 400), (570, 320), (650, 230), (670, 100)], [(60, 0), (170, 0), (290, 50), (300, 110), (390, 100), (370, 0), (410, 0), (450, 110), (450, 190), (490, 240), (440, 260), (420, 170), (310, 170), (270, 230), (230, 225), (150, 130), (70, 40)]]),
    'matman-153': (.2, 'human'),
    'royal-29': (.5, 'any'),
    'matman-156': (.55, [[(330, 350), (960, 290), (1600, 250), (1600, 790), (1280, 765), (880, 720), (310, 670), (285, 560)], [(450, 0), (590, 0), (585, 250), (480, 275), (300, 305), (300, 250), (430, 220)]]),
    'royal-09': (.4, [[(200, 0), (650, 0), (760, 70), (830, 180), (960, 220), (1060, 300), (1070, 400), (1040, 470), (1040, 600), (1000, 670), (970, 650), (940, 440), (860, 350), (740, 350), (690, 400), (600, 380), (380, 180)]]),
    'matman-155': (.55, [[(70, 680), (80, 560), (130, 540), (150, 410), (200, 390), (310, 380), (430, 340), (560, 300), (580, 170), (620, 130), (780, 110), (940, 120), (1000, 170), (1010, 350), (1000, 530), (1250, 560), (1290, 580), (1300, 680), (1180, 750), (860, 780), (780, 800), (680, 860), (590, 840), (540, 770), (400, 800), (110, 780)]]),
}
def frame(n):
    f = cv2.imread(str(SRC / f'{n}.jpg')); h, w = f.shape[:2]; H = w * 9 // 16; y = round((h - H) * PHOTOS[n][0]); return cv2.resize(f[y:y + H], (1600, 900), interpolation=cv2.INTER_AREA)
def red(f):
    v = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); r = (((v[..., 0] < 9) | (v[..., 0] > 168)) & (v[..., 1] > 130) & (v[..., 2] > 50)).astype(np.uint8)
    return cv2.morphologyEx(r, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)).astype(np.float32)
def drawn(f, polys):
    s = cv2.resize(f, (800, 450), interpolation=cv2.INTER_AREA); m = np.zeros((450, 800), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.array(p, np.int32) // 2], 1)
    e = np.ones((13, 13), np.uint8); q = np.where(cv2.erode(m, e, borderValue=1) > 0, cv2.GC_FGD, np.where(cv2.dilate(m, e) > 0, np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD), cv2.GC_BGD)).astype(np.uint8)
    cv2.grabCut(s, q, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    g = np.isin(q, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32); g = cv2.GaussianBlur((g + m) / 2, (0, 0), 2)   # half its answer, half the drawing: no nibbled edges
    return cv2.resize(g, (1600, 900), interpolation=cv2.INTER_CUBIC)
def matte(n, f):
    k = PHOTOS[n][1]; m = red(f) if k == 'red' else cuts.net(f, k) if isinstance(k, str) else drawn(f, k); return cuts.tidy(m, m.size * .004)
if __name__ == '__main__':
    fs = [frame(n) for n in PHOTOS]; ms = [matte(n, f) for n, f in zip(PHOTOS, fs)]
    grid = lambda a, w: np.vstack([np.hstack([cv2.resize(x, (w, w * 9 // 16), interpolation=cv2.INTER_AREA) for x in a[r * 4:r * 4 + 4]]) for r in range(3)])
    put = lambda n, im, q: (cv2.imwrite(str(OUT / n), im, [cv2.IMWRITE_WEBP_QUALITY, q]), print(n, im.shape, (OUT / n).stat().st_size // 1024, 'KB'))
    if '--look' in sys.argv: cv2.imwrite('/tmp/photos-look.jpg', grid([np.where(m[..., None] > .5, f // 3 + np.uint8([15, 120, 157]), f // 2) for f, m in zip(fs, ms)], 480)); sys.exit()
    for n, f in zip(PHOTOS, fs): put(n + '.webp', f, 78)
    put('small.webp', grid(fs, 320), 60); put('shapes.webp', (grid(ms, 640) * 255).astype(np.uint8), 60)
