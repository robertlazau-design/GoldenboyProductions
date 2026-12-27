// The work, on one reel of film (homepage, "The work").
//
// Every job is a frame. Pull the film and it comes off the reel: the reel turns, the
// roll on it gets smaller, and whichever frame stops in the light plays. The reel is
// the Golden Boy sun star, whose six petals make its spokes. The idea is Kyree's
// camera case on kyreefilms.com: one real object with every job on it, and a label
// that tells you about the one you picked.
//
// The words and links are plain HTML: without WebGL2, without JavaScript or with
// reduce motion it's a strip of frames that scrolls sideways. Otherwise the canvas
// draws the film and the links sit on top of it, see-through, frame for frame.
// Pictures: public/cuts/r-*.webp, made by scripts/gold/cuts.py reel.
import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { carried, snap, warm, type From } from './carry';
import { frameOf, shots, wallWork } from './data';
import { reducedMotion, saveData } from './effects';
import type { LinkTo } from './pages';

const N = wallWork.length; // frames 0 to N-1 are jobs, frame N is "Yours next."
const PITCH = 1.16; // one frame to the next, in film heights
const IMG = [800, 500];

// Moving pictures for the frames that have one. The openings' files have a cutout under
// the picture (src/cut.tsx), so only their top half is shown.
const clipOf = (i: number) => {
  const j = wallWork[i];
  if (!j) return null;
  if (j.art === 'jerry') return { src: '/cuts/jerry.mp4', half: 0 };
  const s = j.slug ? shots[j.slug] : undefined;
  return s?.clip ? { src: `/cuts/${s.art}.mp4`, half: 1 } : null;
};

// ── Drawing ────────────────────────────────────────────────────────────────
// One camera for everything. The flat stretch of film lies on the screen itself
// (z = 0), so a pixel there is a pixel here, and the links line up with it.

const FILM_V = `#version 300 es
precision highp float;
in vec3 aPos, aNor; in vec2 aUV;
uniform vec2 uRes; uniform vec3 uCam;
out vec2 vUV; out vec3 vPos, vNor;
void main(){
  float w = (uCam.z - aPos.z) / uCam.z; vec2 s = (aPos.xy - uCam.xy) + uCam.xy * w;
  gl_Position = vec4(s.x * 2. / uRes.x - w, w - s.y * 2. / uRes.y, 0., w); vUV = aUV; vPos = aPos; vNor = aNor;
}`;
const FILM_F = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vUV; in vec3 vPos, vNor;
uniform vec3 uCam; uniform float uGate, uHot, uFilm, uMix, uHalf, uLamp; uniform sampler2DArray tArt; uniform sampler2D tFilm, tEdge;
out vec4 o;
const vec3 GOLD = vec3(.922,.710,.090);
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  float f = floor(vUV.x), x = vUV.x - f, v = vUV.y; vec2 m = vec2((x - .5) * ${PITCH.toFixed(3)}, v - .5);   // m: in film heights, from the middle of the frame
  vec2 k = vec2(${PITCH.toFixed(3)}, 1.); float px = min(.3, max(length(dFdx(vUV) * k), length(dFdy(vUV) * k)));
  float d = vUV.x - .5 - uGate, lit = smoothstep(.62, .40, abs(d));                       // the lamp is behind the gate
  // the film itself: dark, a little see-through, and it shines
  vec3 N = normalize(vNor), V = normalize(uCam - vPos); if (dot(N, V) < 0.) N = -N;
  float curl = sin(vUV.x * 2.1) * .035 + sin(vUV.x * 5.3 + 1.) * .012; N = normalize(N + vec3(curl, (v - .5) * .16, 0.));
  vec3 R = reflect(-V, N);
  float soft = smoothstep(.16, .0, abs(R.x * .8 + R.y * .5 + .36)) * .55 + smoothstep(.10, .0, abs(R.y + .58)) * .8 + pow(max(0., 1. - dot(N, V)), 4.) * .5;
  vec3 c = vec3(.074,.066,.055) + vec3(1.,.93,.80) * soft * .10;
  // the picture
  float im = box(m, vec2(.548, .343), .012), inside = smoothstep(px, -px, im);
  float i = f; if (inside > 0. && i >= -3. && i <= ${N}.) {
    vec2 u = vec2(m.x / 1.096 + .5, m.y / .686 + .5);
    float layer = i < 0. ? ${N + 4}. + i : i; vec3 pic = vec3(.03);
    vec2 gx = dFdx(vUV) , gy = dFdy(vUV); vec2 s = vec2(${(PITCH / 1.096).toFixed(4)}, ${(1 / 0.686).toFixed(4)});
    pic = textureGrad(tArt, vec3(u, layer), gx * s, gy * s).rgb;
    if (i == uFilm && uMix > 0.) { vec2 q = vec2(.05 + u.x * .9, u.y); if (uHalf > .5) q.y = clamp(q.y * .5, .001, .499); pic = mix(pic, texture(tFilm, q).rgb, uMix); }
    bool gold = i < 0. || i == ${N}.;
    float hot = step(abs(i - uHot), .1) * .20;
    float b = mix((gold ? .55 : .40) + hot, 1., lit * uLamp);
    vec3 p2 = mix(vec3(dot(pic, vec3(.3,.6,.1))) * vec3(1.,.95,.86), pic, mix(.62, 1., max(lit * uLamp, hot * 3.)));
    c = mix(c, p2 * b + vec3(1.,.94,.82) * soft * .05, inside);
  }
  // what's printed along the edges
  vec2 e = vec2(x, (v < .5 ? v : 1. - v));
  if (v > .955 && f >= 0. && f < ${N}.) { float t = textureGrad(tEdge, vec2(x, (f + clamp((v - .955) / .040, 0., 1.)) / ${N}.), dFdx(vUV), dFdy(vUV) * ${(25 / 1).toFixed(1)} / ${N}.).r; c = mix(c, GOLD * mix(.62, 1., lit), t * smoothstep(.006, .002, px)); }
  // the holes: whatever is behind the film, which at the gate is the lamp
  vec2 h = vec2((fract(x * 8.) - .5) * ${(PITCH / 8).toFixed(4)}, abs(m.y) - .417); float ho = box(h, vec2(.0385, .0275), .011), hole = smoothstep(px * .8, -px * .8, ho);
  float rim = smoothstep(px * 1.6 + .004, 0., abs(ho)) * .10;
  float glow = exp(-d * d * 9.) * uLamp; vec3 behind = mix(vec3(.043,.043,.039), GOLD, smoothstep(.03, .62, glow));
  c = mix(c + rim * vec3(1.,.93,.8), behind, hole);
  float edge = smoothstep(0., px * 1.2, min(v, 1. - v)); c += smoothstep(.010, .0, min(v, 1. - v)) * vec3(.16,.14,.11);
  o = vec4(c * edge, edge);
}`;

const REEL_V = `#version 300 es
in vec2 aPos; uniform vec2 uRes; uniform vec4 uBox; out vec2 vP;
void main(){ vP = mix(uBox.xy, uBox.zw, aPos * .5 + .5); gl_Position = vec4(vP.x * 2. / uRes.x - 1., 1. - vP.y * 2. / uRes.y, 0., 1.); }`;
const REEL_F = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vP;
uniform vec3 uCam, uC, uAx; uniform float uR, uW, uTurn, uBlur, uRoll, uU, uWay; uniform int uPass; uniform sampler2DArray tArt;
out vec4 o;
const vec3 GOLD = vec3(.922,.710,.090);
const float PI = 3.14159265;
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
// a petal: two arcs meeting at both ends, from the hub to the rim
float petal(vec2 p, float a, float b, float w){ float l = (b - a) * .5; p.y -= (a + b) * .5; p = abs(p); float d = (l * l - w * w) / (2. * w); return (p.y - l) * d > p.x * l ? length(p - vec2(0., l)) : length(p + vec2(d, 0.)) - (d + w); }
float shape(vec2 q, float turn){                                     // the sun star, in reel radiuses
  float r = length(q), a = atan(q.x, q.y) + turn; a = mod(a + PI / 6., PI / 3.) - PI / 6.; vec2 s = r * vec2(sin(a), cos(a));
  float ring = abs(r - .945) - .055, hub = r - .165, d = petal(s, .06, .955, .128);
  return smin(smin(d, ring, .07), hub, .06);
}
vec3 metal(vec3 n, vec3 v, vec2 q, float tone){                      // spun aluminium: the shine follows the turning marks
  vec3 T = normalize(vec3(-q.y, q.x, 0.)); vec3 c = vec3(.030,.030,.029);
  vec3 L1 = normalize(vec3(.50 * uWay, -.62, .60)), L2 = normalize(vec3(-.75 * uWay, .30, .58)), L3 = normalize(vec3(.55 * uWay, .72, .42));
  vec3 H1 = normalize(L1 + v), H2 = normalize(L2 + v), H3 = normalize(L3 + v);
  float s1 = exp(-pow(dot(H1, T) / .17, 2.)) * pow(max(dot(n, H1), 0.), 5.), s2 = exp(-pow(dot(H2, T) / .12, 2.)) * pow(max(dot(n, H2), 0.), 6.), s3 = exp(-pow(dot(H3, T) / .10, 2.)) * pow(max(dot(n, H3), 0.), 6.);
  c += vec3(.94,.92,.88) * (.050 + .20 * max(dot(n, L1), 0.)) * tone;
  c += vec3(1.,.97,.91) * s1 * 1.05 * tone + vec3(.86,.90,.95) * s2 * .34 * tone + GOLD * s3 * .75 * tone;
  return c;
}
vec4 flange(vec3 ro, vec3 rd, float z, float th, bool front){
  // look through its thickness: the first slice that's solid is what you see
  float px = 1.1 * length(ro) / uCam.z / uR / max(.25, abs(rd.z));
  vec4 c = vec4(0.);
  float k0 = (z + th - ro.z) / rd.z; vec2 q0 = (ro + rd * k0).xy / uR;
  vec2 qb = (ro + rd * ((z - ro.z) / rd.z)).xy / uR; if (min(length(q0), length(qb)) > 1.03) return c;
  float d0 = shape(q0, uTurn), far = th / uR * length(rd.xy / rd.z) + px, spin = uBlur * length(q0) * .5;
  if (d0 > far + spin) return c;                                     // a hole, with no edge near enough to see
  int M = uBlur > .012 && abs(d0) < spin + px ? 5 : 1; float face = 0.;
  for (int i = 0; i < M; i++) { float t = uTurn + (M > 1 ? (float(i) / float(M - 1) - .5) * uBlur : 0.), d = M > 1 ? shape(q0, t) : d0; face += smoothstep(px, -px, d); } face /= float(M);
  float wall = 0., wd = 0.; vec2 wq = q0;
  if (face < 1.) for (int i = 1; i <= 6; i++) { float zz = z + th * (1. - float(i) / 6.); vec2 q = (ro + rd * ((zz - ro.z) / rd.z)).xy / uR; float d = shape(q, uTurn); if (d < px) { wall = smoothstep(px, -px, d); wq = q; wd = float(i) / 6.; if (wall > .5) break; } }
  if (face + wall <= 0.) return c;
  float e = .004; vec2 q = face > .5 ? q0 : wq; vec2 g = vec2(shape(q + vec2(e, 0.), uTurn) - shape(q - vec2(e, 0.), uTurn), shape(q + vec2(0., e), uTurn) - shape(q - vec2(0., e), uTurn)); g = g / max(length(g), 1e-4);
  vec3 v = -rd; float bev = smoothstep(-.020, -.002, d0);            // rounded edges catch the light
  vec3 n = normalize(vec3(g * bev * 1.15, 1.));
  float r = length(q0); float lines = hash(floor(r * 210.)) * .5 + hash(floor(r * 77.)) * .5;
  vec3 top = metal(n, v, q0, .84 + .26 * lines); top *= 1. - .55 * smoothstep(-.012, .0, d0) * (1. - bev * .6);
  float gr = abs(r - .905) - .004; top *= 1. - .35 * smoothstep(px, -px, gr);                                              // a turned groove inside the rim
  vec3 side = metal(normalize(vec3(g, .12)), v, wq, .8) * mix(.75, .22, wd);
  float a = max(face, wall); vec3 col = mix(side, top, face); if (!front) col *= .30;
  return vec4(col * a, a);
}
void main(){
  vec3 e1 = normalize(vec3(uAx.z, 0., -uAx.x)), e2 = vec3(0., 1., 0.), P = vec3(vP, 0.) - uCam, D = normalize(P), O = uCam - uC;
  vec3 ro = vec3(dot(O, e1), dot(O, e2), dot(O, uAx)), rd = vec3(dot(D, e1), dot(D, e2), dot(D, uAx)); float th = uR * .034;
  if (uPass == 1) { vec4 f = flange(ro, rd, uW, th, true);
    // the spindle: one gold cap
    vec2 q = (ro + rd * ((uW + th * 2.2 - ro.z) / rd.z)).xy / uR; float r = length(q), px = 1.1 * length(ro) / uCam.z / uR, a = smoothstep(px, -px, r - .058); float hx = smoothstep(px, -px, max(abs(q.x), abs(q.y)) - .019);
    vec3 g = GOLD * mix(.72, 1.06, smoothstep(.06, -.06, q.y + q.x * .6)) * (1. - .75 * hx) * mix(.6, 1., smoothstep(.058, .050, r)); f = mix(f, vec4(g, 1.), a); o = f; return; }
  vec4 c = vec4(0.);
  // the roll of film between the two sides
  float roll = uRoll / uR, k = (uW - 2. - ro.z) / rd.z; vec2 q = (ro + rd * k).xy / uR; float r = length(q), px = 1.1 * length(ro) / uCam.z / uR / max(.25, abs(rd.z));
  float in_ = smoothstep(px, -px, r - roll); if (in_ < 1.) c = flange(ro, rd, -uW - th, th, false);   // the far side, where the roll doesn't hide it
  float A = dot(rd.xy, rd.xy), B = dot(ro.xy, rd.xy), C2 = dot(ro.xy, ro.xy) - uRoll * uRoll, h = B * B - A * C2;
  if (r > roll && h > 0.) { float t = (-B - sqrt(h)) / A; vec3 p = ro + rd * t; if (t > 0. && abs(p.z) < uW - 2.) {
      vec3 n = vec3(p.xy / uRoll, 0.); float ang = atan(p.x, p.y) * uWay, u = uU + ang * uRoll, v = .5 - p.z / (uW * 2.);     // the outside turn: the next frames, wrapped around
      float s = pow(max(dot(n, normalize(vec3(-.5,-.62,.6))), 0.), 3.); vec3 f = vec3(.050,.045,.038) + vec3(1.,.95,.86) * s * .10;
      float y = abs(v - .5); f = mix(f, vec3(.012), smoothstep(.40, .41, y) * smoothstep(.45, .44, y) * step(.45, fract(u * 8. / uW))); f *= .55 + .45 * smoothstep(uW, uW * .3, abs(p.z));
      c = mix(c, vec4(f, 1.), smoothstep(px, 0., roll - r + px) * 1.); } }
  if (in_ > 0.) {
    float wrap = floor(r * 190.), l = hash(wrap) * .55 + hash(floor(r * 61.)) * .45; vec3 v = -rd, T = normalize(vec3(-q.y, q.x, 0.));
    vec3 H1 = normalize(normalize(vec3(.50 * uWay,-.62,.60)) + v), H3 = normalize(normalize(vec3(.55 * uWay,.72,.42)) + v);
    float s1 = exp(-pow(dot(H1, T) / .11, 2.)), s3 = exp(-pow(dot(H3, T) / .07, 2.));
    vec3 f = vec3(.020,.019,.017) + vec3(1.,.95,.86) * s1 * (.05 + .20 * l) + GOLD * s3 * (.02 + .15 * l);
    float sh = shape(q + vec2(.045, .060), uTurn), sh2 = shape(q, uTurn);                                                    // the spokes' shadow on it
    f *= mix(.16, 1., smoothstep(-.03, .055, sh)) * mix(.55, 1., smoothstep(.0, .05, sh2)); f *= smoothstep(roll, roll - .012, r) * .7 + .3;
    c = mix(c, vec4(f, 1.), in_);
  }
  o = c;
}`;

type Reel = { go: (i: number) => void; by: (n: number) => void; hand: (i: number) => From | null; stop: () => void };

// The frame that was in the light when someone left the page: that's where they come back to.
let left: number | null = null;

function run(stage: HTMLElement, canvas: HTMLCanvasElement, film: HTMLElement, onFrame: (i: number) => void): Reel | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl || gl.isContextLost()) return null;
  const build = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('spool:', gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) ?? []).map(s => gl.getShaderInfoLog(s)));
      return null;
    }
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
      const name = gl.getActiveUniform(p, i)!.name;
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const F = build(FILM_V, FILM_F), W = build(REEL_V, REEL_F);
  if (!F || !W) return null;

  // The strip of film: two rows of points along its path.
  const SEG = 260, strip = new Float32Array((SEG + 1) * 2 * 8), vao = gl.createVertexArray(), vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, strip.byteLength, gl.DYNAMIC_DRAW);
  ([['aPos', 3, 0], ['aNor', 3, 12], ['aUV', 2, 24]] as const).forEach(([n, size, at]) => {
    const l = gl.getAttribLocation(F.p, n);
    if (l < 0) return;
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, at);
  });
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ql = gl.getAttribLocation(W.p, 'aPos');
  gl.enableVertexAttribArray(ql);
  gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 0, 0);

  // Textures: every frame's picture in one stack, the moving one, and the edge print.
  const small = window.innerWidth < 760, [IW, IH] = small ? [512, 320] : IMG;
  const LAYERS = N + 4, aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const art = gl.createTexture(), clip = gl.createTexture(), edge = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, art);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(IW)) + 1, gl.RGBA8, IW, IH, LAYERS);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (aniso) gl.texParameteri(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  for (const [unit, t] of [[1, clip], [2, edge]] as const) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
  gl.useProgram(F.p);
  gl.uniform1i(F.u.tArt, 0);
  gl.uniform1i(F.u.tFilm, 1);
  gl.uniform1i(F.u.tEdge, 2);
  gl.useProgram(W.p);
  gl.uniform1i(W.u.tArt, 0);

  let gone = false, near = false, frame = 0, all = true; // all: draw everything, not just the frame that's playing
  const wake = (only = false) => {
    if (!only) all = true;
    if (!frame && near && !gone) frame = requestAnimationFrame(draw);
  };
  const layer = (i: number, src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, IW, IH, 1, gl.RGBA, gl.UNSIGNED_BYTE, src);
    clearTimeout(mips);
    mips = window.setTimeout(() => {
      if (gone) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      wake();
    }, 30);
  };
  let mips = 0;
  // The leader (3, 2, 1), the empty frame at the end, and the print along the edge.
  const print = () => {
    if (gone) return;
    const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
    if (!x) return;
    const type = (weight: number, px: number, track: number) => {
      x.font = `${weight} ${px}px "Golden Boy Gothic"`;
      if ('letterSpacing' in x) x.letterSpacing = `${(track * px).toFixed(1)}px`;
    };
    cv.width = IW;
    cv.height = IH;
    ['', '3', '2', '1'].forEach((n, i) => {
      x.fillStyle = '#ebb517';
      x.fillRect(0, 0, IW, IH);
      x.fillStyle = x.strokeStyle = '#191a17';
      if (n) {
        // an academy leader: cross hairs and two circles
        x.lineWidth = IW / 320;
        x.beginPath();
        x.moveTo(0, IH / 2);
        x.lineTo(IW, IH / 2);
        x.moveTo(IW / 2, 0);
        x.lineTo(IW / 2, IH);
        for (const r of [0.43, 0.37]) {
          x.moveTo(IW / 2 + IH * r, IH / 2);
          x.arc(IW / 2, IH / 2, IH * r, 0, 6.2832);
        }
        x.stroke();
        type(400, IH * 0.66, -0.05);
        const m = x.measureText(n);
        x.fillStyle = '#ebb517';
        x.fillRect(IW / 2 - m.width / 2 - 6, IH * 0.22, m.width + 12, IH * 0.56);
        x.fillStyle = '#191a17';
        x.fillText(n, IW / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, IH / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      } else {
        type(400, IW * 0.2, -0.06);
        x.fillText('Yours next.', IW * 0.045, IH * 0.9);
      }
      layer(N + i, cv);
    });
    cv.width = 1024;
    cv.height = 32 * N;
    x.fillStyle = '#000';
    x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#fff';
    type(500, 27, 0.09);
    x.textBaseline = 'middle';
    wallWork.forEach((j, i) => {
      x.fillText(String(i + 1), 34, 32 * i + 17);
      x.fillText(j.title.toUpperCase(), 104, 32 * i + 17);
      x.fillText('GOLDEN BOY', 800, 32 * i + 17);
    });
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cv);
    wake();
  };
  Promise.all([document.fonts.load('400 100px "Golden Boy Gothic"'), document.fonts.load('500 30px "Golden Boy Gothic"')]).then(print, print);
  let asked = false;
  const fetchArt = async () => {
    if (asked) return;
    asked = true;
    for (let i = 0; i < N && !gone; i++) {
      const src = frameOf(wallWork[i]);
      try {
        const blob = await (await fetch(src)).blob();
        const bmp = await createImageBitmap(blob, { resizeWidth: IW, resizeHeight: IH, resizeQuality: 'high' });
        if (gone) return;
        layer(i, bmp);
        bmp.close();
      } catch {
        const img = new Image();
        img.src = src;
        await img.decode().catch(() => {});
        const cv = document.createElement('canvas');
        cv.width = IW;
        cv.height = IH;
        cv.getContext('2d')?.drawImage(img, 0, 0, IW, IH);
        if (!gone) layer(i, cv);
      }
    }
  };

  // ── Where things are ──
  let w = 0, h = 0, dpr = 1, H = 0, pitch = 0, gate = 0, mid = 0, join = 0, tall = false;
  let cam = [0, 0, 0], C = [0, 0, 0], ax = [0, 0, 1], R = 0, half = 0, full = 0, core = 0, way = 1; // way: 1 the film leaves the reel to the left, -1 to the right
  const measure = () => {
    w = stage.clientWidth;
    h = stage.clientHeight;
    tall = w < h * 0.9;
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / Math.max(1, w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const box = film.getBoundingClientRect(), top = stage.getBoundingClientRect().top;
    H = box.height;
    mid = box.top - top + H / 2;
    pitch = H * PITCH;
    const pad = parseFloat(getComputedStyle(stage).paddingLeft) || 20;
    gate = tall ? w / 2 : pad + pitch * 0.72;
    join = gate + pitch * (tall ? 0.52 : 0.62);
    const over = mid - H / 2; // the room above the film
    cam = [w * 0.5, tall ? over * 0.62 : h * 0.3, w * (tall ? 2.4 : 1.15)];
    const far = tall ? -w * 1.5 : -w * 0.62, s = cam[2] / (cam[2] - far); // how small things are back at the reel
    const seen = tall ? Math.min(w * 0.3, over * 0.46) : Math.min(w * 0.215, h * 0.36); // the reel's radius on screen
    const at = tall ? [w - seen * 0.8, over * 0.5] : [w * 0.83, h * 0.4];
    R = seen / s;
    half = (H * 1.04) / 2;
    C = [cam[0] + (at[0] - cam[0]) / s, cam[1] + (at[1] - cam[1]) / s, far];
    way = tall ? -1 : 1;
    ax = [Math.sin(0.5) * way, 0, Math.cos(0.5)];
    full = R * 0.86;
    core = R * 0.24;
    film.style.setProperty('--pitch', `${pitch}px`);
    film.style.setProperty('--gate', `${gate - pitch / 2}px`);
    stage.style.setProperty('--join', `${join}px`);
    film.parentElement!.style.width = tall ? '' : `${join}px`;
    wake();
  };

  // How big the roll is with p frames off it, and how far the reel has turned.
  const LEN = N + 3.2; // frames on the reel at the start
  const rollAt = (p: number) => Math.sqrt(Math.max(core * core, full * full - ((full * full - core * core) * Math.min(LEN, Math.max(0, p + 3))) / LEN));
  const turnAt = (p: number) => {
    const k = (full * full - core * core) / LEN;
    return ((2 * pitch) / k) * (full - Math.sqrt(Math.max(core * core, full * full - k * Math.min(LEN, p + 3)))) + (p + 3 < 0 ? ((p + 3) * pitch) / full : 0);
  };

  let p = left ?? -3, target = p, v = 0, slack = 0, slackV = 0, last = 0, held = false, shown = -99, hot = -9, lamp = 0;
  const pts = new Float32Array(201 * 3), dist = new Float32Array(201);
  const path = () => {
    const r = rollAt(p), a = [C[0], C[1] + r, C[2]], b = [join, mid, 0];
    // Off the bottom of the roll, across its own axis, then round to the left.
    const t0 = [-ax[2] * way, 0, ax[0] * way], t1 = [-1, 0, 0], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m0 = L * (0.95 + slack * 0.35), m1 = L * (tall ? 1.1 : 1.35) * (1 + slack * 0.25), sag = slack * H * 0.9;
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2;
      for (let k = 0; k < 3; k++) pts[i * 3 + k] = h0 * a[k] + h1 * t0[k] * m0 + h2 * b[k] + h3 * t1[k] * m1;
      pts[i * 3 + 1] += Math.sin(Math.PI * t) ** 2 * sag;
      dist[i] = i ? dist[i - 1] + Math.hypot(pts[i * 3] - pts[i * 3 - 3], pts[i * 3 + 1] - pts[i * 3 - 2], pts[i * 3 + 2] - pts[i * 3 - 1]) : 0;
    }
    const all = dist[200];
    // Even steps along it, from the left edge of the screen to the roll.
    const FLAT = 24;
    let j = 200;
    for (let i = 0; i <= SEG; i++) {
      let x, y, z, tx, ty, tz, twist, u;
      if (i <= FLAT) {
        x = -40 + ((join + 40) * i) / FLAT;
        y = mid;
        z = 0;
        [tx, ty, tz] = [1, 0, 0];
        twist = 1;
        u = p + 0.5 + (x - gate) / pitch;
      } else {
        const s = (all * (i - FLAT)) / (SEG - FLAT), d = all - s; // s: from the join back to the roll
        while (j > 1 && dist[j - 1] > d) j--;
        const f = (d - dist[j - 1]) / Math.max(1e-4, dist[j] - dist[j - 1]), A = (j - 1) * 3, B = j * 3;
        x = pts[A] + (pts[B] - pts[A]) * f;
        y = pts[A + 1] + (pts[B + 1] - pts[A + 1]) * f;
        z = pts[A + 2] + (pts[B + 2] - pts[A + 2]) * f;
        const l = Math.hypot(pts[B] - pts[A], pts[B + 1] - pts[A + 1], pts[B + 2] - pts[A + 2]) || 1;
        [tx, ty, tz] = [-(pts[B] - pts[A]) / l, -(pts[B + 1] - pts[A + 1]) / l, -(pts[B + 2] - pts[A + 2]) / l];
        const q = Math.min(1, Math.max(0, d / all));
        twist = q * q * q * (q * (q * 6 - 15) + 10);
        u = p + 0.5 + (join - gate) / pitch + s / pitch;
      }
      // Which way is up across the film: lying flat at the reel, standing at the gate.
      const c = Math.cos((twist * Math.PI) / 2), n = Math.sin((twist * Math.PI) / 2);
      let ux = -ax[0] * c, uy = -n, uz = -ax[2] * c;
      const dot = ux * tx + uy * ty + uz * tz;
      ux -= dot * tx;
      uy -= dot * ty;
      uz -= dot * tz;
      const ul = Math.hypot(ux, uy, uz) || 1;
      ux /= ul;
      uy /= ul;
      uz /= ul;
      const nx = ty * uz - tz * uy, ny = tz * ux - tx * uz, nz = tx * uy - ty * ux;
      for (let k = 0; k < 2; k++) {
        const o = ((SEG - i) * 2 + k) * 8, side = k ? -0.5 : 0.5; // from the reel forward, so what's in front is drawn last
        strip.set([x + ux * H * side, y + uy * H * side, z + uz * H * side, nx, ny, nz, u, k], o);
      }
    }
    return { r, u: p + 0.5 + (join - gate) / pitch + all / pitch };
  };

  // ── The frame in the light plays ──
  let video: HTMLVideoElement | null = null, playing = -1, mix = 0, fresh = false, wait = 0;
  const play = (i: number) => {
    if (playing === i) return;
    clearTimeout(wait);
    video?.pause();
    video = null;
    playing = i;
    mix = 0;
    const c = clipOf(i);
    if (!c || saveData()) return;
    wait = window.setTimeout(() => {
      if (gone || playing !== i) return;
      const el = document.createElement('video');
      Object.assign(el, { muted: true, loop: true, playsInline: true, preload: 'auto', src: c.src });
      el.setAttribute('muted', '');
      el.setAttribute('playsinline', '');
      video = el;
      const seen = () => {
        if (video !== el || gone) return;
        fresh = true;
        wake(true);
        el.requestVideoFrameCallback(seen);
      };
      if ('requestVideoFrameCallback' in el) el.requestVideoFrameCallback(seen);
      else (el as HTMLVideoElement).ontimeupdate = () => { fresh = true; wake(true); };
      if (near) el.play().catch(() => {});
    }, 180);
  };

  function draw(now: number) {
    frame = 0;
    const dt = Math.min(0.04, (now - (last || now - 16)) / 1000);
    last = now;
    const from = p;
    if (!held) {
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const d = dt / steps;
        v += (-95 * (p - target) - 17.5 * v) * d;
        p += v * d;
      }
      if (Math.abs(p - target) < 0.0006 && Math.abs(v) < 0.004) {
        p = target;
        v = 0;
      }
    } else if (dt > 0) v = v * 0.7 + 0.3 * ((p - lastP) / Math.max(dt, 0.008));
    lastP = p;
    // Pull hard and the loop goes tight; let go and it swings.
    const want = -Math.max(-0.5, Math.min(0.5, v * 0.05));
    slackV += (-60 * (slack - want) - 7 * slackV) * dt;
    slack += slackV * dt;
    lamp += ((now - born > 350 ? 1 : 0) - lamp) * Math.min(1, dt * 6);
    const i = Math.round(p);
    if (i !== shown && i >= 0 && Math.abs(v) < 4.5) { // the label waits until the film slows down
      shown = i;
      onFrame(Math.min(N, i));
    }
    play(!held && Math.abs(v) < 1.2 && Math.abs(p - i) < 0.12 ? i : playing === i ? i : -1);
    if (video && fresh && video.readyState >= 2) {
      fresh = false;
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      mix = 1; // a straight cut: every clip starts on the frame you're already looking at
    }
    film.style.transform = `translate3d(${(-p * pitch).toFixed(2)}px, 0, 0)`;

    const at = path(), whole = all;
    all = false;
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (whole) gl.disable(gl.SCISSOR_TEST);
    else {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.floor((gate - pitch / 2) * dpr), Math.floor((h - mid - H / 2) * dpr), Math.ceil(pitch * dpr), Math.ceil(H * dpr));
    }
    gl.clearColor(0.043, 0.043, 0.039, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const s = cam[2] / (cam[2] - C[2]), cx = cam[0] + (C[0] - cam[0]) * s, cy = cam[1] + (C[1] - cam[1]) * s, room = R * s * 1.3 + half * s;
    const wheel = (pass: number) => {
      gl.useProgram(W.p);
      gl.bindVertexArray(quad);
      gl.uniform2f(W.u.uRes, w, h);
      gl.uniform4f(W.u.uBox, cx - room, cy - room, cx + room, cy + room);
      gl.uniform3f(W.u.uCam, cam[0], cam[1], cam[2]);
      gl.uniform3f(W.u.uC, C[0], C[1], C[2]);
      gl.uniform3f(W.u.uAx, ax[0], ax[1], ax[2]);
      gl.uniform1f(W.u.uR, R);
      gl.uniform1f(W.u.uW, half);
      gl.uniform1f(W.u.uRoll, at.r);
      gl.uniform1f(W.u.uTurn, -way * turnAt(p));
      gl.uniform1f(W.u.uWay, way);
      gl.uniform1f(W.u.uBlur, Math.min(0.5, Math.abs(turnAt(p) - turnAt(from))));
      gl.uniform1f(W.u.uU, at.u * pitch);
      gl.uniform1i(W.u.uPass, pass);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    if (whole) wheel(0);
    gl.useProgram(F.p);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, strip);
    gl.uniform2f(F.u.uRes, w, h);
    gl.uniform3f(F.u.uCam, cam[0], cam[1], cam[2]);
    gl.uniform1f(F.u.uGate, p);
    gl.uniform1f(F.u.uHot, hot);
    gl.uniform1f(F.u.uLamp, lamp);
    gl.uniform1f(F.u.uFilm, playing);
    gl.uniform1f(F.u.uMix, mix);
    gl.uniform1f(F.u.uHalf, clipOf(playing)?.half ?? 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
    if (whole) wheel(1);
    if (!stage.classList.contains('is-live')) stage.classList.add('is-live');
    // Nothing moving: stop drawing until something does.
    if (held || p !== target || Math.abs(slack) > 0.002 || Math.abs(slackV) > 0.01 || lamp < 0.995) wake();
  }
  let lastP = p;
  const born = performance.now();

  // ── Your hands on it ──
  const go = (i: number) => {
    timers.forEach(clearTimeout);
    timers = [];
    target = Math.max(0, Math.min(N, i));
    wake();
  };
  const by = (n: number) => go(Math.round(Math.max(0, target)) + n);
  let timers: number[] = [], opened = left !== null;
  const open = () => {
    if (opened) return;
    opened = true;
    // 3, 2, 1: one frame at a time, the way a projector moves it.
    timers = [-2, -1, 0].map((t, k) => window.setTimeout(() => { target = t; wake(); }, 420 + k * 400));
  };
  let sx = 0, sy = 0, sp = 0, id = -1, moved = false, wheelStop = 0;
  const bend = (x: number) => (x < 0 ? x * 0.35 : x > N ? N + (x - N) * 0.35 : x);
  const down = (e: PointerEvent) => {
    if (e.button || !e.isPrimary || (e.target as HTMLElement).closest('button')) return;
    [sx, sy, sp, id, moved] = [e.clientX, e.clientY, p, e.pointerId, false];
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx;
    if (!held) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - sy)) return;
      held = moved = true;
      go(p);
      sx = e.clientX;
      sp = p;
      stage.setPointerCapture(id);
      stage.dataset.held = '';
      return;
    }
    p = bend(sp - (e.clientX - sx) / pitch);
    wake();
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    if (!held) return;
    held = false;
    delete stage.dataset.held;
    // It keeps going the way you threw it, and stops on a frame.
    go(Math.round(p + Math.max(-4, Math.min(4, v * 0.24))));
  };
  const click = (e: MouseEvent) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
      return;
    }
    // The frame in the light opens. Any other one comes to the light first, and a
    // click on the loop or on the reel pulls one more off it.
    const el = e.target as HTMLElement, li = el.closest<HTMLElement>('[data-i]');
    if (!li && !el.closest('a, button') && onReel(e)) by(1);
    if (li && e.detail && !e.metaKey && !e.ctrlKey && !e.shiftKey && +li.dataset.i! !== Math.round(target)) {
      e.preventDefault();
      e.stopPropagation();
      go(+li.dataset.i!);
    }
  };
  const onReel = (e: MouseEvent) => {
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = cam[2] / (cam[2] - C[2]);
    const X = cam[0] + (C[0] - cam[0]) * k, Y = cam[1] + (C[1] - cam[1]) * k;
    return Math.hypot(x - X, y - Y) < R * k || (x > join && Math.abs(y - mid) < H * 0.6);
  };
  const turn = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    timers.forEach(clearTimeout);
    target = Math.max(0, Math.min(N, target + e.deltaX / pitch));
    clearTimeout(wheelStop);
    wheelStop = window.setTimeout(() => go(Math.round(target)), 130);
    wake();
  };
  const over = (e: PointerEvent) => {
    const li = e.pointerType === 'mouse' ? (e.target as HTMLElement).closest<HTMLElement>('[data-i]') : null, i = li ? +li.dataset.i! : -9;
    if (i !== hot) {
      hot = i;
      wake();
    }
    warm(shots[wallWork[Math.round(target)]?.slug ?? '']); // close to a click: get its page's picture ready
  };
  const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => stage.addEventListener(t, f as EventListener, o);
  on('pointerdown', down);
  on('pointermove', move);
  on('pointerup', up);
  on('pointercancel', up);
  on('pointerover', over);
  on('pointerleave', over);
  on('click', click, { capture: true });
  on('wheel', turn, { passive: false });
  on('dragstart', e => e.preventDefault());

  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) fetchArt();
  }, { rootMargin: '120%' });
  const seen = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) {
      last = 0;
      wake();
      if (e.intersectionRatio > 0.45) open();
      video?.play().catch(() => {});
    } else video?.pause();
  }, { threshold: [0, 0.46] });
  io.observe(stage);
  seen.observe(stage);
  return {
    go,
    by,
    // Someone's opening frame i: where it is on screen, and its clip if that's playing.
    hand: i => {
      const j = wallWork[i];
      if (held || !j?.slug || Math.abs(p - i) > 0.4) return null;
      const r = stage.getBoundingClientRect(), bw = 1.096 * H, bh = 0.686 * H, box = { x: r.x + gate + (i - p) * pitch - bw / 2, y: r.y + mid - bh / 2, w: bw, h: bh };
      const clipped = playing === i && mix && clipOf(i)?.half ? video : null;
      if (clipped) video = null;
      // The frame shows the middle nine tenths of the picture.
      return { box, pic: { x: box.x - bw / 18, y: box.y, w: bw / 0.9, h: bh }, radius: 0.012 * H, film: clipped, first: clipped ? null : snap(film.querySelector<HTMLImageElement>(`[data-i="${i}"] img`), box) };
    },
    stop: () => {
      if (opened && !gone) left = Math.max(0, Math.min(N, Math.round(target)));
      gone = true;
      near = false;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      clearTimeout(wait);
      clearTimeout(mips);
      clearTimeout(wheelStop);
      io.disconnect();
      seen.disconnect();
      ro.disconnect();
      video?.pause();
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      stage.removeEventListener('pointerover', over);
      stage.removeEventListener('pointerleave', over);
      stage.removeEventListener('click', click, { capture: true });
      stage.removeEventListener('wheel', turn);
      stage.classList.remove('is-live');
      film.style.transform = film.parentElement!.style.width = '';
      setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); }, 200);
    },
  };
}

// ── The section ────────────────────────────────────────────────────────────

const isOut = (to: string) => /^https?:/.test(to);

export function Spool({ link }: { link: LinkTo }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const film = React.useRef<HTMLUListElement>(null);
  const reel = React.useRef<Reel | null>(null);
  const [cur, setCur] = React.useState(0);
  React.useEffect(() => {
    if (!stage.current || !canvas.current || !film.current || reducedMotion() || typeof ResizeObserver === 'undefined') return;
    stage.current.classList.add('is-reel');
    reel.current = run(stage.current, canvas.current, film.current, setCur);
    if (!reel.current) stage.current.classList.remove('is-reel');
    return () => {
      reel.current?.stop();
      reel.current = null;
    };
  }, []);
  const job = wallWork[cur];
  // A film's frame grows into its page (src/carry.ts).
  const to = (t: string, i: number) => (isOut(t) ? { href: t, target: '_blank', rel: 'noopener' } : carried(link(t), shots[wallWork[i].slug ?? ''], () => reel.current?.hand(i) ?? null));
  const cta = job ? { ...to(job.to, cur), text: job.cta, out: isOut(job.to) } : { ...link('/contact'), text: 'Start a project', out: false };
  // Arrow keys move the film; tabbing to a frame brings it to the light.
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, li = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (!d || !li || !reel.current) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(N, +li.dataset.i! + d));
    film.current?.querySelector<HTMLElement>(`[data-i="${i}"] a`)?.focus({ preventScroll: true });
  };
  const focus = (i: number) => (e: React.FocusEvent<HTMLElement>) => {
    if (!reel.current || !e.currentTarget.matches(':has(:focus-visible)')) return;
    reel.current.go(i);
    stage.current?.scrollIntoView({ block: 'nearest' });
  };
  return (
    <section id="work" className="spool" data-spot="home-work" aria-labelledby="work-h">
      <div ref={stage} className="spool-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <span className="spool-grab" data-cursor="Pull" aria-hidden="true" />
        <div className="spool-head">
          <h2 id="work-h">The work</h2>
          <p>{N} jobs on one reel. Pull the film to see more.</p>
        </div>
        <div className="spool-gate">
          <ul ref={film} className="spool-film" onKeyDown={keys}>
            {wallWork.map((j, i) => (
              <li key={j.art} data-i={i} style={{ '--i': i } as React.CSSProperties} data-now={cur === i || undefined} onFocus={focus(i)}>
                <a {...to(j.to, i)} draggable={false} data-cursor={cur === i ? j.cursor : 'Pull'}>
                  <img src={frameOf(j)} alt="" width={800} height={500} loading="lazy" decoding="async" draggable={false} />
                  <span><b>{j.title}</b><span className="sr-only">: </span><span>{j.meta}</span></span>
                </a>
              </li>
            ))}
            <li data-i={N} style={{ '--i': N } as React.CSSProperties} data-now={cur === N || undefined} onFocus={focus(N)}>
              <a {...link('/contact')} draggable={false} data-cursor={cur === N ? undefined : 'Pull'}>
                <span className="spool-yours" aria-hidden="true">Yours next.</span>
                <span><b>Start a project</b><span className="sr-only">: </span><span>A film, photos or a website</span></span>
              </a>
            </li>
          </ul>
        </div>
        <div className="spool-foot">
          {/* The label under the light. The frames' own links say the same thing to screen readers. */}
          <div className="spool-label" aria-hidden="true">
            <p key={cur} className="spool-name"><span>{job?.title ?? 'This frame is open.'}</span></p>
            <p key={`m${cur}`} className="spool-meta"><span>{job?.meta ?? 'A film, photos or a website. Yours goes here.'}</span></p>
          </div>
          <div className="spool-hands">
            <a {...{ href: cta.href, onClick: 'onClick' in cta ? cta.onClick : undefined, ...(cta.out ? { target: '_blank', rel: 'noopener' } : {}) }} className="gold-pill is-gold" tabIndex={-1} aria-hidden="true">
              {cta.text} {cta.out ? <ArrowUpRight size={20} aria-hidden="true" /> : <ArrowRight size={20} aria-hidden="true" />}
            </a>
            <button type="button" className="gold-pill is-round" onClick={() => reel.current?.by(-1)} disabled={cur === 0} aria-label="Wind back one frame"><ArrowLeft size={22} aria-hidden="true" /></button>
            <button type="button" className="gold-pill is-round" onClick={() => reel.current?.by(1)} disabled={cur === N} aria-label="Pull out the next frame"><ArrowRight size={22} aria-hidden="true" /></button>
            <a {...link('/work')} className="gold-link">See all the work</a>
          </div>
        </div>
      </div>
    </section>
  );
}
