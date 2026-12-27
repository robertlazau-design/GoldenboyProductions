// The People Who Run Portland: a road flagger who stops you, turns his sign to SLOW and
// waves you by. (Before him it was a street sweeper from 1857; Robert asked for someone
// who makes sense in a hi-vis vest, Dec 27, 2026.)
//
// He was built and dressed in 3D, then filmed as two plain pictures stacked in one small
// clip: a clean grey drawing on top, flat color underneath. The crayon is drawn here, on
// the page, so the strokes stay sharp at any size and the clip stays small.
// Twelve drawings a second. Files and scripts: public/home/gold/flagger.*, scripts/gold/flagger/.
import React from 'react';
import { reducedMotion, saveData } from './effects';

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D tMan, tNoise; uniform vec2 uRes; uniform float uSeed; out vec4 o;
float tone(vec2 u, float l){ return textureLod(tMan, vec2(u.x, clamp(u.y, .004, .996) * .5), l).r; }
float grain(vec2 p){ return texture(tNoise, p / 256.).r; }
void main(){
  vec2 u = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes, p = u * vec2(950., 1070.);   // p: in the drawing's own units, so a stroke keeps its size on him
  vec3 c = texture(tMan, vec2(u.x, .5 + clamp(u.y, .002, .998) * .5)).rgb; float m = max(c.r, max(c.g, c.b)), a = smoothstep(.22, .55, m);
  if (a <= 0.) { o = vec4(0.); return; }
  float d = 1. - tone(u, 0.); vec2 e = vec2(6. / 950., 6. / 1070.);
  // the strokes run along the edges of the light, and slant where it's flat
  vec2 g = vec2(tone(u + vec2(e.x, 0.), 2.5) - tone(u - vec2(e.x, 0.), 2.5), tone(u + vec2(0., e.y), 2.5) - tone(u - vec2(0., e.y), 2.5));
  vec2 f = vec2(-g.y, g.x) / max(length(g), 1e-4); if (f.y > 0.) f = -f; f = normalize(mix(vec2(.42, -.91), f, smoothstep(.01, .10, length(g))));
  vec2 s = vec2(fract(uSeed * .371), fract(uSeed * .617)) * 256.; float lic = 0., w = 0.;
  for (int i = -6; i <= 6; i++) { float q = 1. - abs(float(i)) / 7.; lic += q * grain((p + f * float(i) * 1.9) * .62 + s); w += q; }
  float n = mix(clamp((lic / w - .5) * 2.7 + .5, 0., 1.), grain(p * 1.15 + s.yx), .42), ink = smoothstep(n - .20, n + .20, d * 1.30 - .13);
  vec3 paper = c / max(m, .001); paper = mix(paper, vec3(.965,.96,.945), smoothstep(.75, .95, min(c.r, min(c.g, c.b)))) * (1. - .22 * d);
  o = vec4(mix(paper, vec3(.085,.085,.09), ink * .95) * a, a);
}`;

export function draw(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('gold flagger:', gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n), res = U('uRes'), seed = U('uSeed');
  gl.uniform1i(U('tNoise'), 1);
  const noise = new Uint8Array(65536);
  for (let i = 0, r = 7; i < 65536; i++) noise[i] = ((r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) >> 16) & 255;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return (src: TexImageSource, n: number) => {
    const w = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)), h = Math.round((w * 1070) / 950);
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(res, w, h);
    gl.uniform1f(seed, 1 + (Math.floor(n / 2) % 4)); // a new set of strokes every second drawing: the line lives, but doesn't fizz
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function Flagger() {
  const box = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!el || !cv || reducedMotion() || saveData()) return;
    let paint: ReturnType<typeof draw> = null, frame = 0, last = -1, seen = false;
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' });
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    const tick = () => {
      frame = seen ? requestAnimationFrame(tick) : 0;
      // A browser can drop a play() asked for while the clip was still on its way: ask again.
      if (v.paused && v.readyState >= 3) v.play().catch(() => {});
      const n = Math.floor(v.currentTime * 12 + 0.01);
      if (v.readyState < 2 || v.seeking || n === last) return;
      last = n;
      paint?.(v, n);
      el.classList.add('is-live');
    };
    // Fetched a screen ahead, played only while he's in view.
    const soon = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      soon.disconnect();
      paint = draw(cv);
      if (paint) v.src = '/home/gold/flagger.mp4';
    }, { rootMargin: '100%' });
    const now = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) {
        v.play().catch(() => {});
        if (!frame) frame = requestAnimationFrame(tick);
      } else v.pause();
    }, { threshold: 0.15 });
    soon.observe(el);
    now.observe(el);
    return () => {
      seen = false;
      soon.disconnect();
      now.disconnect();
      cancelAnimationFrame(frame);
      v.pause();
      v.removeAttribute('src');
      el.classList.remove('is-live');
      setTimeout(() => { if (!cv.isConnected) cv.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); }, 200);
    };
  }, []);
  return (
    <div ref={box} className="gold-flagger">
      <img src="/home/gold/flagger.webp" width={950} height={1070} loading="lazy" decoding="async" alt="A drawing of a road flagger in a hard hat and a hi-vis vest, one hand up, holding a stop sign on a pole" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
