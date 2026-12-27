"""Six homepages as they look on a phone, two screens tall, for the last scene of the homepage.

    pip install playwright pillow && playwright install chromium
    python3 scripts/gold/sites.py <models folder> <folder with the six sites built> [name ...]

Each site is built from its own repo first (npm run build, or build.py for Maple), so the
pictures are sharp and nobody's live site is touched. <folder>/<repo>/... is where SITES looks.
Writes <models folder>/sites/tall/<name>.png; then run build.py <models folder> phones.
The bars that stick to the bottom of a phone are left out, and Tow Guys is taken a screen at
a time because its truck drives as you scroll. FONTS is a folder with the @fontsource-variable
packages (inter, fraunces, playfair-display), for when Google Fonts can't be reached."""
import asyncio, sys, threading, functools, http.server, os, io
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
OUT = Path(sys.argv[1]) / 'sites/tall'; SRC = Path(sys.argv[2]); FONTS = os.environ.get('FONTS'); TALL = 1700; OUT.mkdir(parents=True, exist_ok=True)
SITES = {'royal': 'royal-brand-woodworking-website/dist', 'towguys': 'tow-guys-/dist', 'kyree': 'kyree-films--1-/dist', 'paw': 'pasture-and-paw/dist', 'fx4': 'fx4-logistics/dist', 'maple': 'maple-classic-cheat-sheet/maple-classic-cheat-sheet/public'}
HIDE = {'royal': 'div.fixed.bottom-0{display:none!important}', 'towguys': 'aside.bar{display:none!important}', 'fx4': 'nav.mbar{display:none!important}', 'maple': 'nav.tabbar,.return-scroll,#run{display:none!important}'}
FACES = (('Inter', 'inter/files/inter-latin-wght-normal', 'normal'), ('Fraunces', 'fraunces/files/fraunces-latin-full-normal', 'normal'), ('Fraunces', 'fraunces/files/fraunces-latin-full-italic', 'italic'), ('Playfair Display', 'playfair-display/files/playfair-display-latin-wght-normal', 'normal'), ('Playfair Display', 'playfair-display/files/playfair-display-latin-wght-italic', 'italic'))
CSS = ''.join(f"@font-face{{font-family:'{n}';font-style:{st};font-weight:100 900;src:url(https://fonts.gstatic.com/{f}.woff2) format('woff2')}}" for n, f, st in FACES)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def fonts(r):
    u = r.request.url; h = {'access-control-allow-origin': '*'}
    if 'googleapis' in u: await r.fulfill(status=200, content_type='text/css', headers=h, body=CSS)
    else: await r.fulfill(status=200, content_type='font/woff2', headers=h, body=(Path(FONTS) / u.split('gstatic.com/')[1]).read_bytes())

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--ignore-gpu-blocklist'])
        for i, (n, d) in enumerate(SITES.items()):
            if sys.argv[3:] and n not in sys.argv[3:]: continue
            sv = http.server.ThreadingHTTPServer(('127.0.0.1', 4300 + i), functools.partial(Quiet, directory=str(SRC / d))); threading.Thread(target=sv.serve_forever, daemon=True).start()
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme='light'); pg = await c.new_page()
            if FONTS: await pg.route('**://fonts.googleapis.com/**', fonts); await pg.route('**://fonts.gstatic.com/**', fonts)
            await pg.goto(f'http://127.0.0.1:{4300 + i}/', wait_until='load'); await pg.wait_for_timeout(4000)
            if n in HIDE: await pg.add_style_tag(content=HIDE[n])
            if n == 'maple':   # close "What's new"
                await pg.evaluate("() => [...document.querySelectorAll('button')].filter(e => e.textContent.trim() === 'Got it').forEach(e => e.click())"); await pg.wait_for_timeout(800)
            for y in range(0, 3000, 300): await pg.evaluate(f'window.scrollTo(0,{y})'); await pg.wait_for_timeout(240)   # let everything that fades in, fade in
            await pg.evaluate('window.scrollTo(0,0)'); await pg.wait_for_timeout(1500)
            if n == 'towguys':
                o = Image.new('RGB', (780, TALL * 2)); at = 0
                for sy in (0, 1010, 1900):
                    await pg.evaluate(f'window.scrollTo(0,{sy})'); await pg.wait_for_timeout(1500)
                    if sy: await pg.add_style_tag(content='header.top{visibility:hidden!important}')
                    im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); o.paste(im, (0, at)); at += im.height
                o.save(OUT / f'{n}.png')
            else: await pg.screenshot(path=str(OUT / f'{n}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': TALL}, full_page=True)
            print(n); await c.close(); sv.shutdown()
asyncio.run(main())
