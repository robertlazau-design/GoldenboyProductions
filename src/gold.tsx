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
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { goldAbout, goldPhotos, goldScenes, goldSites, services } from './data';
import { finePointer, reducedMotion, saveData, SUN_SOLID } from './effects';
import { LastScene } from './scene';
import { Spool } from './spool';
import { Town } from './town';
import type { LinkTo } from './pages';

const ART = '/home/gold/';
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

// Then, further down: the work on a reel of film, a name you type that turns gold,
// and a last scene set in Portland at whatever hour it is.

// The scroll, in screens: how long each scene holds, and how long a cut takes.
// The last scene holds for every website: STAY to look at one, FLIP to turn to the next.
const SITES = goldSites.length, STAY = 0.34, FLIP = 0.36;
const HOLD = [0.5, 0.85, 1, 0.3 + SITES * STAY + (SITES - 1) * FLIP];
const CUT = 0.9;
const LENGTH = HOLD.reduce((a, b) => a + b, 0) + CUT * (HOLD.length - 1);
const START = HOLD.map((_, i) => HOLD.slice(0, i).reduce((a, b) => a + b + CUT, 0));
// Each scene's slow push-in runs from the moment it starts to arrive until it has
// gone. One clock per scene: sharing one made the picture snap back at every takeover.
const push = (i: number, s: number) => {
  const from = i ? START[i] - CUT : 0, to = START[i] + HOLD[i] + (i < HOLD.length - 1 ? CUT : 0);
  return Math.min(1, Math.max(0, (s - from) / (to - from)));
};

// Which website is facing you, 0 to 5, this far into the last scene. It rests, then turns.
const siteAt = (into: number) => {
  const q = Math.max(0, into - 0.15) / (STAY + FLIP), i = Math.min(SITES - 1, Math.floor(q)), t = Math.min(1, Math.max(0, ((q - i) * (STAY + FLIP) - STAY) / FLIP));
  return i === SITES - 1 ? i : i + t * t * t * (t * (6 * t - 15) + 10);
};
const siteStart = (i: number) => START[3] + 0.15 + i * (STAY + FLIP) + STAY * 0.4;

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes, uMouse, uLamp; uniform float uDpr, uTime, uCut; uniform vec2 uPush; uniform int uA, uB; uniform vec4 uPane[9], uSpot[9], uPhone[6], uFlick;   // each film: sin, cos, height, upper ring; and where it falls on screen
uniform vec2 uAt; uniform float uPage[6]; uniform ivec3 uAB;
uniform vec4 uOpen; uniform vec3 uSun; uniform vec2 uOrbit;      // the opening: see opening()
uniform sampler2D tMan, tFilm, tPhoto, tPanes, tPhones, tWord, tPhotoB, tSmall, tShapes, tSun;
out vec4 o;
const vec3 DARK = vec3(.043,.043,.039), GOLD = vec3(.922,.710,.090);
float tall, tablet, films, before;                                       // tall: a phone. tablet: tall, but with room to spare. films, before: how much of a film is here, and of one in front of him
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
  const float D = 4.4; float R = mix(1.34, .98, tall) * uOrbit.x; vec3 O = vec3(0., 0., D), d = vec3(q, -D);
  float hot = uOpen.x > 0. ? max(exp(-max(uOpen.y, 0.) * 1.2) - .02, 0.) : 0.;   // lit by the blast
  vec4 back = vec4(0.), front = vec4(0.); float zb = -9., zf = -9.;
  for (int i = 0; i < 9; i++) {
    if (abs(q.x - uSpot[i].x) > uSpot[i].z || abs(q.y - uSpot[i].y) > uSpot[i].w) continue;
    float f = float(i), sn = uPane[i].x, cs = uPane[i].y, y = uPane[i].z, up = uPane[i].w; if (up > .5 && cs > .72) continue;  // nothing passes in front of his face
    vec3 C = vec3(R * sn, y, R * cs), n = vec3(sn, 0., cs); float dn = dot(d, n); if (abs(dn) < .12) continue;
    float k = dot(C - O, n) / dn; vec3 l = O + d * k - C; vec2 v = vec2(dot(l, vec3(cs, 0., -sn)), l.y);
    if (cs < 0.) v.x = -v.x;
    vec2 b = vec2(.31, .174) * uOrbit.y; float px = 1.2 / (unit * uDpr), e = box(v, b, .018 * uOrbit.y); float cover_ = smoothstep(px, -px, e) * (cs > .02 ? smoothstep(.30, .85, uOrbit.x) : 1.);
    if (cover_ <= 0.) continue;
    float turn = smoothstep(.10, .34, abs(dn) / D) * (1. - up * smoothstep(.30, .70, cs)); vec2 t = clamp(v / b * .5 + .5, .012, .988);
    vec3 pic = texture(tPanes, (vec2(f - 3. * floor(f / 3.), floor(f / 3.)) + t) / 3.).rgb;
    pic += smoothstep(-.006 - px, -.003, e) * .22;                      // the lit edge of the glass
    if (cs > .02) { if (C.z > zf) { zf = C.z; front = vec4(pic * mix(.62 + .34 * cs, 1.05, hot), cover_ * turn * .95); } }
    else if (C.z > zb) { zb = C.z; back = vec4(pic * mix(.30 + .16 * (1. + cs), 1., hot), cover_ * turn * .9); }
  }
  c = mix(c, back.rgb, back.a * (1. - m)); c = mix(c, front.rgb, front.a); before = front.a; films = max(front.a, back.a * (1. - m));
  return vec4(c, m);
}
// 3. The photos: one long strip you flick through. uAB: the two on screen, and which of them is nearer.
// uFlick: how far along we are, the smear of a fast flick, and whether each full-size photo is in yet.
vec2 onPhoto(vec2 p, float at){
  if (tall < .5) return cover(p, 16. / 9., .5, 1.01 + push(2) * .05);
  float h = uRes.y * mix(.64, .80, tablet) * (1.01 + push(2) * .04), w = h * 16. / 9.; return vec2((p.x - uRes.x * .5) / w + clamp(at, uRes.x * .5 / w, 1. - uRes.x * .5 / w), p.y / h);
}
vec2 cell(int i, vec2 u, vec2 px){ u = clamp(u, px, 1. - px); return (vec2(i % 4, i / 4) + u) / vec2(4., 3.); }
vec3 strip(vec2 p){
  float X = p.x + uFlick.x * (uRes.x + 14.), gap = abs(X - uRes.x - 7.);                // 14px of black between two photos
  bool first = X < uRes.x + 7.; vec2 u = onPhoto(vec2(first ? X : X - uRes.x - 14., p.y), first ? uAt.x : uAt.y), v = clamp(u, .001, .999);
  vec3 c = (first ? uFlick.z : uFlick.w) < .5 ? textureLod(tSmall, cell(first ? uAB.x : uAB.y, v, vec2(.004)), 0.).rgb : first ? textureLod(tPhoto, v, 0.).rgb : textureLod(tPhotoB, v, 0.).rgb;
  return c * smoothstep(6.5, 7.5, gap) * (tall > .5 ? smoothstep(1., .86, u.y) : 1.);
}
vec3 photo(vec2 p){
  if (uFlick.y < 2.) return strip(p);
  vec3 c = vec3(0.); float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  for (int i = 0; i < 12; i++) c += strip(p + vec2(((float(i) + j) / 12. - .5) * uFlick.y, 0.));
  return c / 12.;
}
// 4. The websites, on phones. The middle one faces you, the others wait turned away. uPhone: x, z, sin, cos.
vec4 phones(vec2 p, bool shape){
  float unit = uRes.y * mix(.455, mix(.258, .37, tablet), tall); vec2 q = (p - uRes * vec2(mix(.735 + .035 * smoothstep(1.55, 1.3, uRes.x / uRes.y), .5, tall), mix(.425, mix(.285, .39, tablet), tall))) / unit - uMouse * .02;
  vec3 c = DARK + vec3(.060,.052,.033) * exp(-dot(q, q) * .5);
  const float D = 5.; vec3 O = vec3(0., 0., D), d = vec3(q, -D); float m = 0., zn = -99.;
  for (int i = 0; i < 6; i++) {
    float cx = uPhone[i].x, cz = uPhone[i].y, sn = uPhone[i].z, cs = uPhone[i].w; if (cz < -8.) continue;
    float near_ = D / (D - cz); if (abs(q.x - cx * near_) > .47 * near_ || abs(q.y) > .95 * near_) continue;
    vec3 n = vec3(sn, 0., cs), C = vec3(cx, 0., cz); float k = dot(C - O, n) / dot(d, n); vec3 l = O + d * k - C;
    vec2 v = vec2(dot(l, vec3(cs, 0., -sn)), l.y), b = vec2(.375, .80); float px = 1.2 / (unit * uDpr), e = box(v, b, .085), a = smoothstep(px, -px, e * mix(cs, 1., .6));
    if (shape) { m = max(m, a); continue; }
    if (a <= 0. || cz < zn) continue;
    vec2 s = b - .018; float si = smoothstep(px, -px, box(v, s, .068)); vec2 t = clamp(v / s * .5 + .5, .003, .997);
    vec3 pic = textureLod(tPhones, vec2((float(i) + t.x) / 6., uPage[i] + t.y * .5), log2(max(1., 560. / (.714 * unit * uDpr * near_ * mix(cs, 1., .45))))).rgb;
    float turn = 1. - cs, away = clamp(-cz, 0., 1.6);
    pic *= (1. - .42 * away) * (1. - .25 * turn); pic += vec3(.9,.86,.74) * .35 * turn * (1. - turn) * smoothstep(.16, 0., abs(v.x + v.y * .3 + sn * 1.1 - .4 * sign(sn)));   // the light sliding over the glass as it turns
    zn = cz; c = mix(c, mix((vec3(.075) + smoothstep(-.010, -.002, e) * vec3(.46,.39,.26)) * (1. - .4 * away), pic, si), a); m = max(m, a);
  }
  return vec4(c, m);
}
vec4 scene(int i, vec2 p){
  if (i == 0) return man(p);
  if (i == 1) return stacked(tFilm, cover(p, 16. / 9., mix(.56, .575, tall), 1.03 + push(1) * .04));
  if (i == 2) return vec4(photo(p), 0.);
  return phones(p, false);
}
// Only the outline of whoever is on screen: one look at a cutout, not the whole scene
float shape(int i, vec2 p){
  if (i == 3) return phones(p, true).a;
  if (i == 0) {
    vec2 at, size; manAt(p, at, size); vec2 u = (p - at) / size; if (u.x < 0. || u.x > 1.436 || u.y > 1.) return 0.;
    return smoothstep(.1, .9, texture(tMan, vec2(clamp(u.x * 1200. / 1728., .002, .998), .5 + clamp(u.y, .002, .998) * .5)).r);
  }
  if (i == 2) {
    vec2 v = onPhoto(p + vec2((uFlick.x - float(uAB.z)) * uRes.x, 0.), uAB.z == 0 ? uAt.x : uAt.y);
    return v.y > .995 ? 0. : smoothstep(.2, .8, textureLod(tShapes, cell(uAB.z == 0 ? uAB.x : uAB.y, v, vec2(.0016, .0028)), 0.).r);
  }
  vec2 u = clamp(cover(p, 16. / 9., mix(.56, .575, tall), 1.03 + push(1) * .04), .002, .998); u.y = .5 + u.y * .5;
  return smoothstep(.1, .9, texture(tFilm, u).r);
}
// The next word, as wide as the screen (on a phone it runs through instead)
float word(vec2 p){
  float W = uRes.x * mix(.94, 2., tall), H = W * 900. / 2048., s = clamp((uCut - .18) / .64, 0., 1.);
  float x = mix((uRes.x - W) * .5 + (.5 - s) * uRes.x * .09, mix(uRes.x * .16, uRes.x * .84 - W, s), tall);
  vec2 u = (p - vec2(x, (uRes.y - H) * .5)) / vec2(W, H);
  return u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1. ? 0. : smoothstep(.25, .75, texture(tWord, u).r);
}
float hash(vec2 p);
// The opening, once a visit. The sun charges up behind his head, pulling light in, then it goes off and
// throws the films out to where they circle him. uOpen: charge 0 to 1, seconds since it went off (or -1),
// how far the light has been pulled in, how much of him we see. uSun: size, angle, brightness.
vec2 sunAt(){ return uRes * vec2(mix(.575, .47, tall), mix(.33, .336, tall)) - vec2(uRes.y * mix(.025, .018, tall), 0.); }
float sunMark(vec2 p){
  vec2 q = (p - sunAt()) / (uSun.x * uRes.y); float s = sin(uSun.y), c = cos(uSun.y); q = vec2(c * q.x + s * q.y, c * q.y - s * q.x);
  return max(abs(q.x), abs(q.y)) > 1. ? 0. : smoothstep(.35, .65, texture(tSun, q * .5 + .5).r);
}
vec3 opening(vec2 p){
  float k = uOpen.x, b = uOpen.y, C = mix(9., 7., tall), H = uRes.y; vec2 C0 = sunAt(), id = floor(p / C), mid = (id + .5) * C, v = (mid - C0) / H; float r = length(p - mid) / C, w = .8 / (C * uDpr), R = length(v), A = atan(v.y, v.x) / 6.28318 + .5;
  #define SPOT(x) (smoothstep(x + w, x - w, r) * step(.012, x))
  if (b < 0.) {
    float m = shape(0, p) * uOpen.w, L = k * .95 * exp(-R * R / (.05 + .16 * k * k)) * uSun.z;                     // the glow around it
    for (int i = 0; i < 2; i++) {                                                                                  // light running in from the edges, faster as it charges
      float n = 46. + 34. * float(i), sec = floor(A * n), h = hash(vec2(sec, 3. + float(i))), h2 = hash(vec2(sec, 9. + float(i))), ph = fract(R * (.8 + .5 * h) + uOpen.z * (.6 + .7 * h) + h * 7.);
      float across = abs(fract(A * n) - .5) * 2.;
      L += pow(1. - ph, 7.) * step(h2, .12 + .62 * k) * (.35 + .65 * k) * smoothstep(1., .35, across) * smoothstep(.10, .26, R);
    }
    vec3 c = DARK + GOLD * SPOT(.62 * clamp(L, 0., 1.)); c = mix(c, GOLD * (.85 + .20 * k), sunMark(p));
    // he stands in front of it: a black shape with a lit edge
    float e = 5.; vec2 up = normalize(p - C0 + .001); float edge = (shape(0, p + vec2(e, 0.)) + shape(0, p - vec2(e, 0.)) + shape(0, p + vec2(0., e)) + shape(0, p - vec2(0., e))) * .25, near_ = exp(-dot(p - C0, p - C0) / (H * H) * 3.5);
    vec3 him = min(man(p).rgb, .28) * (.03 + .10 * k * k) + GOLD * clamp((1. - edge) * 2.2, 0., 1.) * near_ * (.15 + 1.1 * k * k) * uSun.z;
    return mix(c, him, m);
  }
  vec2 jolt = vec2(sin(b * 71.), cos(b * 83.)) * 11. * exp(-b * 7.); float d = length((mid - C0) / H), dp = length((p - C0) / H);
  float front = b * 3.1, back = (b - .16) * 2.2, g = min(clamp((front - d) / .12, 0., 1.), clamp((d - back) / .24, 0., 1.));      // a ring of solid gold, dots on both edges
  vec3 c = man(p + jolt).rgb; float over = films, his = 1. - before; if (dp > back + .22) c = mix(DARK, c, over);     // the films fly out ahead of everything
  float gone = clamp((b - .42 - hash(id) * .16 - .22 * clamp(v.y + .3, 0., 1.)) / .42, 0., 1.);                    // he's solid gold, then the gold leaves him in dots
  if (gone < 1.) { float m = shape(0, p + jolt) * his * smoothstep(front - .10, front - .14, dp); c = mix(c, GOLD * (1.05 - .14 * p.y / H), gone <= 0. ? m : m * SPOT(.74 * (1. - gone))); }
  c = mix(c, GOLD * (1. + .25 * exp(-b * 5.)), (g >= 1. ? 1. : SPOT(.74 * g)) * (1. - over));
  // sparks
  vec2 q = (p - C0) / H; float a = atan(q.y, q.x) / 6.28318 + .5, ql = length(q);
  for (int i = 0; i < 3; i++) {
    float n = 26. + 17. * float(i), sec = floor(a * n), h = hash(vec2(sec, 21. + float(i))), far = (.45 + 1.5 * h) * (1. - exp(-b * 2.8)), size = (.004 + .009 * hash(vec2(sec, 5. + float(i)))) * clamp(1. - b / (.7 + .7 * h), 0., 1.);
    float th = ((sec + .5 + .5 * (h - .5)) / n - .5) * 6.28318; vec2 dir = vec2(cos(th), sin(th)), z = q - dir * far; float along = dot(z, dir), side = dot(z, vec2(-dir.y, dir.x));
    c = mix(c, GOLD * 1.1, smoothstep(size, size * .6, length(vec2(along / (1. + 5. * exp(-b * 3.)), side))) * step(.0008, size));
  }
  return mix(c, vec3(1., .93, .72), exp(-b * 17.) * (.30 + .70 * exp(-dp * dp * 1.6)));
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; tall = step(uRes.x, uRes.y * .9); tablet = tall * step(640., uRes.x);
  vec3 c;
  if (uOpen.x > 0.) c = opening(p);
  else if (uCut <= 0.) c = scene(uA, p).rgb;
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
  bool photos = (uCut > .5 ? uB : uA) == 2;
  vec2 v = p / uRes; float low = smoothstep(.50, 1., v.y);
  float quiet = uCut <= 0. ? 1. : max(1. - smoothstep(.02, .20, uCut), smoothstep(.72, .96, uCut));  // no words during a cut, so no shade either
  float words = smoothstep(.44, .80, v.y) * smoothstep(.94, .36, v.x), low_ = step(uRes.y, 520.);
  if (uA > 0 || uCut > .5) words = max(words, low_ * smoothstep(.0, .42, v.y) * smoothstep(1.05, .62, v.x) * .92);   // a phone on its side: the words take most of the screen
  if (uOpen.x > 0.) quiet *= smoothstep(.30, 1.1, uOpen.y);   // nor before the words are there
  c *= 1. - quiet * mix(max(.88 * words, (photos ? .72 : .30) * low), .92 * (photos && tablet < .5 ? smoothstep(.34, .56, v.y) : smoothstep(.44, .80, v.y)), tall);
  c *= 1. - .35 * smoothstep(.16, 0., v.y) * (uOpen.x > 0. ? smoothstep(.3, 1.1, uOpen.y) : 1.);
  o = vec4(c + (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 200., 1.);   // hides banding in the blacks
}`;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type On = { scene: (i: number) => void; photo: (i: number) => void; site: (i: number) => void };
function run(section: HTMLElement, stage: HTMLElement, canvas: HTMLCanvasElement, on: On) {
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
  for (const n of ['uRes', 'uMouse', 'uLamp', 'uDpr', 'uTime', 'uCut', 'uPush', 'uA', 'uB', 'uPane', 'uSpot', 'uPhone', 'uPage', 'uFlick', 'uAt', 'uAB', 'uOpen', 'uSun', 'uOrbit']) U[n] = gl.getUniformLocation(prog, n);

  // Six pictures. Two of them move: the clip takes over from its still. `unit`: the slot on the graphics chip.
  const small = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) < 1100;
  const size = small ? 900 : 1600;
  type Pic = { still: string; unit: number; clip?: string; asked: boolean; ready: boolean; film?: HTMLVideoElement; warm?: boolean; time: number; fresh?: boolean; at?: number };
  const pics: Pic[] = [
    { still: 'robert.webp', unit: 0, asked: false, ready: false, time: -1 },
    { still: `hayes-${size}.webp`, unit: 1, clip: `hayes-${size}.mp4`, asked: false, ready: false, time: -1 },
    { still: 'photos/small.webp', unit: 7, asked: false, ready: false, time: -1 },
    { still: 'panes.webp', unit: 3, clip: 'panes.mp4', asked: false, ready: false, time: -1 },
    { still: small ? 'phones-small.webp' : 'phones.webp', unit: 4, asked: false, ready: false, time: -1 },
    { still: 'photos/shapes.webp', unit: 8, asked: false, ready: false, time: -1 },
  ];
  ['tMan', 'tFilm', 'tPhoto', 'tPanes', 'tPhones', 'tWord', 'tPhotoB', 'tSmall', 'tShapes', 'tSun'].forEach((name, i) => {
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
    gl.activeTexture(gl.TEXTURE0 + pics[i].unit);
    if (i === 5) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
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
  const uses = [[0, 3], [1], [2, 5], [4]]; // which pictures each scene needs
  // Unpacked away from the page's own thread, so a big picture never holds up the scroll.
  const unpack = (url: string) => fetch(url).then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  const fetchPic = (i: number) => {
    const pic = pics[i];
    if (pic.asked) return;
    pic.asked = true;
    const put = (src: TexImageSource) => {
      if (pic.time < 0 && !pic.warm) upload(i, src);
      pic.ready = true;
    };
    unpack(ART + pic.still).then(b => whenStill(() => {
      put(b);
      b.close();
    }, i === 0 || i === 3)).catch(() => {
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

  // The full-size photos: the one on screen and its neighbors. The rest are dropped again,
  // and until one is in, its small copy stands in for it.
  const shots = goldPhotos.length, wrap = (i: number) => ((i % shots) + shots) % shots;
  const full = new Map<number, { tex: WebGLTexture | null; used: number }>();
  const wantPhoto = (n: number, now = false) => {
    const i = wrap(n), have = full.get(i);
    if (have) {
      have.used = performance.now();
      return have.tex;
    }
    const slot = { tex: null as WebGLTexture | null, used: performance.now() };
    full.set(i, slot);
    unpack(`${ART}photos/${goldPhotos[i].file}.webp`).then(b => whenStill(() => {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, (slot.tex = gl.createTexture()));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      b.close();
      if (full.size > 6) {
        const old = [...full].filter(([, s]) => s.tex).sort((a, b) => a[1].used - b[1].used)[0];
        gl.deleteTexture(old[1].tex);
        full.delete(old[0]);
      }
    }, now)).catch(() => {});
    return null;
  };
  // Flicking: `flick` is where the strip is, in photos, and `goal` where it's heading.
  let flick = 0, goal = 0, speed = 0, held = -1, heldAt = 0, startX = 0, startY = 0, took = false, hint = 0, smear = 0;
  const turnTo = (n: number) => {
    goal = n;
    hint = -1;
    on.photo(wrap(n));
    [n, n + 1, n - 1].forEach(k => wantPhoto(k));
  };
  const down = (e: PointerEvent) => {
    if (shown !== 2 || e.button || !e.isPrimary || (e.target as HTMLElement).closest('a, button')) return;
    [held, heldAt, startX, startY, took] = [e.pointerId, flick, e.clientX, e.clientY, false];
  };
  const drag = (e: PointerEvent) => {
    if (e.pointerId !== held) return;
    const dx = e.clientX - startX;
    if (!took) {
      if (Math.abs(dx) < 6 && Math.abs(e.clientY - startY) < 6) return;
      if (Math.abs(e.clientY - startY) > Math.abs(dx)) {
        held = -1;
        return;
      }
      took = true;
      hint = -1;
      stage.setPointerCapture(held);
      stage.dataset.held = '';
    }
    goal = heldAt - dx / w;
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== held) return;
    held = -1;
    delete stage.dataset.held;
    if (!took) {
      if (e.type === 'pointerup') turnTo(Math.round(goal) + (e.clientX < w * 0.3 ? -1 : 1)); // a tap: the next one, or the last one from the left side
      return;
    }
    const from = Math.round(heldAt), dx = heldAt - goal;
    turnTo(from + (Math.abs(dx) > 0.12 || Math.abs(speed) > 0.6 ? (dx || speed) < 0 ? 1 : -1 : 0));
  };
  // Sideways on a trackpad. One swipe is one photo, however long it coasts; a new push during the coast counts.
  let coast = 0, pushed = 0, before1 = 0, turned = 0;
  const wheel = (e: WheelEvent) => {
    if (shown !== 2 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const hard = Math.abs(e.deltaX);
    if (e.timeStamp - coast > 180 || (pushed === Infinity && e.timeStamp - turned > 260 && hard > 14 && hard > before1 * 1.7)) pushed = 0;
    coast = e.timeStamp;
    before1 = hard;
    if (pushed === Infinity) return;
    pushed += e.deltaX;
    if (Math.abs(pushed) > 40) {
      turnTo(Math.round(goal) + Math.sign(pushed));
      pushed = Infinity;
      turned = e.timeStamp;
    }
  };
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', drag);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', wheel, { passive: false });

  const pane = new Float32Array(36), spot = new Float32Array(36), phone = new Float32Array(24), page = new Float32Array(6);
  let site = -1;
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
  // ── The opening ──
  // It charges while the pictures load, for a second and a half at least, then goes off. Any key, tap or
  // scroll sets it off early. index.html decides if there is one (html.charge): first visit, on this page.
  const root = document.documentElement, CHARGE = 1550, OVER = 3.4;
  let charging = root.classList.contains('charge') && window.scrollY < 20, since = 0, blew = 0, sunTurn = 0, pull = 0, seen = 0;
  const endOpening = () => {
    charging = false;
    root.classList.remove('charge', 'charging', 'boom');
    root.classList.add('intro-seen');
    for (const e of ['wheel', 'pointerdown', 'keydown', 'touchmove']) window.removeEventListener(e, setOff);
  };
  const boom = (now: number) => {
    blew = now;
    root.classList.remove('charge', 'charging');
    root.classList.add('boom', 'intro-seen');
  };
  function setOff() {
    if (charging && !blew && since) since = Math.min(since, performance.now() - CHARGE);
  }
  if (charging) {
    for (const e of ['wheel', 'pointerdown', 'keydown', 'touchmove']) window.addEventListener(e, setOff, { passive: true });
    const cv = document.createElement('canvas'), x = cv.getContext('2d')!, k = 256 / 372;
    cv.width = cv.height = 512;
    x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#fff';
    x.setTransform(k, 0, 0, k, 256 - 380 * k, 256 - 373 * k);
    x.fill(new Path2D(SUN_SOLID));
    gl.activeTexture(gl.TEXTURE9);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cv);
  } else if (root.classList.contains('charge')) endOpening();
  gl.uniform2f(U.uOrbit, 1, 1);
  const spin0 = () => { // carry on from wherever the first paint's sun has turned to
    const el = document.querySelector('.intro-sun'), t = el && getComputedStyle(el).transform.match(/matrix\(([^,]+),([^,]+)/);
    return t ? Math.atan2(+t[2], +t[1]) : 0;
  };
  // Where everything is, this far in. Returns how far out the films are, how big, and how far they've spun.
  const opening = (now: number, step: number) => {
    if (!since) {
      since = now;
      sunTurn = spin0();
      root.classList.add('charging');
    }
    const ready = pics[0].ready && pics[3].ready, k = Math.min(1, (now - since) / CHARGE);
    if (!blew && k >= 1 && (ready || now - since > 5000)) boom(now);
    const b = blew ? (now - blew) / 1000 : -1;
    if (b > OVER) {
      endOpening();
      gl.uniform4f(U.uOpen, 0, -1, 0, 1);
      return [1, 1, 0];
    }
    seen = Math.min(1, seen + (pics[0].ready ? step / 0.45 : 0));
    pull += step * (0.35 + 2.4 * k * k);
    sunTurn += step * (0.9 + 11 * k * k * k);
    // It swells, trembles when it's full, and draws in for a tenth of a second before it goes.
    const swell = k * k * (3 - 2 * k), last = Math.max(0, (now - since - (CHARGE - 130)) / 130), full = Math.max(0, k - 0.7) / 0.3;
    const size = (0.13 + 0.215 * swell) * (1 + 0.018 * full * Math.sin(now / 17)) * (ready ? 1 - 0.42 * Math.min(1, last) ** 2 : 1);
    gl.uniform4f(U.uOpen, Math.max(0.001, k), b, pull, seen * seen * (3 - 2 * seen));
    gl.uniform3f(U.uSun, size, sunTurn, 0.9 + 0.1 * full * Math.sin(now / 23));
    if (b < 0) return [0, 0, 0];
    // The last part of the spin is taken off evenly, so there's no step when the opening hands over.
    return [1 - Math.exp(-2.4 * b) * Math.cos(6 * b), 0.2 + 0.8 * Math.min(1, b / 0.4) ** 0.7, -5.4 * (Math.exp(-2.1 * b) - Math.exp(-2.1 * OVER) * (b / OVER))];
  };

  let before_ = 0;
  let lastDraw = 0;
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
    const up_ = cut > 0.94 ? i + 1 : cut > 0.015 ? -1 : i; // the page's words leave before the big word arrives
    if (up_ !== shown) {
      shown = up_;
      if (up_ === 2) stage.dataset.cursor = 'Flick';
      else stage.removeAttribute('data-cursor');
      stage.dataset.scene = `${up_}`;
      window.dispatchEvent(new Event('gb:cursor')); // the word on the cursor changes even if the mouse is still
      on.scene(up_);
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
    // The strip of photos: under your finger it follows, let go it runs to the next one.
    if (i === 1 || i === 2) {
      const step = Math.min(0.05, (now - before_) / 1000), was = flick;
      if (hint >= 0 && shown === 2 && goal === 0) {          // once, a nudge: there's more to the right
        hint += step;
        flick = hint < 0.7 ? 0 : 0.075 * Math.sin(Math.PI * Math.min(1, (hint - 0.7) / 0.7)) ** 2;
        if (hint > 1.4) hint = -1;
      } else if (cut > 0 && i === 2) {
        goal = Math.round(goal);
        flick += (goal - flick) * (1 - Math.exp(-step * 26));
      } else {
        const rest = goal - flick, go = rest * (1 - Math.exp(-step * (held >= 0 ? 30 : 9.5)));
        flick += held >= 0 ? go : Math.sign(rest) * Math.min(Math.abs(rest), Math.max(Math.abs(go), step * 0.5)); // never crawls: it lands
      }
      if (Math.abs(goal - flick) < 0.0006) flick = goal;
      speed = step ? (flick - was) / step : speed;
      const fast = Math.abs(speed) > 1.1 && held < 0 ? Math.min(0.3, (Math.abs(speed) - 1.1) * 0.045) : 0;
      smear += (fast - smear) * 0.5;
      if (flick !== was) moved = now;
      const a = Math.floor(flick), part = flick - a, A = wantPhoto(a, i === 2), B = part > 0 || i === 2 ? wantPhoto(a + 1, part > 0) : null;
      if (i === 2 && part === 0) wantPhoto(a - 1);
      gl.activeTexture(gl.TEXTURE2);
      if (A) gl.bindTexture(gl.TEXTURE_2D, A);
      gl.activeTexture(gl.TEXTURE6);
      if (B) gl.bindTexture(gl.TEXTURE_2D, B);
      gl.uniform4f(U.uFlick, part, smear * w < 2 ? 0 : smear * w, A ? 1 : 0, B ? 1 : 0);
      gl.uniform2f(U.uAt, goldPhotos[wrap(a)].at, goldPhotos[wrap(a + 1)].at);
      gl.uniform3i(U.uAB, wrap(a), wrap(a + 1), part < 0.5 ? 0 : 1);
    }
    before_ = now;
    // The websites: the row moves sideways as you scroll, and each phone turns to face you in the middle.
    if (i >= 2) {
      const f = last ? siteAt(into) : 0, wide = w > h * 0.9;
      for (let n = 0; n < 6; n++) {
        const d = n - f, near1 = Math.min(1, Math.abs(d)), ease = near1 * near1 * (3 - 2 * near1), more = Math.max(0, Math.abs(d) - 1), side = Math.sign(d);
        const yaw = -side * (ease * 1.12 + more * 0.1);
        phone.set([side * (near1 * (wide ? 0.66 : 0.62) + more * 0.33), Math.abs(d) > 2.7 ? -9 : -ease * 0.85 - more * 0.4 + 0.25 * Math.sin(Math.PI * near1) * near1, Math.sin(yaw), Math.cos(yaw)], n * 4);
        // The page inside each phone scrolls with yours.
        const t = Math.min(1, Math.max(0, ((last ? into : 0) - 0.15 - n * (STAY + FLIP) + FLIP * 0.1) / (STAY + FLIP * 0.45)));
        page[n] = t * 0.4999;
      }
      gl.uniform4fv(U.uPhone, phone);
      gl.uniform1fv(U.uPage, page);
      if (last && Math.round(f) !== site) on.site((site = Math.round(f)));
    }
    let out = 1, big = 1, whirl = 0;
    if (charging) {
      if (i === 0 && cut === 0) {
        [out, big, whirl] = opening(now, Math.min(0.05, (now - lastDraw) / 1000));
        moved = now; // nothing else gets unpacked until it's over
      }
      else {
        endOpening();
        gl.uniform4f(U.uOpen, 0, -1, 0, 1);
      }
      gl.uniform2f(U.uOrbit, out, big);
    }
    lastDraw = now;
    if (!pics[0].ready && i === 0 && !charging) return;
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
      const tall = w <= h * 0.9, R = (tall ? 0.98 : 1.34) * out, spin = -0.35 + (now / 1000) * 0.07 + s * 0.9 + whirl;
      for (let n = 0; n < 9; n++) {
        const th = n * 0.6981 + spin, up = n % 3 === 1, high = (up ? -0.36 : n % 3 === 0 ? 0.45 : 0.54) + 0.04 * Math.sin(n * 2.1 + ((now / 1000) % 1000) * 0.35), y = high * out;
        const near = 4.4 / (4.4 - R * Math.cos(th));
        pane.set([Math.sin(th), Math.cos(th), y, up ? 1 : 0], n * 4);
        spot.set([R * Math.sin(th) * near, y * near, out ? 0.37 * near : -1, 0.24 * near], n * 4);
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
  const rest = () => { if (!gone && !saveData()) [1, 2, 5, 4].forEach((n, k) => setTimeout(() => fetchPic(n), k * 350)); };
  const later = charging ? 2800 : 600;
  if (document.readyState === 'complete') setTimeout(rest, later);
  else window.addEventListener('load', () => setTimeout(rest, later), { once: true });
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  const onMouse = (e: PointerEvent) => {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
    lamp = true;
  };
  if (finePointer()) window.addEventListener('pointermove', onMouse, { passive: true });
  const stop = () => {
    near = false;
    gone = true;
    if (charging) endOpening();
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('pointermove', onMouse);
    pics.forEach(pic => { pic.film?.pause(); pic.film?.removeAttribute('src'); });
    section.classList.remove('is-live');
    stage.removeEventListener('pointerdown', down);
    stage.removeEventListener('pointermove', drag);
    stage.removeEventListener('pointerup', up);
    stage.removeEventListener('pointercancel', up);
    stage.removeEventListener('wheel', wheel);
  };
  return { stop, flick: (by: number) => turnTo(Math.round(goal) + by) };
}

function Reel({ link }: { link: LinkTo }) {
  const section = React.useRef<HTMLElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [on, setOn] = React.useState(0);
  const [photo, setPhoto] = React.useState(0);
  const [site, setSite] = React.useState(0);
  const engine = React.useRef<ReturnType<typeof run>>(null);
  React.useEffect(() => {
    const el = section.current;
    if (!el || !stage.current || !canvas.current) return;
    engine.current = !reducedMotion() && typeof ResizeObserver !== 'undefined' && CSS.supports('overflow', 'clip') ? run(el, stage.current, canvas.current, { scene: setOn, photo: setPhoto, site: setSite }) : null;
    if (!engine.current) {
      el.classList.add('is-still');
      if (document.documentElement.classList.contains('charge')) document.documentElement.classList.replace('charge', 'intro-seen');
    }
    return engine.current?.stop;
  }, []);
  const goTo = (i: number, at = START[i] + (i ? 0.12 : 0), smooth = false) => {
    const el = section.current;
    if (!el) return;
    if (el.classList.contains('is-still')) {
      el.querySelectorAll('.gold-scene')[i]?.scrollIntoView({ block: 'center' });
      return;
    }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + at * (stage.current?.clientHeight ?? 0), behavior: smooth ? 'smooth' : undefined });
  };
  // Tabbing to a scene's link brings that scene up.
  const scene = (i: number) => ({
    className: 'gold-scene',
    'data-on': on === i || undefined,
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if ((e.target as HTMLElement).matches(':focus-visible') && on !== i) goTo(i);
    },
  });
  // The two arrows and the line between them: the photos here, the websites below.
  const hands = (what: string, i: number, many: number, step: (by: number) => void, ends: boolean, line: React.ReactNode, by = '') => (
    <div className="gold-hands" role="group" aria-label={what} data-cursor="" onKeyDown={e => {
      const way = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!way) return;
      e.preventDefault();
      step(way);
    }}>
      <button type="button" className="gold-pill is-round" aria-label={`Previous ${what === 'Photos' ? 'photo' : 'website'}`} disabled={ends && i === 0} onClick={() => step(-1)}><ArrowLeft size={22} aria-hidden="true" /></button>
      <div aria-live="polite" aria-atomic="true">
        <p key={i}>{line}</p>
        <p>{i + 1} of {many}{by}</p>
      </div>
      <button type="button" className="gold-pill is-round" aria-label={`Next ${what === 'Photos' ? 'photo' : 'website'}`} disabled={ends && i === many - 1} onClick={() => step(1)}><ArrowRight size={22} aria-hidden="true" /></button>
    </div>
  );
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
            {n === 0 && <img className="gold-still" src={`${ART}${s.still}`} width={1200} height={675} alt={s.alt} loading="lazy" />}
            {n === 1 && (
              <>
                <ul className="gold-strip" tabIndex={0} aria-label="Photos">
                  {goldPhotos.map(f => <li key={f.file}><img src={`${ART}photos/${f.file}.webp`} width={1600} height={900} alt={f.alt} loading="lazy" decoding="async" /></li>)}
                </ul>
                {hands('Photos', photo, goldPhotos.length, by => engine.current?.flick(by), false, <>{goldPhotos[photo].who}<span className="sr-only">: {goldPhotos[photo].alt}</span></>, ', by Grant Pauli')}
              </>
            )}
            {n === 2 && (
              <>
                <ul className="gold-strip is-sites" tabIndex={0} aria-label="Websites">
                  {goldSites.map(w => <li key={w.name}><a href={w.url} target="_blank" rel="noopener noreferrer"><img src={`/cuts/site-${w.art}.webp`} width={480} height={w.tall} alt="" loading="lazy" decoding="async" />{w.name}</a></li>)}
                </ul>
                {hands('Websites', site, goldSites.length, by => goTo(3, siteStart(Math.min(SITES - 1, Math.max(0, site + by))), true), true, <a href={goldSites[site].url} target="_blank" rel="noopener noreferrer" data-cursor="View">{goldSites[site].name}<span className="sr-only"> website</span></a>)}
              </>
            )}
            <h2><span>{s.title}</span></h2>
            <p><span>{s.text}</span></p>
            <a {...link(s.to)} className="gold-pill" data-cursor="">
              {s.cta} <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        ))}
        <nav className="gold-steps" aria-label="What Robert makes">
          {goldScenes.map((s, n) => (
            <button key={s.title} type="button" data-cursor="" data-step aria-current={on === n + 1 ? 'step' : undefined} onClick={() => goTo(n + 1)}>
              <i aria-hidden="true" />
              <span>{s.step}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

// ── Your turn: type a name and it turns gold ───────────────────────────────
// The letters are the input's own text. A black cover sits on top, and the dots
// are holes opening in it. The name stays in this field: nothing sends or saves it.
// `start`: a link to the contact form that takes the name along (src/App.tsx).
function YourTurn({ start, was = '' }: { start: Start; was?: string }) {
  const [name, setName] = React.useState(was);
  const who = name.trim();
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
      <p className="gold-go">
        {who.length > 1 && <a {...start(who)} className="gold-pill is-gold"><span>Start a project for {who}</span> <ArrowRight size={20} aria-hidden="true" /></a>}
      </p>
    </section>
  );
}

type Start = (business: string) => ReturnType<LinkTo>;

export function GoldHome({ link, start, was, children }: { link: LinkTo; start: Start; was?: string; children?: React.ReactNode }) {
  const packages = services.find(s => s.slug === 'web-design')?.packages ?? [];
  const video = services.find(s => s.start)?.start;
  return (
    <div className="gold">
      <Reel link={link} />
      <div className="gold-sheet">
        <section id="about" className="gold-sec gold-about" data-spot="home-about" aria-label="About Robert">
          <p>{goldAbout}</p>
          <a {...link('/about')} className="gold-link">More about Robert</a>
        </section>
        <Spool link={link} />
        <Town link={link} />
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
          {video && (
            <a {...link('/services/video-production#packages')} className="gold-video">
              <span>Video starts at</span>
              <b>${video.price.toLocaleString('en-US')}</b>
              <span>A half-day shoot, with a short film and photos.</span>
            </a>
          )}
        </section>
        {children}
      </div>
      <div className="gold-end">
        <YourTurn start={start} was={was} />
        <LastScene link={link} />
      </div>
    </div>
  );
}
