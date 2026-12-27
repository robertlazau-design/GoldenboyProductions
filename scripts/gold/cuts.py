"""The opening shot of every inner page (src/cut.tsx), and the shape in it that turns gold.

    pip install numpy opencv-python onnxruntime
    python3 scripts/gold/cuts.py <folder with the two cutout models> [name ...]

For each name it writes to public/cuts/:
    <name>.webp         the first frame, 1600 or 1280 wide (this is what loads first)
    <name>-shape.webp   its cutout
    <name>.mp4          for shots that move: picture on top, cutout underneath
Models: see build.py. Real footage and photos only; SHOTS says where each one is from."""
import sys, subprocess, cv2, numpy as np
from pathlib import Path
B = Path(__file__).resolve().parents[2]; OUT = B / 'public/cuts'; OUT.mkdir(exist_ok=True); H = B / 'public/home'
MODELS = Path(sys.argv[1]); N = {}

# name: (file, first frame, one past the last, the frame it starts on, which model, crop x y w h or None)
SHOTS = {
    'matman-trucking': (H / 'hero.mp4', 477, 496, 480, 'human', None),
    'strain': (H / 'hero.mp4', 119, 142, 129, 'any', None),
    'valentines-model-mash': (B / 'public/work/clips/valentines-model-mash.mp4', 32, 74, 60, 'any', (0, 30, 960, 540)),
    'disaster-preparedness': (H / 'fairview.mp4', 15, 33, 15, 'bar', None),
    'emopi': (H / 'hero.mp4', 368, 396, 392, 'human', None),
    'hayes-hustle': (H / 'hero.mp4', 30, 62, 50, 'any', (380, 180, 1200, 675)),
    'video': (H / 'films.mp4', 1, 26, 8, 'human', None),
    'nonprofit': (H / 'hayes.mp4', 1, 40, 1, 'human', None),
    'trades': (H / 'hero.mp4', 176, 201, 195, 'human', None),
}

def net(f, which):
    import onnxruntime as ort
    s = N.get(which) or N.setdefault(which, ort.InferenceSession(str(MODELS / {'human': 'u2net_human_seg.onnx', 'any': 'isnet-general-use.onnx'}[which])))
    n = 320 if which == 'human' else 1024
    x = cv2.cvtColor(cv2.resize(f, (n, n), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32)
    x = (x / max(x.max(), 1e-6) - np.array([.485, .456, .406], np.float32)) / np.array([.229, .224, .225], np.float32) if which == 'human' else x / 255 - .5
    o = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]; o = (o - o.min()) / (o.max() - o.min() + 1e-6)
    return cv2.resize(o, (f.shape[1], f.shape[0]), interpolation=cv2.INTER_CUBIC).clip(0, 1)

def read(p, a, b):
    c = cv2.VideoCapture(str(p)); r = []
    for i in range(b):
        ok, f = c.read()
        if not ok: break
        if i >= a: r.append(f)
    return r

def tidy(m, least):   # drop crumbs, fill pinholes, one soft edge
    b = (m > .5).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(b); b = np.isin(l, [i for i in range(1, n) if st[i, 4] > least]).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(1 - b); b[np.isin(l, [i for i in range(1, n) if st[i, 4] < least * 1.5])] = 1
    return cv2.GaussianBlur(cv2.GaussianBlur(b.astype(np.float32), (0, 0), 2.2).clip(.3, .7) * 2.5 - .75, (0, 0), .8)

# The exit bar isn't a person: its outline, drawn once and followed through the shot.
BAR = np.array([(185, 262), (200, 257), (1078, 247), (1084, 190), (1110, 92), (1150, 40), (1280, 24), (1280, 62), (1236, 150), (1224, 330), (1240, 500), (1266, 622), (1280, 648), (1280, 666), (1140, 641), (1096, 520), (1080, 433), (200, 364), (187, 350)], np.float32)
def bar(fs):
    out = []; g0 = cv2.cvtColor(fs[0], cv2.COLOR_BGR2GRAY); W = np.eye(2, 3, dtype=np.float32)
    for f in fs:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); _, W = cv2.findTransformECC(g0, g, W, cv2.MOTION_AFFINE, (3, 60, 1e-5)); p = cv2.transform(BAR[None], W)[0]
        m = np.zeros(g.shape, np.uint8); cv2.fillPoly(m, [np.round(p * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); out.append(cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.2))
    return out

def webp(n, im, q): cv2.imwrite(str(OUT / n), im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(' ', n, im.shape[1], im.shape[0], (OUT / n).stat().st_size // 1024, 'KB')
g3 = lambda m: cv2.cvtColor((np.clip(m, 0, 1) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
def shape(n, m): webp(n + '-shape.webp', g3(cv2.resize(m, (960, round(960 * m.shape[0] / m.shape[1])), interpolation=cv2.INTER_AREA)), 70)

def film(name):
    p, a, b, key, which, crop = SHOTS[name]; fs = read(p, a, b); key -= a
    if crop: x, y, w, h = crop; fs = [f[y:y + h, x:x + w] for f in fs]
    if which == 'bar': ms = bar(fs)
    else:
        raw = np.stack([net(f, which) for f in fs]).astype(np.float32)
        pad = np.pad(raw, ((1, 1), (0, 0), (0, 0)), mode='edge'); raw = np.median(np.stack([pad[:-2], pad[1:-1], pad[2:]]), 0); ms = [tidy(m, m.size * .0012) for m in raw]
    W = 1280; HH = W * fs[0].shape[0] // fs[0].shape[1] // 2 * 2; up = lambda a: cv2.resize(a, (W, HH), interpolation=cv2.INTER_AREA if a.shape[1] > W else cv2.INTER_CUBIC)
    st = [np.vstack([up(f), g3(up(m))]) for f, m in zip(fs, ms)]; loop = st + st[-2:0:-1]; loop = loop[key:] + loop[:key]   # there and back, starting on the best shape
    webp(name + '.webp', fs[key] if fs[key].shape[1] >= 1280 else up(fs[key]), 76); shape(name, ms[key])
    q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{HH * 2}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-x264-params', 'aq-mode=3:deblock=-1,-1', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an', str(OUT / f'{name}.mp4')], stdin=subprocess.PIPE)
    for f in loop: q.stdin.write(f.tobytes())
    q.stdin.close(); q.wait(); print(' ', name + '.mp4', len(loop), 'frames', (OUT / f'{name}.mp4').stat().st_size // 1024, 'KB')

def still(name, file, hull=False):
    f = cv2.imread(str(B / file)); webp(name + '.webp', f, 80); m = tidy(net(f, 'human'), f.shape[0] * f.shape[1] * .01)
    if hull: c, _ = cv2.findContours((m > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = cv2.GaussianBlur(cv2.fillConvexPoly(np.zeros(m.shape, np.uint8), cv2.convexHull(max(c, key=cv2.contourArea)), 1).astype(np.float32), (0, 0), 1.5)
    shape(name, m)

def about():   # his portrait, set to the right of a wide frame; made by build.py first
    r = cv2.imread(str(H / 'gold/robert.webp')).astype(np.float32); h = r.shape[0] // 2; c, m = r[:h, :1200], r[h:, :, 0] / 255
    W, HH = 1600, 1000; s = HH * 1.42 / h; c, m = cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); x0, y0 = 730, -int(HH * .10)
    im = np.full((HH, W, 3), (10, 11, 11), np.float32); sh = np.zeros((HH, W), np.float32); w = min(W - x0, c.shape[1]); part = c[-y0:-y0 + HH, :w]
    u = np.arange(w) / c.shape[1]; v = np.arange(part.shape[0]) / HH; e = np.clip(u / .26, 0, 1) * np.clip((.99 - u) / .16, 0, 1); e = (e * e * (3 - 2 * e))[None, :, None] * np.clip((1.02 - v) / .18, 0, 1)[:, None, None]
    im[:part.shape[0], x0:x0 + w] = part * e + im[:part.shape[0], x0:x0 + w] * (1 - e); w2 = min(W - x0, m.shape[1]); sh[:, x0:x0 + w2] = m[-y0:-y0 + HH, :w2]
    webp('about.webp', im.astype(np.uint8), 82); shape('about', sh)

def web():   # four client sites on phones, leaning away from you. Screenshots: see build.py
    S = 2; W, HH = 1600 * S, 900 * S; im = np.full((HH, W, 3), (10, 11, 11), np.float32); yy, xx = np.mgrid[0:HH, 0:W].astype(np.float32); g = np.exp(-(((xx - W * .72) / (W * .34)) ** 2 + ((yy - HH * .45) / (HH * .6)) ** 2)); im += g[..., None] * np.array([12, 20, 24], np.float32); sh = np.zeros((HH, W), np.float32)
    for i, n in reversed(list(enumerate(('royal', 'towguys', 'kyree', 'paw')))):
        t = cv2.resize(cv2.imread(str(MODELS / f'sites/{n}.jpg'))[:, :689], (660, 1428), interpolation=cv2.INTER_AREA); b = 22; ph = np.full((1428 + 2 * b, 660 + 2 * b, 3), 26, np.uint8); ph[b:-b, b:-b] = t; h, w = ph.shape[:2]
        rr = lambda r, d: cv2.GaussianBlur(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.concatenate([cv2.ellipse2Poly((cx, cy), (r, r), 0, a, a + 90, 3) for cx, cy, a in ((w - 1 - d - r, h - 1 - d - r, 0), (d + r, h - 1 - d - r, 90), (d + r, d + r, 180), (w - 1 - d - r, d + r, 270))])], 255).astype(np.float32) / 255, (0, 0), .8)
        a, scr = rr(104, 0), rr(84, b); col = np.full((h, w, 3), (52, 74, 88), np.float32); inner = rr(101, 4)[..., None]; col = col * (1 - inner) + 20 * inner; col = col * (1 - scr[..., None]) + ph * scr[..., None]
        k = 1.06 - i * .07; x = W * (.53 + i * .166); y = HH * (.12 + (.07 if i % 2 else -.03) + i * .02); pw, phh = 545 * k * S / 2, 1290 * k * S / 2; sk = .055 * phh
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32([[x, y - sk], [x + pw, y + sk * .4], [x + pw, y + phh - sk * .4], [x, y + phh + sk]]))
        A = cv2.warpPerspective(a, M, (W, HH), flags=cv2.INTER_AREA); C = cv2.warpPerspective(col, M, (W, HH), flags=cv2.INTER_AREA) * (1 - .10 * i); im = im * (1 - A[..., None]) + C * A[..., None]; sh = np.maximum(sh, A)
    im, sh = cv2.resize(im, (1600, 900), interpolation=cv2.INTER_AREA), cv2.resize(sh, (1600, 900), interpolation=cv2.INTER_AREA); webp('web-design.webp', im.clip(0, 255).astype(np.uint8), 84); shape('web-design', sh)

def contact():   # the same portrait, close, on the left: the contact form sits on the right
    r = cv2.imread(str(H / 'gold/robert.webp')).astype(np.float32); h = r.shape[0] // 2; c, m = r[:h, :1200], r[h:, :, 0] / 255
    W, HH = 1600, 1000; s = HH * 1.62 / h; c, m = cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); x0, y0 = -40, int(HH * .17)
    im = np.full((HH, W, 3), (10, 11, 11), np.float32); sh = np.zeros((HH, W), np.float32); part = c[y0:y0 + HH, -x0:]; w = part.shape[1]
    u = np.arange(w) / w; v = np.arange(HH) / HH; e = np.clip((1 - u) / .30, 0, 1); e = (e * e * (3 - 2 * e))[None, :, None] * np.clip((1.02 - v) / .18, 0, 1)[:, None, None]
    im[:, :w] = part * e + im[:, :w] * (1 - e); ms = m[y0:y0 + HH, -x0:]; sh[:, :ms.shape[1]] = ms
    webp('contact.webp', im.clip(0, 255).astype(np.uint8), 82); shape('contact', sh)

# The small picture beside each job's name (homepage and the full list on Work): the
# opening shot, or the top of the client's homepage. Name: where to look, 0 to 1.
THUMBS = {'strain': .5, 'hayes-hustle': .42, 'disaster-preparedness': .5, 'emopi': .5, 'valentines-model-mash': .5, 'refined-kollective': .55, 'matman-trucking': .55, 'hive-recovery': .56}
def thumbs():
    def put(n, f, x=.5, y=.5):
        h, w = f.shape[:2]; cw, ch = (round(h * 1.5), h) if w / h > 1.5 else (w, round(w / 1.5)); x0, y0 = round((w - cw) * x), round((h - ch) * y)
        webp(f't-{n}.webp', cv2.resize(f[y0:y0 + ch, x0:x0 + cw], (420, 280), interpolation=cv2.INTER_AREA), 72)
    for n, x in THUMBS.items(): put(n, cv2.imread(str(OUT / f'{n}.webp')), x)
    put('jerry', cv2.imread(str(H / 'wall/film-jerry.webp')), y=.52); put('door', cv2.imread(str(H / 'gold/photos/royal-25.webp')), .35)
    for n, y in dict(kyree=.13, paw=0, towguys=.42, maple=.12, fx4=0).items(): put(n, cv2.imread(str(OUT / f'site-{n}.webp')), y=y)

# The film on the homepage reel (src/spool.tsx): one 800 x 500 frame per job. Films come
# from their opening shot, websites from a 1440 x 900 screenshot of the live homepage
# (<models folder>/sites/wide-<name>). Then the one clip that isn't a page opening.
def reel():
    def put(n, f, box=None):
        if box: x, y, w, h = box; f = f[y:y + h, x:x + w]
        h, w = f.shape[:2]; cw, ch = (round(h * 1.6), h) if w / h > 1.6 else (w, round(w / 1.6)); x0, y0 = (w - cw) // 2, (h - ch) // 2
        webp(f'r-{n}.webp', cv2.resize(f[y0:y0 + ch, x0:x0 + cw], (800, 500), interpolation=cv2.INTER_AREA if cw > 800 else cv2.INTER_CUBIC), 74)
    for n in THUMBS: put(n, cv2.imread(str(OUT / f'{n}.webp')))
    put('door', cv2.imread(str(H / 'gold/photos/royal-25.webp')))
    for n, box in {'kyree': (70, 80, 1310, 819), 'towguys': (0, 0, 1372, 857), 'paw': (0, 0, 1372, 857), 'fx4': (0, 0, 1372, 857), 'maple': (40, 20, 760, 475)}.items():
        put(n, cv2.imread(str(next((MODELS / 'sites').glob(f'wide-{n}.*')))), box)
    c = cv2.VideoCapture(str(H / 'armadas.mp4')); fs = [c.read()[1] for _ in range(198)]; put('jerry', fs[88])
    q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1280x720', '-r', '24', '-i', '-', '-vf', 'scale=960:540', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', str(OUT / 'jerry.mp4')], stdin=subprocess.PIPE)
    for f in fs[88:122] + fs[64:88]: q.stdin.write(f.tobytes())
    q.stdin.close(); q.wait(); print('  jerry.mp4', (OUT / 'jerry.mp4').stat().st_size // 1024, 'KB')

EXTRA = {'hive-recovery': lambda: still('hive-recovery', 'public/projects/hive-recovery.webp'), 'refined-kollective': lambda: still('refined-kollective', 'public/projects/refined-kollective.webp', True), 'about': about, 'contact': contact, 'thumbs': thumbs, 'reel': reel, 'web-design': web}
if __name__ == '__main__':
    for n in sys.argv[2:] or [*SHOTS, *EXTRA]:
        print(n); EXTRA[n]() if n in EXTRA else film(n)
