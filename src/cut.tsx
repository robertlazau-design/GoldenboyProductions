// The opening shot of every inner page, and the "next film" at the end of one.
// Same idea as the homepage (src/gold.tsx), one picture at a time: whoever is in
// the shot turns solid October Gold, with a word running through them.
//
//   <Opening>  a full-screen picture behind the page's first words. Arriving from
//              another page it starts solid gold and resolves into the shot, so a
//              click feels like a cut. As the page slides up over it, it turns gold.
//              Coming from a film's own frame there's no gold: that frame grows into
//              the shot, and the clip carries on (src/carry.ts).
//   <NextFilm> a link that is already gold. Its page opens on the same frame.
//
// The first page someone lands on doesn't play the opening: the picture and the
// words are in the HTML, so there's nothing to wait for. The canvas is decoration
// (WebGL2, no library). Reduce motion, no WebGL2 or no JavaScript: the still.
// Pictures, clips and shapes: public/cuts, made by scripts/gold/cuts.py.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { carried, carrying, lands, type From } from './carry';
import { reducedMotion, saveData } from './effects';
import type { LinkTo } from './pages';

export type Shot = {
  art: string; // public/cuts/<art>.webp
  alt: string;
  word: string; // what runs through the gold
  clip?: boolean; // there's an <art>.mp4 too
  at?: [number, number]; // where to look, 0 to 1 across: wide screens, then phones
};

// Set once someone has moved from one page to another inside the site.
let moved = false;
export const markMoved = () => { moved = true; };
export const hasMoved = () => moved;

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uAt; uniform float uDpr, uGold, uWord, uPush, uClip, uAr, uTime;
uniform sampler2D tPic, tShape, tWord;
out vec4 o;
const vec3 DARK = vec3(.043,.043,.039), GOLD = vec3(.922,.710,.090);
float tall;
// Where p falls on the picture. It fills a wide screen. On a phone it takes the top
// two thirds, and the words sit on the dark below (the shape carries on down).
vec2 on(vec2 p){
  float H = uRes.y * mix(1., .66, tall), s = max(uRes.x / uAr, H) * (1.02 + .05 * uPush), at = mix(uAt.x, uAt.y, tall); vec2 size = vec2(s * uAr, s);
  float half_ = uRes.x * .5 / size.x;
  return vec2((p.x - uRes.x * .5) / size.x + clamp(at, half_, 1. - half_), (p.y - H * .5) / size.y + .5);
}
vec3 pic(vec2 p){
  vec2 u = clamp(on(p), .002, .998); vec3 c = texture(tPic, uClip > .5 ? vec2(u.x, u.y * .5) : u).rgb;
  return mix(c, DARK, tall * smoothstep(.40, .655, p.y / uRes.y));
}
float shape(vec2 p){ vec2 u = clamp(on(p), .004, .985); return smoothstep(.36, .64, uClip > .5 ? texture(tPic, vec2(u.x, .5 + u.y * .5)).r : texture(tShape, u).r); }
float word(vec2 p){
  float W = uRes.x * .92, H = W * mix(1024., 2400., tall) / 2048.; vec2 u = (p - vec2(uRes.x * .04, uRes.y * mix(.5, .36, tall) - H * .5)) / vec2(W, H);
  if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
  return smoothstep(.25, .75, texture(tWord, vec2(u.x, u.y * mix(1024., 2400., tall) / 2400.)).r);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; tall = step(uRes.x, uRes.y * .9); vec3 c;
  if (uGold <= 0.) c = pic(p);
  else {
    float d = uGold, C = mix(9., 7., tall); vec2 id = floor(p / C), mid = (id + .5) * C; float r = length(p - mid) / C, w = .8 / (C * uDpr);
    #define DISC(x) (smoothstep(x + w, x - w, r) * step(.012, x))
    float far = clamp(length((mid - uRes * vec2(.58, .42)) / uRes.y), 0., 1.) * .8 + hash(id) * .2;
    float a = clamp((d - (1. - far) * .34) / .6, 0., 1.), g = smoothstep(.0, .62, d - .10 * far);
    c = DARK;
    float hole = a < 1. ? DISC(.74 * (1. - a)) : 0.;
    if (a <= 0.) c = pic(p); else if (hole > 0.) c = mix(c, pic(p), hole);
    float still = smoothstep(.90, 1., g), gold = mix(DISC(.74 * g * shape(mid)), shape(p), still);
    float k = clamp(uWord * 1.2 - .2 * far, 0., 1.), L = k >= 1. ? word(p) : k > 0. ? DISC(.74 * k * word(mid)) : 0.;
    gold = gold * (1. - L) + (1. - gold) * L;
    c = mix(c, GOLD * (1.05 - .14 * p.y / uRes.y), gold);
  }
  o = vec4(c + (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 200., 1.);
}`;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The word, set in the page's own type and as big as it goes. Two lines on wide
// screens when it's long, one word to a line on a phone.
function setWord(canvas: HTMLCanvasElement, word: string, tall: boolean, lift = -1) { // lift: how far above the middle; a thank-you is one line, and sits above its card
  const oneLine = lift >= 0;
  const x = canvas.getContext('2d');
  if (!x) return;
  const parts = word.split(' ');
  let lines = parts;
  if (!tall) {
    lines = [word];
    if (word.length > 13 && !oneLine) {
      let best = 1;
      const long = (n: number) => Math.max(parts.slice(0, n).join(' ').length, parts.slice(n).join(' ').length);
      for (let n = 1; n < parts.length; n++) if (long(n) < long(best)) best = n;
      lines = [parts.slice(0, best).join(' '), parts.slice(best).join(' ')];
    }
  }
  const H = tall ? 2400 : 1024;
  x.fillStyle = '#000';
  x.fillRect(0, 0, 2048, 2400);
  x.fillStyle = '#fff';
  const set = (px: number) => {
    x.font = `400 ${px}px "Golden Boy Gothic"`;
    if ('letterSpacing' in x) x.letterSpacing = `${(-0.055 * px).toFixed(1)}px`;
    return Math.max(...lines.map(l => x.measureText(l).actualBoundingBoxRight));
  };
  const px = Math.min((300 * 2010) / set(300), (H * 0.98) / (0.94 * lines.length));
  set(px);
  const top = (H - lines.length * px * 0.92) / 2 - (oneLine && !tall ? Math.min(lift, H / 2 - px * 0.5) : 0);
  lines.forEach((l, i) => x.fillText(l, -0.02 * px, top + (i + 0.79) * px * 0.92));
}

type Look = () => { gold: number; word: number; say?: string } | null; // null: nothing to draw right now

type Shown = { stop: () => void; hand: () => { film: HTMLVideoElement | null; push: number } };

// `onUp`: the picture is on screen (or never will be). `carry`: the same picture is on its way here from the page
// before (src/carry.ts), maybe with the clip already playing. Until it's down, this one keeps still underneath.
function run(stage: HTMLElement, canvas: HTMLCanvasElement, img: HTMLImageElement, shot: Shot, look: Look, onUp: () => void, carry: ReturnType<typeof carrying> = null): Shown | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl || gl.isContextLost()) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('cut:', gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['uRes', 'uAt', 'uDpr', 'uGold', 'uWord', 'uPush', 'uClip', 'uAr', 'uTime']) U[n] = gl.getUniformLocation(prog, n);
  ['tPic', 'tShape', 'tWord'].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
  const upload = (i: number, src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  };

  let w = 0, h = 0, dpr = 1, frame = 0, near = false, ready = false, gone = false, said = '', tall: boolean | null = null, clip = 0, fresh = false, from = 0;
  const words = document.createElement('canvas');
  words.width = 2048;
  words.height = 2400;
  const lift = () => (0.16 * h * 2048) / (0.94 * w); // in the word picture's own pixels
  const measure = () => {
    w = stage.clientWidth;
    h = stage.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / Math.max(1, w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (ready && tall !== w <= h * 0.9) {
      tall = w <= h * 0.9;
      setWord(words, said || shot.word, tall, said ? lift() : -1);
      upload(2, words);
    }
  };

  const lent = carry?.film ?? null, coming = () => !!carry && !carry.down;
  let film: HTMLVideoElement | null = null, given = false;
  const watch = (v: HTMLVideoElement) => {
    film = v;
    if ('requestVideoFrameCallback' in v) {
      const next = () => {
        fresh = true;
        if (!gone) v.requestVideoFrameCallback(next);
      };
      v.requestVideoFrameCallback(next);
    } else (v as HTMLVideoElement).ontimeupdate = () => { fresh = true; };
  };
  const roll = () => {
    if (!shot.clip || film || given || saveData()) return;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `/cuts/${shot.art}.mp4` });
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    watch(v);
  };
  if (lent) {
    watch(lent);
    fresh = true; // start on the frame it's showing
  }

  const draw = (now: number) => {
    frame = near ? requestAnimationFrame(draw) : 0;
    const to = look();
    if (!to) {
      if (film && !film.paused) film.pause();
      return;
    }
    if (!from || coming()) from = now;
    if (to.say && to.say !== said && tall !== null) {
      said = to.say;
      setWord(words, said, tall, lift());
      upload(2, words);
    }
    if (film) {
      if (film.paused && (film === lent || !coming())) film.play().catch(() => {});
      else if (fresh && film.readyState >= 2 && film.currentTime > 0) {
        fresh = false;
        upload(0, film);
        clip = 1;
      }
    }
    gl.uniform2f(U.uRes, w, h);
    gl.uniform2f(U.uAt, ...(shot.at ?? [0.5, 0.5]));
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uGold, to.gold);
    gl.uniform1f(U.uWord, to.word);
    gl.uniform1f(U.uPush, 1 - Math.exp(-(now - from) / 9000));
    gl.uniform1f(U.uClip, clip);
    gl.uniform1f(U.uAr, img.naturalWidth / img.naturalHeight);
    gl.uniform1f(U.uTime, (now / 1000) % 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!stage.classList.contains('is-live')) {
      stage.classList.add('is-live');
      onUp();
    }
  };

  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) roll();
    if (near && ready && !frame) frame = requestAnimationFrame(draw);
    if (!near) film?.pause();
  }, { rootMargin: '30%' });
  const ro = new ResizeObserver(measure);
  const mask = new Image();
  mask.src = `/cuts/${shot.art}-shape.webp`;
  if (img.loading === 'lazy') img.loading = 'eager';
  Promise.all([img.decode(), mask.decode(), document.fonts.load('400 100px "Golden Boy Gothic"')]).then(() => {
    if (gone) return;
    upload(0, img);
    upload(1, mask);
    ready = true;
    measure();
    if (near && !frame) frame = requestAnimationFrame(draw);
  }).catch(onUp);
  measure();
  io.observe(stage);
  ro.observe(stage);
  return {
    stop: () => {
      gone = true;
      near = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      if (film !== lent) { // a lent clip goes when its carry does
        film?.pause();
        film?.removeAttribute('src');
      }
      stage.classList.remove('is-live');
      // Let go of the graphics memory once the page is really gone.
      setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); }, 200);
    },
    // Someone clicked: the clip goes with them to the next page.
    hand: () => {
      const v = clip && film ? film : null;
      if (v) {
        film = null;
        given = true;
      }
      return { film: v, push: from ? 1 - Math.exp(-(performance.now() - from) / 9000) : 0 };
    },
  };
}

const canMove = () => !reducedMotion() && typeof ResizeObserver !== 'undefined' && CSS.supports('overflow', 'clip');

// The first screen of a page. `children` are its words, over the picture.
// `say`: turn gold now, with these words running through (the contact form, once it's sent).
export function Opening({ shot, children, className = '', say = '' }: { shot?: Shot; children: React.ReactNode; className?: string; say?: string }) {
  const saying = React.useRef('');
  saying.current = say;
  const root = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  // Arriving by a click inside the site (never true while the HTML is prerendered or hydrated).
  const [arriving, setArriving] = React.useState(() => moved && canMove());
  React.useEffect(() => {
    const el = root.current, st = stage.current;
    if (!el) return;
    if (!shot || !st || !canvas.current || !img.current || !canMove()) {
      const t = requestAnimationFrame(() => setArriving(false));
      return () => cancelAnimationFrame(t);
    }
    const born = performance.now(), carry = carrying(shot.art); // carry: this shot is already on screen, growing
    let told = !arriving || !!carry;
    let turned = 0, line = '', clock = born;
    let start = arriving && !carry ? 0 : -1; // when the gold lets go; 0: not yet, -1: it never held
    // Slow connection: show the words, and skip the gold.
    const lateBy = setTimeout(() => {
      if (!start) start = -1;
      told = true;
      setArriving(false);
      carry?.arrive();
    }, carry ? 2600 : 1600);
    carry?.landed.then(() => setArriving(false));
    const shown = run(st, canvas.current, img.current, shot, () => {
      const now = performance.now();
      // How far the page has slid up over the picture.
      const under = el.nextElementSibling?.getBoundingClientRect().top ?? innerHeight;
      const over = 1 - under / innerHeight;
      if (over > 1.02) return null;
      const away = smooth(0.1, 0.62, over);
      el.style.setProperty('--away', smooth(0.02, 0.4, over).toFixed(3));
      let held = 0, word = 0;
      if (start >= 0) {
        if (!start && now - born > 280) start = now;
        const t = start ? now - start : 0;
        if (t > 400 && !told) {
          told = true;
          setArriving(false); // the page's words come up once the big word has gone
        }
        held = 1 - smooth(120, 900, t);
        word = 1 - smooth(0, 420, t);
        if (start && t > 950) start = -1;
      }
      // Sent: everyone turns gold, and stays gold until there's a new message to write.
      line = saying.current || line;
      turned = Math.min(1, Math.max(0, turned + (saying.current ? 1 : -1) * Math.min(0.05, (now - clock) / 1000) / 1.1));
      clock = now;
      const gold = Math.max(held, away, smooth(0, 0.8, turned));
      st.style.setProperty('--gold', gold.toFixed(3));
      return turned > 0 ? { gold, word: smooth(0.45, 1, turned), say: line } : { gold, word };
    }, () => carry?.arrive(), carry);
    if (!shown) {
      carry?.arrive();
      setArriving(false);
    }
    return () => {
      clearTimeout(lateBy);
      shown?.stop();
      setTimeout(() => { if (!st.isConnected) carry?.drop(); });
    };
  }, []);
  return (
    <>
      {shot && (
        <div ref={stage} className={`open-stage ${arriving ? 'is-arriving' : ''}`}>
          <img ref={img} src={`/cuts/${shot.art}.webp`} alt={shot.alt} width={1600} height={900} fetchPriority="high" style={{ '--at': `${(shot.at?.[0] ?? 0.5) * 100}%`, '--at-tall': `${(shot.at?.[1] ?? 0.5) * 100}%` } as React.CSSProperties} />
          <canvas ref={canvas} aria-hidden="true" />
          <span className="open-shade" aria-hidden="true" />
        </div>
      )}
      <header ref={root} className={`open ${shot ? '' : 'is-plain'} ${arriving ? 'is-arriving' : ''} ${className}`}>{children}</header>
    </>
  );
}

// The end of a film's page: the next one, already gold. Point at it and it lets go.
export function NextFilm({ shot, title, to, link }: { shot: Shot; title: string; to: string; link: LinkTo; key?: React.Key }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  const peek = React.useRef(false);
  const shown = React.useRef<Shown | null>(null);
  const gold = React.useRef(1);
  React.useEffect(() => {
    if (!stage.current || !canvas.current || !img.current || !canMove()) return;
    let last = performance.now();
    shown.current = run(stage.current, canvas.current, img.current, shot, () => {
      const now = performance.now(), step = Math.min(0.05, (now - last) / 1000) / 0.55;
      last = now;
      const g = gold.current = Math.min(1, Math.max(0, gold.current + (peek.current ? -step : step)));
      return { gold: smooth(0, 1, g), word: smooth(0.5, 1, g) };
    }, () => {});
    return () => shown.current?.stop();
  }, []);
  // The gold has let go: its page picks up the picture right where it is.
  const from = (): From | null => {
    const r = stage.current?.getBoundingClientRect();
    if (!r || !shown.current || gold.current > 0.02) return null;
    const { film, push } = shown.current.hand(), pic = lands(shot, r.width, r.height, push);
    return { box: { x: r.x, y: r.y, w: r.width, h: r.height }, pic: { ...pic, x: pic.x + r.x, y: pic.y + r.y }, film };
  };
  const set = (on: boolean) => () => { peek.current = on; };
  return (
    <a {...carried(link(to), shot, from)} className="next-film" data-cursor="Watch" onPointerEnter={e => e.pointerType === 'mouse' && (peek.current = true)} onPointerLeave={set(false)} onFocus={e => e.currentTarget.matches(':focus-visible') && (peek.current = true)} onBlur={set(false)}>
      <div ref={stage} className="open-stage">
        <img ref={img} src={`/cuts/${shot.art}.webp`} alt="" width={1600} height={900} loading="lazy" style={{ '--at': `${(shot.at?.[0] ?? 0.5) * 100}%`, '--at-tall': `${(shot.at?.[1] ?? 0.5) * 100}%` } as React.CSSProperties} />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <span className="next-label"><span>Next film</span><span className="sr-only">: </span><span className="next-title">{title}</span> <ArrowRight size={22} aria-hidden="true" /></span>
    </a>
  );
}
