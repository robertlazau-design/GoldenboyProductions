// The frame you click goes with you. On the homepage's film reel, the Work page and
// anywhere else a film has a tile, a click darkens the page around that frame, and the
// frame grows until it is the opening shot of the film's own page (src/cut.tsx).
//
// On the reel it's the same clip as the opening, so the clip itself is handed over: it
// never stops playing. A tile shows another shot of the same film, so the frame cuts to
// the opening's shot just as it starts to grow.
//
// It's a layer on top of both pages, moved with transform and opacity only, so the new
// page can load under it without a stutter. Menu links and buttons still cut through
// gold. Reduce motion, or a picture that's slow to arrive: gold or no motion, as before.
import { reducedMotion } from './effects';
import type { Shot } from './cut';

export type Rect = { x: number; y: number; w: number; h: number };
export type From = {
  box: Rect; // the frame, on screen
  pic: Rect; // where the whole opening picture lies behind it: the frame is a window onto that
  radius?: number;
  film?: HTMLVideoElement | null; // the opening's clip, already playing here
  first?: HTMLCanvasElement | null; // what the frame shows now, if that's not the opening's shot
};
type Carry = {
  art: string;
  film: HTMLVideoElement | null;
  down: boolean; // and this layer has gone
  landed: Promise<void>; // it fills the screen, and the page under it is showing the same picture
  arrive: () => void; // the page says: my picture is up
  drop: () => void;
};
type Click = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; preventDefault: () => void };
type Link<E extends Click> = { href: string; onClick: (e: E) => void };

const AR = 16 / 9; // every opening picture
const DARK = 200, GROW = 620, LATE = 450; // ms: the page around it goes dark; the frame grows; how long to wait for a picture

// Where the opening picture ends up: the same sums as on() in cut.tsx.
export function lands(shot: Shot, W: number, H: number, push = 0): Rect {
  const tall = W <= H * 0.9, high = tall ? H * 0.66 : H, h = Math.max(W / AR, high) * (1.02 + 0.05 * push), w = h * AR;
  const half = (W * 0.5) / w, at = Math.min(1 - half, Math.max(half, (shot.at ?? [0.5, 0.5])[tall ? 1 : 0]));
  return { x: W * 0.5 - at * w, y: high * 0.5 - h * 0.5, w, h };
}
// The same picture, filling a frame of any shape.
export function fills(shot: Shot, b: Rect): Rect {
  const h = Math.max(b.h, b.w / AR), w = h * AR, half = (b.w * 0.5) / w, at = Math.min(1 - half, Math.max(half, (shot.at ?? [0.5, 0.5])[1]));
  return { x: b.x + b.w * 0.5 - at * w, y: b.y + (b.h - h) * 0.5, w, h };
}
// A still of what a frame shows right now. `on`: where the picture sits, if it's bigger than the frame.
export function snap(src: HTMLImageElement | HTMLVideoElement | null | undefined, box: Rect, on: Rect = box): HTMLCanvasElement | null {
  const sw = src instanceof HTMLVideoElement ? src.videoWidth : src?.naturalWidth, sh = src instanceof HTMLVideoElement ? src.videoHeight : src?.naturalHeight;
  if (!src || !sw || !sh || (src instanceof HTMLVideoElement && src.readyState < 2)) return null;
  const cv = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1), s = Math.max(on.w / sw, on.h / sh);
  cv.width = Math.round(box.w * k);
  cv.height = Math.round(box.h * k);
  cv.getContext('2d')?.drawImage(src, (on.x - box.x + (on.w - sw * s) / 2) * k, (on.y - box.y + (on.h - sh * s) / 2) * k, sw * s * k, sh * s * k);
  return cv;
}

// Someone's about to click: have the opening's pictures ready.
const warmed = new Set<string>();
export function warm(shot?: Shot) {
  if (!shot || warmed.has(shot.art) || reducedMotion()) return;
  warmed.add(shot.art);
  for (const f of ['', '-shape']) new Image().src = `/cuts/${shot.art}${f}.webp`;
}

let now: Carry | null = null;
export const carrying = (art?: string) => (now && now.art === art ? now : null);

// Link props for something with a frame in it. `from` says where the frame is, or null to go the usual way.
export function carried<E extends Click>(link: Link<E>, shot: Shot | undefined, from: () => From | null): Link<E> {
  return {
    ...link,
    onClick: e => {
      const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
      const f = shot && plain && !reducedMotion() && 'animate' in Element.prototype ? from() : null;
      if (!f || !shot) return link.onClick(e);
      e.preventDefault();
      start(f, shot, () => link.onClick(e));
    },
  };
}

// --ease-cut, as numbers: where a cubic-bezier(.76, 0, .24, 1) is at time x.
const ease = (x: number) => {
  let a = 0, b = 1, t = x;
  for (let i = 0; i < 22; i++) {
    t = (a + b) / 2;
    if (3 * (1 - t) * (1 - t) * t * 0.76 + 3 * (1 - t) * t * t * 0.24 + t * t * t < x) a = t;
    else b = t;
  }
  return 3 * (1 - t) * t * t + t * t * t;
};

function start(f: From, shot: Shot, leave: () => void) {
  now?.drop();
  const add = (cls: string, to: HTMLElement) => {
    const d = document.createElement('div');
    d.className = cls;
    to.append(d);
    return d;
  };
  const el = add('carry', document.querySelector('.site-header')?.parentElement ?? document.body), dark = add('carry-dark', el), box = add('carry-box', el), pic = add('carry-pic', box);
  el.setAttribute('aria-hidden', 'true');
  const still = new Image();
  still.src = `/cuts/${shot.art}.webp`;
  pic.append(still);
  if (f.film) {
    // The clip needs a moment to show up in its new place: until it does, the frame it was on covers it.
    const v = f.film, cover = document.createElement('canvas'), k = Math.min(1, (f.pic.w * Math.min(2, window.devicePixelRatio || 1)) / v.videoWidth);
    cover.width = Math.round(v.videoWidth * k);
    cover.height = Math.round((v.videoHeight / 2) * k);
    cover.getContext('2d')?.drawImage(v, 0, 0, v.videoWidth, v.videoHeight / 2, 0, 0, cover.width, cover.height);
    pic.append(v, cover);
    const off = () => window.setTimeout(() => cover.remove(), 50);
    if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(() => v.requestVideoFrameCallback(off));
    else window.setTimeout(off, 250);
  }
  if (f.first) box.append(f.first);
  const W = el.clientWidth, H = el.clientHeight, tall = W <= H * 0.9;

  let grown = false, up = false, down = false, gone = false, land = () => {};
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  const settle = () => {
    if (!grown || !up || gone || down) return;
    down = true;
    land();
    // Both pictures are in the same place, so all you see is the page's own shade and words coming up.
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).onfinish = () => {
      el.style.display = 'none';
      me.down = true;
    };
  };
  const me: Carry = {
    art: shot.art,
    film: f.film ?? null,
    down: false,
    landed: new Promise<void>(r => { land = r; }),
    arrive: () => {
      up = true;
      settle();
    },
    drop: () => {
      if (gone) return;
      gone = true;
      timers.forEach(clearTimeout);
      el.remove();
      me.film?.pause();
      me.film?.removeAttribute('src');
      if (now === me) now = null;
    },
  };
  now = me;

  const night = dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DARK, easing: 'ease-out', fill: 'forwards' });
  if (f.film?.paused) f.film.play().catch(() => {});

  // Both boxes, start to finish. The outer one is a little bigger than the screen at the
  // end, so its rounded corners finish out of sight. The inner one undoes the outer one's
  // stretch, so the picture never does.
  const grow = () => {
    const o = 28, end: Rect = { x: -o, y: -o, w: W + 2 * o, h: H + 2 * o }, to = lands(shot, W, H), r = f.radius ?? 0;
    Object.assign(box.style, { width: `${end.w}px`, height: `${end.h}px`, borderRadius: r ? `${(r * end.w) / f.box.w}px / ${(r * end.h) / f.box.h}px` : '' });
    Object.assign(pic.style, { width: `${to.w}px`, height: `${to.h}px` });
    const N = 48, outer: Keyframe[] = [], inner: Keyframe[] = [], mix = (a: Rect, b: Rect, e: number): Rect => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e });
    for (let i = 0; i <= N; i++) {
      const e = ease(i / N), b = mix(f.box, end, e), p = mix(f.pic, to, e), sx = b.w / end.w, sy = b.h / end.h;
      outer.push({ transform: `translate(${b.x}px, ${b.y}px) scale(${sx}, ${sy})` });
      inner.push({ transform: `translate(${(p.x - b.x) / sx}px, ${(p.y - b.y) / sy}px) scale(${p.w / to.w / sx}, ${p.h / to.h / sy})` });
    }
    const how: KeyframeAnimationOptions = { duration: GROW, fill: 'both' };
    pic.animate(inner, how);
    const full = () => {
      grown = true;
      settle();
    };
    box.animate(outer, how).onfinish = full;
    later(full, 2400);
    f.first?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.22 }, { opacity: 0, offset: 0.36 }, { opacity: 0 }], how);
    if (tall) add('carry-foot', el).animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], how);
  };
  // The page changes once it's dark around the frame.
  const go = (growing = true) => Promise.race([night.finished, new Promise(r => { window.setTimeout(r, 900); })]).then(() => { // 900: never let a click hang on an animation
    if (gone) return;
    el.style.pointerEvents = 'none';
    if (!growing) now = null; // too slow: the page arrives through gold instead
    leave();
    const lost = window.setTimeout(me.drop, growing ? 4000 : 60); // 4 seconds: nobody picked it up
    me.landed.then(() => clearTimeout(lost));
  });

  if (f.film) {
    grow();
    go();
    return;
  }
  Object.assign(box.style, { width: `${f.box.w}px`, height: `${f.box.h}px`, borderRadius: `${f.radius ?? 0}px`, transform: `translate(${f.box.x}px, ${f.box.y}px)` });
  let asked = false;
  const next = (ok: boolean) => {
    if (asked || gone) return;
    asked = true;
    if (ok) grow();
    go(ok);
  };
  still.decode().then(() => next(true), () => next(false));
  later(() => next(false), LATE);
}
