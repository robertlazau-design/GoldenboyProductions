// The white stretch of the fence (Dec 2026). The people from three of Robert's
// films walk across it as shadows, each film's title runs the full width above
// them, and as you scroll the shadow prints itself into the real shot, one ink
// at a time. Then the wall is empty, except for Robert and "Your name".
//
// Robert liked surya-aditya.com: a name as wide as the screen, one black shadow,
// one loud color. This is that idea built out of the fence and his own footage.
//
// How it holds up:
// - All of it is plain HTML first (titles, credits, links, a still shadow each).
//   Reduce motion, no WebGL2 or no JavaScript: that's the page, stacked.
// - Otherwise the same HTML is pinned while you scroll, and one canvas draws the
//   boards, the shadow, the film and the lettering, so a letter can turn hi-vis
//   exactly where the shadow crosses it. The words stay in the page for screen
//   readers and search.
// - Each clip is the shot on top and its cutout underneath, in one file
//   (scripts/posters/shadows.py). It downloads when its turn is near.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { wallAbout, wallShadows, type WallShadow } from './data';
import { finePointer, reducedMotion, saveData } from './effects';
import { advance, type Vars } from './home';
import type { LinkTo } from './pages';

const ART = '/home/wall/';
const TILE = 1440; // the boards picture, in CSS pixels, like the rest of the fence
const JOINT = 993; // keeps the joint between two sheets of plywood just above the credits
const LAST = wallShadows.length; // Robert's turn comes after the films
const EACH = 1.2; // how far you scroll per film, in screens
const LENGTH = LAST * EACH + 0.55;

// Where a shot sits on the stage. Wide screens: it covers the stage. Tall ones:
// it's `zoom` screens wide, centered on `at`, standing on the bottom edge.
type Box = [number, number, number, number];
const place = (s: WallShadow | null, w: number, h: number): Box => {
  if (!s) {
    const tall = w / h < 0.9;
    const bh = tall ? h * 0.46 : h * 0.86;
    const bw = (bh * 982) / 930;
    return [tall ? w * 0.42 - bw * 0.42 : w * 0.02, h - bh, bw, bh];
  }
  if (w / h >= 1) {
    const bw = Math.max(w, (h * 16) / 9);
    const bh = (bw * 9) / 16;
    return [(w - bw) * s.focus, h - bh, bw, bh];
  }
  const bw = w * s.zoom;
  return [w / 2 - bw * s.at, h - (bw * 9) / 16, bw, (bw * 9) / 16];
};

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec4 uBox; uniform float uShift, uShadow, uFilm, uOut, uTitle, uRows, uDot, uTall;
uniform sampler2D tShot, tBoards, tText;
out vec4 o;
const vec3 INK = vec3(.078,.086,.09), VIS = vec3(.80,.945,.13);
// a halftone screen: how much ink a spot needs before it prints, 0 to 1
float grid(vec2 p, float ang, float c){ float s = sin(ang), k = cos(ang); p = mat2(k,-s,s,k) * p * 6.28318 / c; return .5 + .25 * (cos(p.x) + cos(p.y)); }
vec2 cell(vec2 p, float ang, float c){ float s = sin(ang), k = cos(ang); mat2 m = mat2(k,-s,s,k); return transpose(m) * ((floor(m * p / c + .5)) * c); }
float print(float ink, float t, float c){ float w = 2.4 / (c * uDpr); return smoothstep(-w, w, ink * (1. + 2.*w) - w - t * .985 - .0075) * step(.004, ink); }
vec2 uv(vec2 p){ return (p - vec2(uShift, 0.) - uBox.xy) / uBox.zw; }
float inside(vec2 u){ return step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); }
vec3 shot(vec2 u){ u = clamp(u, .002, .998); return texture(tShot, vec2(u.x, u.y * .5)).rgb; }
float shade(vec2 u){ float e = smoothstep(0., .004, u.x) * smoothstep(1., .996, u.x) * step(0., u.y); u = clamp(u, .002, .998); return smoothstep(.03, .97, texture(tShot, vec2(u.x, .5 + u.y * .5)).r) * e; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 b = texture(tBoards, vec2((p.x - (uRes.x - ${TILE}.) * .5) / ${TILE}., (p.y - uRes.y + ${JOINT}.) / ${TILE}.)).rgb;
  vec2 u = uv(p); float in_ = inside(u);
  // the shadow: crisp up high, breaking into dots toward the ground
  float s = shade(u), g = grid(p, .785, uDot);
  float soft = smoothstep(.34, .54, p.y / uRes.y);
  float k = mix(smoothstep(.42, .58, s), print(s, g, uDot), soft) * step(.999, uShadow) + print(s * uShadow, g, uDot) * (1. - step(.999, uShadow));
  // the film goes on the way a poster is printed: yellow, magenta, cyan, black
  float d = uFilm; vec3 c = b; float on = 0.;
  if (d > 0. && in_ > 0.) {
    float C = uDot * 1.25;
    vec3 fy = shot(uv(cell(p, 0., C))), fm = shot(uv(cell(p, 1.309, C))), fc = shot(uv(cell(p, .262, C))), fk = shot(uv(cell(p, .785, C)));
    float y = print((1. - fy.b) * smoothstep(0., .34, d), grid(p, 0., C), C);
    float m = print((1. - fm.g) * smoothstep(.12, .46, d), grid(p, 1.309, C), C);
    float n = print((1. - fc.r) * smoothstep(.24, .58, d), grid(p, .262, C), C);
    float kf = 1. - max(fk.r, max(fk.g, fk.b));
    float key = print(mix(s, smoothstep(.25, 1., kf), smoothstep(.1, .55, d)), grid(p, .785, C), C);
    vec3 pr = b * mix(vec3(1.), vec3(1.,.87,.10), y) * mix(vec3(1.), vec3(.91,.14,.50), m) * mix(vec3(1.), vec3(.05,.62,.87), n);
    pr = mix(pr, INK, max(key, k * (1. - smoothstep(.06, .4, d))));
    vec3 f = shot(u); float lum = dot(b, vec3(.3,.6,.1)) / .9;
    f *= mix(1., min(lum, 1.08), .5);                                   // it's still a fence under there
    f *= 1. - .62 * smoothstep(.52, .95, p.y / uRes.y);  // room for the credits
    float t = smoothstep(.62, 1., d);
    // the last step also goes dot by dot
    c = mix(pr, f, clamp(print(t, g, uDot) * step(.001, t) * .9 + t * .1, 0., 1.));
    on = smoothstep(.1, .5, d);
    float gone = print(uOut, grid(p, .785, uDot * 1.6), uDot * 1.6) * step(.001, uOut);
    c = mix(c, b, gone); on *= 1. - gone;
  } else c = mix(b, INK, k * (1. - step(.001, d) * smoothstep(.0,.4,d)));
  // the lettering, and where it's dark behind it
  vec2 t = texture(tText, vec2(p.x, p.y) / uRes).rg;
  float dark = max(k * (1. - on), on * (1. - uTall * step(p.y, uBox.y)));
  float a = t.r * mix(1., print(uTitle, g, uDot), step(uTitle, .999)) * step(.001, uTitle) + t.g * uRows;
  o = vec4(mix(c, mix(INK, VIS, dark), clamp(a, 0., 1.)), 1.);
}`;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Clip = { still: HTMLImageElement; film: HTMLVideoElement | null; asked: boolean };

function run(section: HTMLElement, stage: HTMLElement, canvas: HTMLCanvasElement, onScene: (i: number) => void) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('shadows:', gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['uRes', 'uDpr', 'uBox', 'uShift', 'uShadow', 'uFilm', 'uOut', 'uTitle', 'uRows', 'uDot', 'uTall']) U[n] = gl.getUniformLocation(prog, n);
  const tex = (unit: number, name: string, wrap: number) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.uniform1i(gl.getUniformLocation(prog, name), unit);
  };
  tex(0, 'tShot', gl.CLAMP_TO_EDGE);
  tex(1, 'tBoards', gl.REPEAT);
  tex(2, 'tText', gl.CLAMP_TO_EDGE);
  const upload = (unit: number, src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  };

  const scenes = [...stage.querySelectorAll<HTMLElement>('.shade-scene')];
  let w = 0, h = 0, dpr = 1, size = 1280;
  let boards = false, shown = -1, inkFor = -1, frame = 0, near = false, dirty = true, lastTime = -1, lastShot: TexImageSource | null = null;
  let mouse = 0, lean = 0;
  const ink = document.createElement('canvas');
  const pen = ink.getContext('2d', { willReadFrequently: false })!;

  // The pictures. Stills come first; a clip takes over once it's really playing.
  const clips: Clip[] = [];
  const clip = (i: number): Clip => {
    clips[i] ??= { still: new Image(), film: null, asked: false };
    const c = clips[i];
    if (c.asked) return c;
    c.asked = true;
    c.still.decoding = 'async';
    c.still.onload = () => { dirty = true; };
    c.still.src = i === LAST ? `${ART}shadow-robert.webp` : `${ART}shadow-${wallShadows[i].art}-${size}.webp`;
    if (i < LAST && !saveData()) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' });
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.src = `${ART}shadow-${wallShadows[i].art}-${size}.mp4`;
      c.film = v;
    }
    return c;
  };

  // The lettering, copied from the page: same fonts, same spots. Red channel for
  // the title, green for everything else.
  const letter = (i: number) => {
    ink.width = Math.round(w * dpr);
    ink.height = Math.round(h * dpr);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, w, h);
    pen.globalCompositeOperation = 'lighter';
    const at = stage.getBoundingClientRect();
    scenes[i].querySelectorAll<HTMLElement>('[data-ink]').forEach(el => {
      pen.fillStyle = el.dataset.ink === 'title' ? '#f00' : '#0f0';
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const css = getComputedStyle(n.parentElement!);
        const big = css.textTransform === 'uppercase';
        pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText('H');
        const text = n.nodeValue ?? '';
        for (const m of text.matchAll(/\S+/g)) {
          range.setStart(n, m.index);
          range.setEnd(n, m.index + m[0].length);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          const pull = r.height / (up + down); // letters stretched with scaleY
          pen.save();
          pen.translate(r.left - at.left, r.top - at.top);
          pen.scale(1, Math.abs(pull - 1) < 0.04 ? 1 : pull);
          pen.fillText(big ? m[0].toUpperCase() : m[0], 0, up);
          pen.restore();
        }
      }
    });
    pen.globalCompositeOperation = 'source-over';
    upload(2, ink);
    inkFor = i;
  };

  const measure = () => {
    const nw = stage.clientWidth, nh = stage.clientHeight;
    if (!nw || (nw === w && nh === h)) return;
    w = nw;
    h = nh;
    dpr = Math.min(window.devicePixelRatio || 1, w < 760 ? 2 : 1.5);
    if (!clips.length) size = w * dpr < 1000 ? 768 : 1280;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    inkFor = -1;
    dirty = true;
  };

  let lastS = NaN;
  const draw = () => {
    frame = near ? requestAnimationFrame(draw) : 0;
    const s = -section.getBoundingClientRect().top / (h || 1);
    lean += (mouse - lean) * 0.07;
    const i = Math.min(LAST, Math.max(0, Math.floor(s / EACH)));
    const t = s / EACH - i; // 0 to 1 through a film; Robert's runs past 1
    if (i !== shown) {
      clips[shown]?.film?.pause();
      shown = i;
      dirty = true;
      lastTime = -1;
      onScene(i);
    }
    const c = clip(i);
    if (i < LAST && (s > -0.6 || i > 0)) clip(i + 1);
    const film = c.film;
    if (film?.paused && s > -1.1 && s < LENGTH + 1) film.play().catch(() => {});
    const live = film && film.readyState >= 2 && !film.paused && film.currentTime > 0;
    const src: TexImageSource | null = live ? film : c.still.complete && c.still.naturalWidth ? c.still : null;
    const fresh = src && (src !== lastShot || (live && film.currentTime !== lastTime));
    if (!src || !boards) return;
    if (!dirty && !fresh && s === lastS && Math.abs(mouse - lean) < 0.002) return;
    if (inkFor !== i) letter(i);
    if (fresh) {
      upload(0, src);
      lastShot = src;
      lastTime = live ? film.currentTime : -1;
    }
    lastS = s;
    dirty = false;
    // First shadow: already on its way in before the wall stops moving.
    const inn = i === 0 ? smooth(-0.75, -0.12, s) : smooth(0.0, 0.24, t);
    const filmed = i < LAST ? smooth(0.5, 0.8, t) : 0;
    const out = i < LAST ? smooth(0.945, 1, t) : 0;
    const tall = w / h < 1 ? 1 : 0;
    const box = place(wallShadows[i] ?? null, w, h);
    const from = wallShadows[i]?.from ?? -1;
    const stays = tall && (i === LAST || box[1] > h * 0.3) ? 1 : 0; // the title only stays up if it leaves the film room
    gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform4f(U.uBox, ...box);
    gl.uniform1f(U.uShift, (1 - inn) * from * w * 0.3 + lean * w * -0.012 * (1 - filmed));
    gl.uniform1f(U.uShadow, inn);
    gl.uniform1f(U.uFilm, filmed);
    gl.uniform1f(U.uOut, out);
    const leaves = i === LAST ? 0 : stays ? out : smooth(0.5, 0.64, t);
    gl.uniform1f(U.uTitle, (i === 0 ? 1 : smooth(0.02, 0.17, t)) * (1 - leaves));
    gl.uniform1f(U.uRows, (i === 0 ? 1 : smooth(0.1, 0.22, t)) * (1 - out));
    gl.uniform1f(U.uDot, w < 760 ? 5 : 6.5);
    gl.uniform1f(U.uTall, tall);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!section.classList.contains('is-live')) section.classList.add('is-live');
  };

  const wood = new Image();
  wood.onload = () => { upload(1, wood); boards = true; dirty = true; };
  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) {
      if (!wood.src) wood.src = `${ART}boards-white-1440.webp`;
      if (!frame) frame = requestAnimationFrame(draw);
    } else clips[shown]?.film?.pause();
  }, { rootMargin: '90% 0px' });
  measure();
  io.observe(section);
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  const reletter = () => { inkFor = -1; dirty = true; };
  document.fonts?.ready.then(reletter);
  document.fonts?.load('100px "League Gothic"').then(reletter).catch(() => {});
  const onMouse = (e: PointerEvent) => { mouse = (e.clientX / window.innerWidth) * 2 - 1; };
  if (finePointer()) window.addEventListener('pointermove', onMouse, { passive: true });
  const lost = (e: Event) => { e.preventDefault(); near = false; section.classList.remove('is-live'); section.classList.add('is-still'); };
  canvas.addEventListener('webglcontextlost', lost);
  return () => {
    near = false;
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('pointermove', onMouse);
    canvas.removeEventListener('webglcontextlost', lost);
    clips.forEach(c => { c.film?.pause(); c.film?.removeAttribute('src'); });
    section.classList.remove('is-live');
  };
}

const fit = (text: string) => ({ '--fit': advance(text.toUpperCase()).toFixed(3) }) as Vars;

export function Shadows({ link }: { link: LinkTo }) {
  const section = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(0);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const el = section.current;
    if (!el || !stage.current || !canvas.current || reducedMotion() || typeof ResizeObserver === 'undefined') return;
    // Pinning needs overflow: clip on the wall (Safari 16 and up).
    const stop = CSS.supports('overflow', 'clip') ? run(el, stage.current, canvas.current, setOn) : null;
    if (!stop) {
      el.classList.add('is-still');
      return;
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const quiet = () => { if (calm.matches) { stop(); el.classList.add('is-still'); } };
    calm.addEventListener('change', quiet);
    return () => { calm.removeEventListener('change', quiet); stop(); };
  }, []);
  // Tabbing to a film's link scrolls to that film.
  const goTo = (i: number) => (e: React.FocusEvent<HTMLElement>) => {
    const el = section.current;
    if (!el?.classList.contains('is-live') || !e.currentTarget.matches(':focus-within') || !(e.target as HTMLElement).matches(':focus-visible')) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i * EACH + (i === LAST ? 0.4 : EACH * 0.36)) * (stage.current?.clientHeight ?? 0) });
  };
  const scene = (i: number) => ({ className: 'shade-scene', 'data-on': on === i || undefined, onFocus: goTo(i) });
  return (
    <section ref={section} id="about" className="shades" data-spot="home-about" aria-labelledby="lead-h" style={{ '--len': LENGTH } as Vars}>
      <div ref={stage} className="shades-stage">
        <canvas ref={canvas} aria-hidden="true" />
        {wallShadows.map((s, i) => (
          <div key={s.art} {...scene(i)} data-art={s.art}>
            <p className="shade-title" data-ink="title" style={fit(s.title)}>
              {s.title.split(' ').map((word, n) => (
                <React.Fragment key={word}>
                  {n > 0 && ' '}
                  <span style={fit(word)}>{word}</span>
                </React.Fragment>
              ))}
            </p>
            <div className="shade-foot">
              <p className="shade-credits" data-ink="row">
                {s.credits.map(([small, big]) => (
                  <span key={big}>
                    <small>{small}</small> {big}
                  </span>
                ))}
              </p>
              <a {...link(s.to)} className="wall-btn" data-cursor={s.cursor}>
                {s.cta} <ArrowRight size={18} aria-hidden="true" className="inline -mt-0.5" />
              </a>
            </div>
            <img className="shade-still" src={`${ART}shade-${s.art}.webp`} width={1280} height={720} alt={s.alt} loading="lazy" />
          </div>
        ))}
        <div {...scene(LAST)} className="shade-scene shade-you">
          <h2 id="lead-h" data-ink="title">
            <span className="shade-title" style={fit('Your name')}>
              Your name{' '}
            </span>
            <span className="shade-title" style={fit('above the title')}>
              above the title
            </span>
          </h2>
          <div className="lead-text">
            <p data-ink="row">{wallAbout}</p>
            <p className="flex flex-wrap items-center gap-x-7 gap-y-4 mt-6">
              <a href="#yours" className="wall-btn">
                Put your poster up
              </a>
              <a {...link('/about')} className="shade-more" data-ink="row">
                More about Robert
              </a>
            </p>
          </div>
          <img className="shade-still" src={`${ART}shade-robert.webp`} width={982} height={930} alt="Robert Lazau's shadow, looking up at the empty wall" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
