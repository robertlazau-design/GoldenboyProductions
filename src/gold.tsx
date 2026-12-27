// "Everyone turns gold" (Dec 26, 2026): a second direction for the homepage, after
// Robert asked for something closer to launch.joinautopilot.com (OFF+BRAND). What
// came over is the idea: one dark, cinematic screen you scroll through, one plain
// line at a time. What's ours: Robert under the projector with his own films
// around him, and at every cut whoever is on screen turns solid gold.
//
// All the words are plain HTML. The canvas behind them is decoration (WebGL2, no
// library). Reduce motion, no WebGL2 or no JavaScript: stills, stacked.
// Pictures and clips: public/home/gold, made by scripts/gold/build.py.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { goldAbout, goldScenes, services, thumbOf, wallSoon, wallWork, type JobPoster } from './data';
import { finePointer, reducedMotion, saveData } from './effects';
import { LastScene } from './scene';
import type { LinkTo } from './pages';

const ART = '/home/gold/';
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

// Then, further down: the sweeper whose vest arrives second, a name you type that
// turns gold, and a last scene set in Portland at whatever hour it is.

// The scroll, in screens: how long each scene holds, and how long a cut takes.
const HOLD = [0.5, 0.85, 0.85, 1];
const CUT = 0.9;
const LENGTH = HOLD.reduce((a, b) => a + b, 0) + CUT * (HOLD.length - 1);
const START = HOLD.map((_, i) => HOLD.slice(0, i).reduce((a, b) => a + b + CUT, 0));
// Each scene's slow push-in runs from the moment it starts to arrive until it has
// gone. One clock per scene: sharing one made the picture snap back at every takeover.
const push = (i: number, s: number) => {
  const from = i ? START[i] - CUT : 0, to = START[i] + HOLD[i] + (i < HOLD.length - 1 ? CUT : 0);
  return Math.min(1, Math.max(0, (s - from) / (to - from)));
};

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uMouse, uLamp; uniform float uDpr, uTime, uCut; uniform vec2 uPush; uniform int uA, uB; uniform vec4 uPane[9], uSpot[9];   // each film: sin, cos, height, upper ring; and where it falls on screen
uniform sampler2D tMan, tFilm, tPhoto, tPanes, tPhones, tWord;
out vec4 o;
const vec3 DARK = vec3(.043,.043,.039), GOLD = vec3(.922,.710,.090);
float tall;
float push(int i){ return i == uA ? uPush.x : uPush.y; }      // how far the camera has moved in, for the scene that's leaving and the one arriving
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec2 cover(vec2 p, float ar, float at, float zoom){           // where p falls on a picture that fills the screen
  float s = max(uRes.x / ar, uRes.y) * zoom; vec2 size = vec2(s * ar, s);
  return vec2((p.x - uRes.x * .5) / size.x + clamp(at, uRes.x * .5 / size.x, 1. - uRes.x * .5 / size.x), (p.y - uRes.y * .5) / size.y + .5);
}
vec4 stacked(sampler2D t, vec2 u){ u = clamp(u, .002, .998); return vec4(texture(t, vec2(u.x, u.y * .5)).rgb, smoothstep(.1, .9, texture(t, vec2(u.x, .5 + u.y * .5)).r)); }

// 1. Robert under the projector, his films turning around him
void manAt(vec2 p, out vec2 at, out vec2 size){
  float h = uRes.y * mix(1.5, 1.06, tall), w = h * 1200. / 1802.;           // w: the photo. The file is wider, for the outline of his arm
  if (tall > .5 && w < uRes.x * 1.12) { w = uRes.x * 1.12; h = w * 1802. / 1200.; }
  at = vec2(uRes.x * mix(.575, .47, tall) - w * .5, -h * mix(.115, .02, tall)) + uMouse * vec2(-10., -5.); size = vec2(w, h);
}
vec4 man(vec2 p){
  vec2 at, size; manAt(p, at, size); float w = size.x, h = size.y; vec2 u = (p - at) / size;
  float edge = smoothstep(0., .26, u.x) * smoothstep(.985, .78, u.x) * step(0., u.y) * smoothstep(1., .9, u.y);
  vec4 s = stacked(tMan, vec2(u.x * 1200. / 1728., u.y)); vec3 c = mix(DARK, s.rgb, edge); float m = s.a * step(0., u.x) * step(u.x, 1.436) * step(u.y, 1.);
  vec2 lamp = (p - uLamp) / uRes.y; float lit = exp(-dot(lamp, lamp) * 7.) * (1. - m);   // the lamp: it lands on the wall, so it goes behind him
  c = c * (1. + .55 * lit) + vec3(.085,.062,.030) * lit;
  float unit = mix(uRes.y * .5, uRes.x * .72, tall); vec2 q = (p - at - vec2(w * .475, h * .335)) / unit - uMouse * .02;
  const float D = 4.4; float R = mix(1.34, .98, tall); vec3 O = vec3(0., 0., D), d = vec3(q, -D);
  vec4 back = vec4(0.), front = vec4(0.); float zb = -9., zf = -9.;
  for (int i = 0; i < 9; i++) {
    if (abs(q.x - uSpot[i].x) > uSpot[i].z || abs(q.y - uSpot[i].y) > uSpot[i].w) continue;
    float f = float(i), sn = uPane[i].x, cs = uPane[i].y, y = uPane[i].z, up = uPane[i].w; if (up > .5 && cs > .72) continue;  // nothing passes in front of his face
    vec3 C = vec3(R * sn, y, R * cs), n = vec3(sn, 0., cs); float dn = dot(d, n); if (abs(dn) < .12) continue;
    float k = dot(C - O, n) / dn; vec3 l = O + d * k - C; vec2 v = vec2(dot(l, vec3(cs, 0., -sn)), l.y);
    if (cs < 0.) v.x = -v.x;
    vec2 b = vec2(.31, .174); float px = 1.2 / (unit * uDpr), e = box(v, b, .018); float cover_ = smoothstep(px, -px, e);
    if (cover_ <= 0.) continue;
    float turn = smoothstep(.10, .34, abs(dn) / D) * (1. - up * smoothstep(.30, .70, cs)); vec2 t = clamp(v / b * .5 + .5, .012, .988);
    vec3 pic = texture(tPanes, (vec2(f - 3. * floor(f / 3.), floor(f / 3.)) + t) / 3.).rgb;
    pic += smoothstep(-.006 - px, -.003, e) * .22;                      // the lit edge of the glass
    if (cs > .02) { if (C.z > zf) { zf = C.z; front = vec4(pic * (.62 + .34 * cs), cover_ * turn * .95); } }
    else if (C.z > zb) { zb = C.z; back = vec4(pic * (.30 + .16 * (1. + cs)), cover_ * turn * .9); }
  }
  c = mix(c, back.rgb, back.a * (1. - m)); c = mix(c, front.rgb, front.a);
  return vec4(c, m);
}
// 4. Four of the websites, on phones
vec4 phones(vec2 p, bool shape){
  float unit = uRes.y * mix(.445, .37, tall); vec2 q = (p - uRes * vec2(mix(.70, .5, tall), mix(.42, .36, tall))) / unit - uMouse * .025;
  vec3 c = DARK + vec3(.055,.048,.03) * exp(-dot(q - vec2(.2,.1), q - vec2(.2,.1)) * .55);
  const float D = 5.; vec3 O = vec3(0., 0., D), d = vec3(q, -D); float yaw = -.52 + uMouse.x * .05, sn = sin(yaw), cs = cos(yaw); float m = 0.; float zn = -99.; vec3 hit = vec3(0.); float al = 0.;
  for (int i = 0; i < 4; i++) {
    float f = float(i); vec3 C = vec3((f - 1.35) * .86 - push(3) * .32, (i % 2 == 0 ? -.10 : .13) + .03 * sin(uTime * .5 + f * 1.7), -f * .42 + .5), n = vec3(sn, 0., cs); float near_ = D / (D - C.z);
    if (abs(q.x - C.x * near_) > .46 * near_ || abs(q.y - C.y * near_) > .95 * near_) continue;
    float k = dot(C - O, n) / dot(d, n); vec3 l = O + d * k - C; vec2 v = vec2(dot(l, vec3(cs, 0., -sn)), l.y), b = vec2(.375, .80); float px = 1.2 / (unit * uDpr), e = box(v, b, .085), a = smoothstep(px, -px, e);
    if (shape) { m = max(m, a); continue; }
    if (a <= 0. || C.z < zn) continue;
    vec2 s = b - .018; float si = smoothstep(px, -px, box(v, s, .068)); vec2 t = clamp(v / s * .5 + .5, .004, .996);
    vec3 pic = texture(tPhones, vec2((f + t.x) / 4., t.y)).rgb * (.98 - f * .13);
    vec3 body = vec3(.075) + smoothstep(-.010, -.002, e) * vec3(.42,.36,.24);
    zn = C.z; hit = mix(body, pic, si); al = a; c = mix(c, hit, a); m = max(m, a);
  }
  return vec4(c, m);
}
vec4 scene(int i, vec2 p){
  if (i == 0) return man(p);
  if (i == 1) return stacked(tFilm, cover(p, 16. / 9., mix(.56, .575, tall), 1.03 + push(1) * .04));
  if (i == 2) return stacked(tPhoto, cover(p, 16. / 9., mix(.5, .40, tall), 1.02 + push(2) * .06));
  return phones(p, false);
}
// Only the outline of whoever is on screen: one look at a cutout, not the whole scene
float shape(int i, vec2 p){
  if (i == 3) return phones(p, true).a;
  if (i == 0) {
    vec2 at, size; manAt(p, at, size); vec2 u = (p - at) / size; if (u.x < 0. || u.x > 1.436 || u.y > 1.) return 0.;
    return smoothstep(.1, .9, texture(tMan, vec2(clamp(u.x * 1200. / 1728., .002, .998), .5 + clamp(u.y, .002, .998) * .5)).r);
  }
  vec2 u = clamp(i == 1 ? cover(p, 16. / 9., mix(.56, .575, tall), 1.03 + push(1) * .04) : cover(p, 16. / 9., mix(.5, .40, tall), 1.02 + push(2) * .06), .002, .998); u.y = .5 + u.y * .5;
  return smoothstep(.1, .9, i == 1 ? texture(tFilm, u).r : texture(tPhoto, u).r);
}
// The next word, as wide as the screen (on a phone it runs through instead)
float word(vec2 p){
  float W = uRes.x * mix(.94, 2., tall), H = W * 900. / 2048., s = clamp((uCut - .18) / .64, 0., 1.);
  float x = mix((uRes.x - W) * .5 + (.5 - s) * uRes.x * .09, mix(uRes.x * .16, uRes.x * .84 - W, s), tall);
  vec2 u = (p - vec2(x, (uRes.y - H) * .5)) / vec2(W, H);
  return u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1. ? 0. : smoothstep(.25, .75, texture(tWord, u).r);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; tall = step(uRes.x, uRes.y * .9);
  vec3 c;
  if (uCut <= 0.) c = scene(uA, p).rgb;
  else {
    float d = uCut, C = mix(9., 7., tall); vec2 id = floor(p / C), mid = (id + .5) * C; float r = length(p - mid) / C, w = .8 / (C * uDpr);
    #define DISC(x) (smoothstep(x + w, x - w, r) * step(.012, x))
    float far = clamp(length((mid - uRes * vec2(.58, .42)) / uRes.y), 0., 1.) * .8 + hash(id) * .2;
    float a = clamp((d / .5 - (1. - far) * .55) / .45, 0., 1.), b = clamp((d - .56 - far * .2) / .24, 0., 1.);
    float ma = d < .66 ? shape(uA, mid) : 0., mb = d > .34 ? shape(uB, mid) : 0.;
    float g = mix(ma, mb, smoothstep(.36, .64, d)) * smoothstep(.02, .30, d - .06 * far) * (1. - smoothstep(.80, .99, d));
    c = DARK;
    float hole = a < 1. ? DISC(.74 * (1. - a)) : 0.;
    if (a <= 0.) c = scene(uA, p).rgb; else if (hole > 0.) c = mix(c, scene(uA, p).rgb, hole);
    // dots on the way in and out, a clean edge while it's solid
    float still = smoothstep(.93, 1., smoothstep(.02, .30, d - .06 * far) * (1. - smoothstep(.80, .99, d))), whole = still <= 0. ? 0. : shape(d < .5 ? uA : uB, p);
    whole = smoothstep(.38, .62, whole);
    float turn = smoothstep(.36, .64, d), rim = d < .5 ? 1. - turn : turn;                     // the cut from one shape to the next
    float solid = still * smoothstep(.80, 1., rim) * step(.001, abs(ma - mb) + ma + whole);
    float gold = mix(DISC(.74 * g), whole, solid);
    // the word swaps the two colors: dark on the gold, gold on the dark
    float k = smoothstep(.24, .38, d - .04 * far) * (1. - smoothstep(.62, .76, d - .04 * far)), L = k >= 1. ? word(p) : k > 0. ? DISC(.74 * k * word(mid)) : 0.;
    gold = gold * (1. - L) + (1. - gold) * L;
    c = mix(c, GOLD * (1.05 - .14 * p.y / uRes.y), gold);
    hole = b > 0. ? DISC(.74 * b) : 0.;
    if (b >= 1.) c = scene(uB, p).rgb; else if (hole > 0.) c = mix(c, scene(uB, p).rgb, hole);
  }
  // room for the words
  vec2 v = p / uRes; float low = smoothstep(.50, 1., v.y);
  float quiet = uCut <= 0. ? 1. : max(1. - smoothstep(.02, .20, uCut), smoothstep(.72, .96, uCut));  // no words during a cut, so no shade either
  float words = smoothstep(.44, .80, v.y) * smoothstep(.94, .36, v.x), low_ = step(uRes.y, 520.);
  if (uA > 0 || uCut > .5) words = max(words, low_ * smoothstep(.0, .42, v.y) * smoothstep(1.05, .62, v.x) * .92);   // a phone on its side: the words take most of the screen
  c *= 1. - quiet * mix(max(.88 * words, .30 * low), .90 * smoothstep(.44, .80, v.y), tall);
  c *= 1. - .35 * smoothstep(.16, 0., v.y);
  o = vec4(c + (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 200., 1.);   // hides banding in the blacks
}`;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function run(section: HTMLElement, stage: HTMLElement, canvas: HTMLCanvasElement, onScene: (i: number) => void) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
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
    console.warn('gold:', gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['uRes', 'uMouse', 'uLamp', 'uDpr', 'uTime', 'uCut', 'uPush', 'uA', 'uB', 'uPane', 'uSpot']) U[n] = gl.getUniformLocation(prog, n);

  // Five pictures. Two of them move: the clip takes over from its still.
  const small = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) < 1100;
  const size = small ? 900 : 1600;
  type Pic = { still: string; clip?: string; asked: boolean; ready: boolean; film?: HTMLVideoElement; warm?: boolean; time: number; fresh?: boolean; at?: number };
  const pics: Pic[] = [
    { still: 'robert.webp', asked: false, ready: false, time: -1 },
    { still: `hayes-${size}.webp`, clip: `hayes-${size}.mp4`, asked: false, ready: false, time: -1 },
    { still: 'royal.webp', asked: false, ready: false, time: -1 },
    { still: 'panes.webp', clip: 'panes.mp4', asked: false, ready: false, time: -1 },
    { still: 'phones.webp', asked: false, ready: false, time: -1 },
  ];
  ['tMan', 'tFilm', 'tPhoto', 'tPanes', 'tPhones', 'tWord'].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([11, 11, 10, 255]));
    const mips = name === 'tPhones';
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
  const upload = (i: number, src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (i === 4) gl.generateMipmap(gl.TEXTURE_2D);
  };
  // Copying a picture to the graphics chip takes a frame or two. So wait for a
  // moment when nobody is scrolling, unless its scene is already on screen.
  let moved = 0;
  const whenStill = (job: () => void, now = false) => {
    if (gone) return;
    if (now || performance.now() - moved > 160) job();
    else setTimeout(() => whenStill(job, near && (!words.length || uses[scene].some(n => !pics[n].ready))), 60);
  };
  const words: WebGLTexture[] = [];
  let gone = false, near = false, scene = 0; // scene: the one on screen, or arriving
  const uses = [[0, 3], [1], [2], [4]]; // which pictures each scene needs
  const fetchPic = (i: number) => {
    const pic = pics[i];
    if (pic.asked) return;
    pic.asked = true;
    const put = (src: TexImageSource) => {
      if (pic.time < 0 && !pic.warm) upload(i, src);
      pic.ready = true;
    };
    // Unpacked away from the page's own thread, so a big picture never holds up the scroll.
    fetch(ART + pic.still).then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(b => whenStill(() => {
      put(b);
      b.close();
    }, i === 0)).catch(() => {
      const img = new Image();
      img.onload = () => put(img);
      img.src = ART + pic.still;
    });
    if (pic.clip && !saveData()) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: ART + pic.clip });
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      pic.film = v;
      // Copy its first frame ahead of time: the first one is the slow one.
      v.addEventListener('loadeddata', () => whenStill(() => {
        if (pic.time >= 0) return;
        upload(i, v);
        pic.warm = pic.ready = true;
      }), { once: true });
      // Only copy a frame when there's a new one (24 a second, not 60).
      if ('requestVideoFrameCallback' in v) {
        const next = () => {
          pic.fresh = true;
          v.requestVideoFrameCallback(next);
        };
        v.requestVideoFrameCallback(next);
      }
    }
  };
  // The word inside each cut, set in the same type as the page. All three are made
  // up front: making one at the start of a scene costs that scene a frame.
  const setWords = () => {
    const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
    if (!x || gone || words.length) return;
    cv.width = 2048;
    cv.height = 900;
    gl.activeTexture(gl.TEXTURE5);
    goldScenes.forEach(({ step }) => {
      x.fillStyle = '#000';
      x.fillRect(0, 0, 2048, 900);
      x.fillStyle = '#fff';
      const set = (px: number) => {
        x.font = `400 ${px}px "Golden Boy Gothic"`;
        if ('letterSpacing' in x) x.letterSpacing = `${(-0.055 * px).toFixed(1)}px`;
        return x.measureText(step);
      };
      const wide = set(400), px = (400 * 1990) / (wide.actualBoundingBoxLeft + wide.actualBoundingBoxRight), box = set(px);
      x.fillText(step, 29 + box.actualBoundingBoxLeft, 450 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cv);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      words.push(tex);
    });
  };
  document.fonts.load('400 100px "Golden Boy Gothic"').then(() => whenStill(setWords)).catch(() => {});

  const pane = new Float32Array(36), spot = new Float32Array(36);
  let w = 0, h = 0, dpr = 1, frame = 0, shown = -1, wordOn = -1, at = -1, lastNow = 0, lastY = -1;
  let mx = 0, my = 0, tx = 0, ty = 0, lamp = false;
  const measure = () => {
    w = stage.clientWidth;
    h = stage.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Never more than about 5 million pixels, so big screens stay smooth.
    dpr = Math.max(Math.min(dpr, 1), Math.min(dpr, Math.sqrt(5e6 / Math.max(1, w * h))) * sharp);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  // If the screen can't keep up, draw fewer pixels. If that didn't help, put them
  // back: some phones cap the page at 30 frames a second to save battery. Judged on
  // the typical frame, so one slow frame doesn't count, and only changed in the
  // middle of a cut, when the screen is solid gold and nobody can see it happen.
  let sharp = 1, before = 0, tuned = false, lastFrame = 0, next = 0;
  let times: number[] = [];
  const tune = (now: number, cut: number) => {
    const gap = now - lastFrame;
    lastFrame = now;
    if (next && cut > 0.4 && cut < 0.6) {
      sharp = next;
      next = 0;
      times = [];
      measure();
    }
    if (tuned || next || gap > 120 || gap <= 0) return;
    times.push(gap);
    if (times.length < 45) return;
    const usual = times.sort((a, b) => a - b)[22];
    times = [];
    if (before && usual > before * 0.93) {
      next = Math.min(1, sharp / 0.8);
      tuned = true;
    } else if (usual > 20 && sharp > 0.52) {
      before = usual;
      next = sharp * 0.8;
    } else before = 0;
  };
  const steps = [...stage.querySelectorAll<HTMLElement>('[data-step]')];
  const draw = (now: number) => {
    frame = near ? requestAnimationFrame(draw) : 0;
    const y = Math.min(LENGTH, Math.max(0, -section.getBoundingClientRect().top / (h || 1)));
    if (y !== lastY && lastY >= 0) moved = now;
    lastY = y;
    // A mouse wheel moves in steps. The picture catches up smoothly, within a tenth of a second.
    const gap = y - at;
    at = at < 0 || Math.abs(gap) > 1.5 || Math.abs(gap) < 0.0004 ? y : at + gap * (1 - Math.exp(-Math.min(0.1, (now - lastNow) / 1000) * 18));
    lastNow = now;
    const s = at;
    let i = START.length - 1;
    while (i > 0 && s < START[i]) i--;
    const into = s - START[i]; // screens into this scene, counting the cut after it
    const last = i === START.length - 1;
    const cut = last ? 0 : Math.min(1, Math.max(0, (into - HOLD[i]) / CUT));
    scene = cut > 0 ? i + 1 : i;
    tune(now, cut);
    const on = cut > 0.94 ? i + 1 : cut > 0.015 ? -1 : i; // the page's words leave before the big word arrives
    if (on !== shown) {
      shown = on;
      onScene(on);
    }
    steps.forEach((el, n) => {
      const p = n + 1 < i ? '1' : n + 1 === i ? Math.min(1, into / HOLD[i]).toFixed(3) : '0';
      if (el.dataset.p !== p) el.style.setProperty('--p', (el.dataset.p = p));
    });
    uses[i].forEach(fetchPic);
    if (!last) uses[i + 1].forEach(fetchPic);
    if (!last && words[i] && wordOn !== i) {
      wordOn = i;
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, words[i]);
    }
    const wanted = cut > 0 ? [...uses[i], ...uses[i + 1]] : uses[i];
    pics.forEach((pic, n) => {
      const v = pic.film;
      if (!v) return;
      if (!wanted.includes(n)) {
        if (!v.paused) v.pause();
        return;
      }
      if (v.paused) v.play().catch(() => {});
      else if (v.readyState >= 2 && v.currentTime > 0 && v.currentTime !== pic.time && (pic.fresh || now - (pic.at ?? 0) > 80)) {
        pic.time = v.currentTime;
        pic.fresh = false;
        pic.at = now;
        pic.ready = true;
        upload(n, v);
      }
    });
    if (!pics[0].ready && i === 0) return;
    tx += (mx - tx) * 0.05;
    ty += (my - ty) * 0.05;
    gl.uniform2f(U.uRes, w, h);
    gl.uniform2f(U.uMouse, tx, ty);
    // The lamp follows the mouse. With no mouse it wanders over the wall by itself.
    const idle = now / 1000;
    if (lamp) gl.uniform2f(U.uLamp, (tx * 0.5 + 0.5) * w, (ty * 0.5 + 0.5) * h);
    else gl.uniform2f(U.uLamp, w * (0.5 + 0.42 * Math.sin(idle * 0.33)), h * (0.22 + 0.13 * Math.sin(idle * 0.47)));
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uTime, (now / 1000) % 1000);
    gl.uniform1f(U.uCut, cut);
    gl.uniform2f(U.uPush, push(i, s), push(last ? i : i + 1, s));
    if (i === 0) {
      // Where the nine films are on their way around him. R, the heights and the
      // distance (4.4) match man() in the shader.
      const tall = w <= h * 0.9, R = tall ? 0.98 : 1.34, spin = -0.35 + (now / 1000) * 0.07 + s * 0.9;
      for (let n = 0; n < 9; n++) {
        const th = n * 0.6981 + spin, up = n % 3 === 1, y = (up ? -0.36 : n % 3 === 0 ? 0.45 : 0.54) + 0.04 * Math.sin(n * 2.1 + ((now / 1000) % 1000) * 0.35);
        const near = 4.4 / (4.4 - R * Math.cos(th));
        pane.set([Math.sin(th), Math.cos(th), y, up ? 1 : 0], n * 4);
        spot.set([R * Math.sin(th) * near, y * near, 0.37 * near, 0.24 * near], n * 4);
      }
      gl.uniform4fv(U.uPane, pane);
      gl.uniform4fv(U.uSpot, spot);
    }
    gl.uniform1i(U.uA, i);
    gl.uniform1i(U.uB, last ? i : i + 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!section.classList.contains('is-live')) section.classList.add('is-live');
  };
  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near && !frame) frame = requestAnimationFrame(draw);
    if (!near) pics.forEach(pic => pic.film?.pause());
  });
  measure();
  io.observe(section);
  // Everything further down, once the opening is up and the page is quiet.
  const rest = () => { if (!gone && !saveData()) [1, 2, 4].forEach((n, k) => setTimeout(() => fetchPic(n), k * 350)); };
  if (document.readyState === 'complete') setTimeout(rest, 600);
  else window.addEventListener('load', () => setTimeout(rest, 600), { once: true });
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  const onMouse = (e: PointerEvent) => {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
    lamp = true;
  };
  if (finePointer()) window.addEventListener('pointermove', onMouse, { passive: true });
  return () => {
    near = false;
    gone = true;
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('pointermove', onMouse);
    pics.forEach(pic => { pic.film?.pause(); pic.film?.removeAttribute('src'); });
    section.classList.remove('is-live');
  };
}

function Reel({ link }: { link: LinkTo }) {
  const section = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [on, setOn] = React.useState(0);
  React.useEffect(() => {
    const el = section.current;
    if (!el || !stage.current || !canvas.current) return;
    const stop = !reducedMotion() && typeof ResizeObserver !== 'undefined' && CSS.supports('overflow', 'clip') ? run(el, stage.current, canvas.current, setOn) : null;
    if (!stop) el.classList.add('is-still');
    return stop ?? undefined;
  }, []);
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    if (el.classList.contains('is-still')) {
      el.querySelectorAll('.gold-scene')[i]?.scrollIntoView({ block: 'center' });
      return;
    }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (START[i] + (i ? 0.12 : 0)) * (stage.current?.clientHeight ?? 0) });
  };
  // Tabbing to a scene's link brings that scene up.
  const scene = (i: number) => ({
    className: 'gold-scene',
    'data-on': on === i || undefined,
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if ((e.target as HTMLElement).matches(':focus-visible') && on !== i) goTo(i);
    },
  });
  return (
    <section ref={section} className="gold-reel" data-spot="hero" aria-label="Golden Boy Productions" style={{ '--len': LENGTH } as Vars}>
      <div ref={stage} className="gold-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div {...scene(0)} data-first>
          <img className="gold-still" src={`${ART}still-robert.webp`} width={800} height={1201} alt="Robert Lazau in the light of a projector" />
          <h1><span>Robert Lazau makes films, photos and websites for the people who run Portland.</span></h1>
          <div className="gold-mark">
            <p aria-hidden="true"><span>Golden Boy</span></p>
            <a {...link('/contact')} className="gold-pill">
              Start a project <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
        {goldScenes.map((s, n) => (
          <div key={s.title} {...scene(n + 1)}>
            <img className="gold-still" src={`${ART}${s.still}`} width={1200} height={675} alt={s.alt} loading="lazy" />
            <h2><span>{s.title}</span></h2>
            <p><span>{s.text}</span></p>
            <a {...link(s.to)} className="gold-pill">
              {s.cta} <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        ))}
        <nav className="gold-steps" aria-label="What Robert makes">
          {goldScenes.map((s, n) => (
            <button key={s.title} type="button" data-step aria-current={on === n + 1 ? 'step' : undefined} onClick={() => goTo(n + 1)}>
              <i aria-hidden="true" />
              <span>{s.step}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

// ── The work: every job in one big paragraph, each name behind its own picture.
// With a mouse, the film plays beside the cursor. ───────────────────────────────
function Work({ link }: { link: LinkTo }) {
  const [job, setJob] = React.useState<JobPoster | null>(null);
  const pane = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let x = 0, y = 0, cx = 0, cy = 0, frame = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const tick = () => {
      cx += (x - cx) * 0.14;
      cy += (y - cy) * 0.14;
      if (pane.current) pane.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, []);
  return (
    <section id="work" className="gold-sec gold-work" data-spot="home-work" aria-labelledby="work-h" onPointerLeave={() => setJob(null)}>
      <h2 id="work-h">The work</h2>
      <ul>
        {wallWork.map(j => {
          const out = /^https?:/.test(j.to);
          const [first, ...rest] = j.title.split(' ');
          return (
            <li key={j.art} onPointerEnter={e => e.pointerType === 'mouse' && setJob(j)}>
              <a {...(out ? { href: j.to, target: '_blank', rel: 'noopener' } : link(j.to))}>
                <span className="gold-first"><img src={thumbOf(j)} alt="" width={420} height={280} loading="lazy" decoding="async" />{first}</span>
                {rest.length > 0 && ` ${rest.join(' ')}`}
                <span className="sr-only">: {j.meta}</span>
              </a>{' '}
            </li>
          );
        })}
      </ul>
      <div ref={pane} className="gold-pane" data-on={job ? true : undefined} aria-hidden="true">
        {job?.under && (job.clip ? <video key={job.art} src={`/home/wall/film-${job.under}.mp4`} poster={`/home/wall/film-${job.under}.webp`} autoPlay muted loop playsInline /> : <img key={job.art} src={`/home/wall/under-${job.under}.webp`} alt="" />)}
        {job && <p>{job.meta}</p>}
      </div>
      <a {...link('/work')} className="gold-link">See all the work</a>
    </section>
  );
}

// ── The People Who Run Portland: a drawing from 1857, and one new thing ─────
// The sweeper comes in as drawn. Then his vest arrives, in the same dots as the gold.
function Sweeper() {
  const box = React.useRef<HTMLDivElement>(null);
  const cover = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const el = box.current, cv = cover.current, x = cv?.getContext('2d');
    if (!el || !cv || !x || reducedMotion()) return;
    el.dataset.wait = '';
    const vest = el.querySelectorAll('img')[1];
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      vest.decode().catch(() => {}).then(() => {
        const W = (cv.width = 792), H = (cv.height = 1070), C = 11, t0 = performance.now();
        const tick = (now: number) => {
          const t = (now - t0) / 1500;
          if (t >= 1) {
            delete el.dataset.wait; // the real picture takes over
            x.clearRect(0, 0, W, H);
            return;
          }
          x.clearRect(0, 0, W, H);
          x.save();
          x.beginPath();
          for (let cy = 180; cy < 800; cy += C)
            for (let cx = 160; cx < 600; cx += C) {
              const r = Math.min(1, Math.max(0, (t - 0.55 * ((800 - cy) / 620)) / 0.45)) * C * 0.75; // from the hem up
              if (r > 0.4) {
                x.moveTo(cx + r, cy);
                x.arc(cx, cy, r, 0, 6.2832);
              }
            }
          x.clip();
          x.drawImage(vest, 0, 0, W, H);
          x.restore();
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      });
    }, { threshold: 0.55 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      delete el.dataset.wait;
    };
  }, []);
  return (
    <div ref={box} className="gold-sweeper">
      <img src={`${ART}sweeper.webp`} width={792} height={1070} loading="lazy" alt="An 1857 drawing of a street sweeper with his shovel over his shoulder, wearing a hi-vis vest" />
      <img src={`${ART}vest.webp`} width={792} height={1070} loading="lazy" alt="" />
      <canvas ref={cover} aria-hidden="true" />
    </div>
  );
}

// ── Your turn: type a name and it turns gold ───────────────────────────────
// The letters are the input's own text. A black cover sits on top, and the dots
// are holes opening in it. The name stays in this field: nothing sends or saves it.
function YourTurn() {
  const [name, setName] = React.useState('');
  const input = React.useRef<HTMLInputElement>(null);
  const ruler = React.useRef<HTMLSpanElement>(null);
  const cover = React.useRef<HTMLCanvasElement>(null);
  const before = React.useRef('');
  React.useEffect(() => {
    const el = input.current, r = ruler.current, cv = cover.current;
    if (!el || !r || !cv) return;
    const wide = (t: string) => {
      r.textContent = t;
      return r.offsetWidth / 100; // in ems
    };
    const fit = () => {
      const room = el.clientWidth, px = Math.min(room / (wide(name || el.placeholder) + 0.25), room * 0.2, window.innerHeight * 0.42);
      el.style.fontSize = `${px.toFixed(1)}px`;
      return px;
    };
    const px = fit();
    window.addEventListener('resize', fit);
    let same = 0;
    while (same < name.length && name[same] === before.current[same]) same++;
    const x = cv.getContext('2d'), added = name.length > before.current.length;
    before.current = name;
    let frame = 0;
    if (x && added && !reducedMotion()) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), W = el.clientWidth, H = el.clientHeight, C = Math.max(6, px / 26), from = Math.max(0, wide(name.slice(0, same)) * px - 2), to = Math.min(W, wide(name) * px + px * 0.1), t0 = performance.now();
      cv.width = W * dpr;
      cv.height = H * dpr;
      x.scale(dpr, dpr);
      const tick = (now: number) => {
        const t = (now - t0) / 620;
        x.clearRect(0, 0, W, H);
        if (t >= 1) return;
        x.fillStyle = '#000';
        x.beginPath();
        x.rect(from, 0, to - from, H);
        for (let cx = from + C / 2; cx < to + C; cx += C)
          for (let cy = C / 2; cy < H + C; cy += C) {
            const hole = Math.min(1, Math.max(0, (t - 0.4 * (1 - cy / H)) / 0.6)) * C * 0.75;
            if (hole > 0.3) {
              x.moveTo(cx + hole, cy);
              x.arc(cx, cy, hole, 0, 6.2832, true);
            }
          }
        x.fill('nonzero');
        frame = requestAnimationFrame(tick);
      };
      tick(t0);
    } else x?.clearRect(0, 0, cv.width, cv.height);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', fit);
    };
  }, [name]);
  return (
    <section id="your-turn" className="gold-sec gold-turn" data-spot="home-name" aria-labelledby="turn-h">
      <h2 id="turn-h">Your turn.</h2>
      <p>Everyone up there turned gold. Type your business name.</p>
      <div className="gold-name">
        <input ref={input} type="text" aria-label="Your business name" placeholder="Your business" maxLength={32} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
        <canvas ref={cover} aria-hidden="true" />
        <span ref={ruler} aria-hidden="true" />
      </div>
    </section>
  );
}

export function GoldHome({ link, children }: { link: LinkTo; children?: React.ReactNode }) {
  const packages = services.find(s => s.slug === 'web-design')?.packages ?? [];
  return (
    <div className="gold">
      <Reel link={link} />
      <div className="gold-sheet">
        <section id="about" className="gold-sec gold-about" data-spot="home-about" aria-label="About Robert">
          <p>{goldAbout}</p>
          <a {...link('/about')} className="gold-link">More about Robert</a>
        </section>
        <Work link={link} />
        {wallSoon.map(s => (
          <div key={s.art} className="gold-block">
          <section className="gold-sec gold-soon" data-spot="home-soon" aria-labelledby={`soon-${s.art}`}>
            <p>Coming in 2027</p>
            <h2 id={`soon-${s.art}`}>{s.title}</h2>
            <p>{s.about}</p>
            <a {...link(s.to)} className="gold-link">{s.ask}</a>
            <Sweeper />
            <p className="gold-credit">Street sweeper, Paris, about 1857. His name was not recorded.</p>
          </section>
          </div>
        ))}
        <section id="websites" className="gold-sec gold-prices" data-spot="home-websites" aria-labelledby="sites-h">
          <h2 id="sites-h">What a website costs</h2>
          <ul>
            {packages.map(pk => (
              <li key={pk.name}>
                <a {...link('/services/web-design#packages')}>
                  <span>{pk.name}</span>
                  <b>${pk.price.toLocaleString('en-US')}</b>
                  <span>{({ Starter: 'Up to 3 pages.', Standard: 'Most clients start here.', Signature: 'Adds a half-day shoot.' } as Record<string, string>)[pk.name]}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        {children}
      </div>
      <div className="gold-end">
        <YourTurn />
        <LastScene link={link} />
      </div>
    </div>
  );
}
