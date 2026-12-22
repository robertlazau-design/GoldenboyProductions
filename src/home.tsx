// The homepage, "The wall" (Dec 2026). Every job is a film poster pasted on a
// fence; lift one and the film plays under it, click it and the project opens.
// Robert picked this over "Through the O", and asked for the client to be the
// star: visitors put their own name on a poster, and the credits are theirs.
// Words, prices and files are in data.ts (wall*), styles under .wall in
// index.css, and the posters are printed by scripts/posters.
//
// Motion rules still hold: transform and opacity only, every bit of text is in
// the prerendered HTML, and with reduce motion the poster just steps aside for a
// still. Nothing under a poster downloads until it's lifted.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { business, replyPromise, services, wallAbout, wallCredits, wallDoor, wallFilms, wallFlyers, wallHero, wallSoon, type WallPoster } from './data';
import { reducedMotion, saveData } from './effects';
import type { LinkTo } from './pages';

const ART = '/home/wall/';
export type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

// ── The rolled-up sheet ────────────────────────────────────────────────────
// The poster cut into strips, each hinged to the one above. Turning every hinge
// a little rolls the whole sheet up like paper. The back of the paper is the
// same shape as the front (masked with it) and is lit as it turns.
const STRIPS = 12;
const TURN = 23; // degrees per hinge, after the first two strips
const paperBack = (i: number) => {
  const a = (Math.max(0, i - 1) * TURN * Math.PI) / 180;
  const v = Math.min(1, 0.52 + (a > 0.95 ? 0.48 * Math.max(0, Math.sin(a - 0.95)) ** 0.8 : 0));
  return `rgb(${Math.round(244 * v)} ${Math.round(235 * v)} ${Math.round(214 * v)})`;
};

function Roll({ src }: { src: string }) {
  let below: React.ReactNode = null;
  for (let i = STRIPS - 1; i >= 0; i--) {
    const at = `0 ${((i / (STRIPS - 1)) * 100).toFixed(3)}%`;
    const image = `url("${src}")`;
    below = (
      <span className="roll-strip" style={{ '--i': i } as Vars}>
        <span className="roll-front" style={{ backgroundImage: image, backgroundPosition: at }} />
        <span
          className="roll-back"
          style={{
            background: `linear-gradient(${paperBack(i)}, ${paperBack(i + 1)})`,
            WebkitMaskImage: image,
            maskImage: image,
            WebkitMaskPosition: at,
            maskPosition: at,
          }}
        />
        {below}
      </span>
    );
  }
  return (
    <span className="roll" aria-hidden="true">
      {below}
    </span>
  );
}

// ── A poster ───────────────────────────────────────────────────────────────
// Mouse: it lifts while you're on it, and a click opens the project.
// Touch: the first tap lifts it, the second opens the project.
// Keyboard: it lifts on focus, and Enter opens the project.
type Phase = 'flat' | 'ready' | 'up' | 'down';
export type Lift = { lift: () => void; drop: () => void };
let openByTouch: (() => void) | null = null;

export function Poster({
  poster,
  link,
  sizes,
  widths = [912, 480],
  className = '',
  eager = false,
  first = false,
  handle,
  onTouched,
}: {
  poster: WallPoster;
  link: LinkTo;
  sizes: string;
  widths?: [number, number];
  className?: string;
  eager?: boolean;
  first?: boolean; // the biggest picture on the first screen
  handle?: React.RefObject<Lift | null>;
  onTouched?: () => void;
}) {
  const [phase, setPhase] = React.useState<Phase>('flat');
  const [src, setSrc] = React.useState('');
  const root = React.useRef<HTMLElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  const film = React.useRef<HTMLVideoElement>(null);
  const timer = React.useRef(0);
  const touch = React.useRef(false);
  const [big, small] = widths;
  const file = (w: number) => `${ART}${poster.art}-${w}.webp`;
  const size = poster.art === 'golden' ? { width: 1092, height: 1592 } : { width: 912, height: 1322 };

  const drop = React.useCallback(() => {
    window.clearTimeout(timer.current);
    if (openByTouch === drop) openByTouch = null;
    film.current?.pause();
    if (reducedMotion()) {
      setPhase('flat');
      return;
    }
    setPhase(p => (p === 'flat' || p === 'ready' ? 'flat' : 'down'));
    timer.current = window.setTimeout(() => setPhase(p => (p === 'down' ? 'flat' : p)), 1150);
  }, []);
  const lift = React.useCallback(() => {
    if (!poster.under) return;
    window.clearTimeout(timer.current);
    setSrc(img.current?.currentSrc || img.current?.src || '');
    if (reducedMotion()) {
      setPhase('up');
      return;
    }
    // The strips go in first and land exactly over the poster; then they roll.
    setPhase(p => (p === 'flat' ? 'ready' : 'up'));
    if (!saveData()) film.current?.play().catch(() => {}); // caught on its way down
    timer.current = window.setTimeout(() => setPhase('up'), 50);
  }, [poster.under]);
  React.useImperativeHandle(handle, () => ({ lift, drop }), [lift, drop]);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = phase !== 'flat';
  React.useEffect(() => {
    const v = film.current;
    if (!open || !v || reducedMotion() || saveData()) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [open]);
  // A poster lifted by touch comes back down once it's off the screen.
  React.useEffect(() => {
    if (phase !== 'up' || !touch.current || !root.current || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) drop();
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, [phase, drop]);

  const outside = /^https?:/.test(poster.to);
  const to = poster.to.startsWith('#') ? { href: poster.to, onClick: undefined } : outside ? { href: poster.to, target: '_blank', rel: 'noopener', onClick: undefined } : link(poster.to);
  return (
    <figure ref={root} className={`poster is-${phase} ${className}`} style={{ '--ar': `${size.width} / ${size.height}` } as Vars}>
      <a
        {...to}
        className="poster-sheet"
        data-cursor={poster.cursor}
        aria-label={`${poster.title}. ${poster.meta}. ${poster.cta}`}
        onPointerDown={e => {
          touch.current = e.pointerType !== 'mouse';
        }}
        onPointerEnter={e => {
          if (e.pointerType !== 'mouse') return;
          touch.current = false;
          onTouched?.();
          lift();
        }}
        onPointerLeave={e => {
          if (e.pointerType === 'mouse') drop();
        }}
        onFocus={e => {
          if (!touch.current && e.currentTarget.matches(':focus-visible')) {
            onTouched?.();
            lift();
          }
        }}
        onBlur={() => {
          if (!touch.current) drop();
        }}
        onClick={e => {
          if (poster.under && touch.current && phase !== 'up') {
            e.preventDefault();
            onTouched?.();
            if (openByTouch !== drop) openByTouch?.();
            openByTouch = drop;
            lift();
            return;
          }
          to.onClick?.(e);
        }}
      >
        {open && (
          <span className="poster-under" aria-hidden="true">
            {poster.clip ? (
              <video ref={film} src={`${ART}film-${poster.under}.mp4`} poster={`${ART}film-${poster.under}.webp`} muted loop playsInline preload={reducedMotion() || saveData() ? 'none' : 'auto'} tabIndex={-1} />
            ) : (
              <img src={`${ART}under-${poster.under}.webp`} alt="" />
            )}
            <span className="poster-shade" />
            <span className="poster-cta">
              {poster.cta} <ArrowRight size={17} aria-hidden="true" />
            </span>
          </span>
        )}
        <img
          ref={img}
          className="poster-flat"
          src={file(small)}
          srcSet={`${file(small)} ${small}w, ${file(big)} ${big}w`}
          sizes={sizes}
          {...size}
          alt={`${poster.title}, a poster by Golden Boy Productions`}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
          decoding={first ? 'sync' : 'async'}
        />
        {open && src && !reducedMotion() && <Roll src={src} />}
      </a>
      <figcaption aria-hidden="true">
        <b>{poster.title}</b>
        {poster.meta}
      </figcaption>
    </figure>
  );
}

// ── "Now put yours up": the visitor's name on a poster ─────────────────────
// The name stays in the browser: it's never sent or saved (see the privacy page).
type Genre = {
  label: string;
  face: string;
  size: number; // button text, px
  art: string;
  ink: string[]; // line one, line two
  small: string; // the small print
  two: Array<[number, number]>; // two lines: [top, height] as shares of the sheet
  one: [number, number];
  stretch: number; // how tall the letters may be pulled
  width: number;
  tilt?: number;
  shadow?: string;
  front?: boolean; // part of the picture stands in front of the name
  foot?: React.CSSProperties; // where the small print goes, if not centered
  scene: string; // what the picture shows, for screen readers
};
// The pictures are public-domain museum pieces, not frames from anyone's film
// (scripts/posters/src/museum/SOURCES.md), printed by scripts/posters/genres.py.
const GENRES: Genre[] = [
  { label: 'Drama', face: 'Sprat Condensed', size: 28, art: 'drama', ink: ['#ffdcc4', '#ffdcc4'], small: '#ffdcc4', two: [[0.625, 0.115], [0.755, 0.09]], one: [0.65, 0.19], stretch: 1.9, width: 0.82, scene: 'an old man with wild white hair and a pencil behind his ear' },
  { label: 'Western', face: 'Savate', size: 24, art: 'western', ink: ['#fff0cf', '#fff0cf'], small: '#fff0cf', two: [[0.06, 0.1], [0.172, 0.088]], one: [0.07, 0.17], stretch: 1.9, width: 0.82, front: true, scene: 'a cowboy on a bucking horse, holding a coffee to go' },
  { label: 'Monster movie', face: 'Matemasie', size: 23, art: 'monster', ink: ['#ff4a12', '#ff4a12'], small: '#e3ff8a', two: [[0.06, 0.108], [0.177, 0.098]], one: [0.07, 0.19], stretch: 2, width: 0.8, tilt: -4, shadow: '.05em .055em 0 #230b4a', front: true, scene: 'a giant rhinoceros over a small downtown, with a traffic cone on its horn' },
  { label: 'Dark comedy', face: 'Exile', size: 26, art: 'comedy', ink: ['#160d1c', '#160d1c'], small: '#fff4dc', two: [[0.05, 0.104], [0.161, 0.106]], one: [0.055, 0.205], stretch: 2.7, width: 0.84, front: true, foot: { left: '49.5%', right: '7%', bottom: '5.4%', fontSize: '3.05cqw' }, scene: 'a skeleton waiting at a counter with a sign that says back in 5 minutes' },
  { label: 'Disaster', face: 'Barrio', size: 27, art: 'disaster', ink: ['#fff3d6', '#fff3d6'], small: '#fff3d6', two: [[0.065, 0.13], [0.205, 0.125]], one: [0.08, 0.2], stretch: 1.9, width: 0.82, foot: { left: '7%', right: '37%' }, scene: 'an erupting volcano behind a wet floor sign' },
];

// Two lines, as even as they can be.
const splitName = (name: string) => {
  const words = name.split(/\s+/);
  let best = [name];
  let longest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const n = Math.max(pair[0].length, pair[1].length);
    if (n < longest) {
      longest = n;
      best = pair;
    }
  }
  return best;
};

// Letter measurements at 1px. "Your Name" in the first typeface is measured
// ahead of time, so the poster is right before any JavaScript runs.
type Metrics = { w: number; asc: number; fa: number; fd: number };
const MEASURED: Record<string, Metrics> = {
  'Sprat Condensed|Your': { w: 2.366, asc: 0.7, fa: 1.02, fd: 0.33 },
  'Sprat Condensed|Name': { w: 2.795, asc: 0.7, fa: 1.02, fd: 0.33 },
};
let pen: CanvasRenderingContext2D | null = null;
const measure = (face: string, text: string, live: boolean): Metrics => {
  if (live) {
    pen ??= document.createElement('canvas').getContext('2d');
    if (pen) {
      pen.font = `100px "${face}"`;
      const m = pen.measureText(text);
      return {
        w: (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 100 || 1,
        asc: m.actualBoundingBoxAscent / 100 || 0.7,
        fa: m.fontBoundingBoxAscent / 100 || 0.8,
        fd: m.fontBoundingBoxDescent / 100 || 0.2,
      };
    }
  }
  return MEASURED[`${face}|${text}`] ?? { w: text.length * 0.5, asc: 0.7, fa: 0.8, fd: 0.2 };
};

// Where each line of the name goes, in cqw (hundredths of the sheet's width).
const SHEET = (100 * 1322) / 912;
const setName = (g: Genre, name: string, live: boolean) => {
  const lines = splitName(name);
  const slots = lines.length > 1 ? g.two : [g.one];
  return lines.map((text, i) => {
    const m = measure(g.face, text, live);
    const height = SHEET * slots[i][1];
    const size = Math.min((g.width * 100) / m.w, height / m.asc);
    const pull = Math.max(1, Math.min(g.stretch, height / (size * m.asc)));
    const base = size * (0.5 + (m.fa - m.fd) / 2); // the baseline, from the top of the line
    return { text, size, pull, base, top: SHEET * (slots[i][0] + slots[i][1]) - base, ink: g.ink[i] };
  });
};

function YourPoster({ name, setName: onName, link }: { name: string; setName: (v: string) => void; link: LinkTo }) {
  const [at, setAt] = React.useState(0);
  const [live, setLive] = React.useState(false); // fonts are in, measure for real
  const [, again] = React.useReducer((n: number) => n + 1, 0);
  const box = React.useRef<HTMLDivElement>(null);
  const g = GENRES[at];
  const shown = name.trim() || 'Your Name';

  // Bring in the five typefaces as the section gets close.
  React.useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined' || !document.fonts) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        GENRES.forEach(x =>
          document.fonts.load(`100px "${x.face}"`).then(() => {
            setLive(true);
            again();
          }),
        );
      },
      { rootMargin: '900px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const sheet = (n: string) => ({
    src: `${ART}${n}-480.webp`,
    srcSet: `${ART}${n}-480.webp 480w, ${ART}${n}-912.webp 912w`,
    sizes: '(max-width: 760px) 94vw, 46vw',
    width: 912,
    height: 1322,
    loading: 'lazy' as const,
  });
  // Fetch the other pictures once someone reaches for the form, so a change of
  // genre changes the picture and the name together.
  const warmed = React.useRef(false);
  const warm = () => {
    if (warmed.current || saveData()) return;
    warmed.current = true;
    GENRES.forEach(x =>
      [x.art, ...(x.front ? [`${x.art}-front`] : [])].forEach(n => {
        const { src, srcSet, sizes } = sheet(`genre-${n}`);
        Object.assign(new Image(), { sizes, srcset: srcSet, src });
      }),
    );
  };
  return (
    <div ref={box} className="yours">
      <div className="yours-sheet" role="img" aria-label={`A film poster: ${shown}, a ${g.label.toLowerCase()}. It shows ${g.scene}.`}>
        <img {...sheet(`genre-${g.art}`)} alt="" />
        {setName(g, shown, live).map((l, i) => (
          <span
            key={i}
            className="yours-line"
            style={{ top: `${l.top.toFixed(2)}cqw`, color: l.ink, fontFamily: `"${g.face}"`, transform: g.tilt ? `rotate(${g.tilt}deg)` : undefined }}
          >
            <span style={{ fontSize: `${l.size.toFixed(2)}cqw`, transform: `scaleY(${l.pull.toFixed(3)})`, transformOrigin: `50% ${l.base.toFixed(2)}cqw`, textShadow: g.shadow }}>
              {l.text}
            </span>
          </span>
        ))}
        {g.front && <img {...sheet(`genre-${g.art}-front`)} alt="" />}
        <span className="yours-small" style={{ color: g.small, ...g.foot }}>
          <span>
            <small>with</small> EVERYONE ON YOUR PAYROLL
          </span>
          <span>
            <small>based on</small> YOUR TRUE STORY <small>directed by</small> ROBERT LAZAU
          </span>
        </span>
        <img src={`${ART}creases-456.webp`} alt="" width={456} height={661} loading="lazy" />
      </div>
      <div className="yours-side">
        <h2 id="yours-h" className="painted text-[clamp(72px,8.9vw,146px)]">
          Now put yours up
        </h2>
        <div className="paper yours-slip" onPointerEnter={warm} onFocus={warm}>
          <label htmlFor="your-name" className="block font-medium">
            Your business, or just you
          </label>
          <input
            id="your-name"
            type="text"
            maxLength={26}
            value={name}
            onChange={e => onName(e.target.value)}
            placeholder="Type it here"
            autoComplete="off"
            spellCheck={false}
          />
          <div role="group" aria-label="Pick a kind of film" className="flex flex-wrap gap-2.5 mt-6">
            {GENRES.map((x, i) => (
              <button key={x.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)} style={{ fontFamily: `"${x.face}"`, fontSize: x.size }}>
                {x.label}
              </button>
            ))}
          </div>
          <p className="mt-6">
            Pictures from the Cleveland Museum of Art, the Library of Congress and the Wellcome Collection. Yours would have you in it.{' '}
            <a {...link('/contact')} className="font-medium underline underline-offset-4">
              Start yours
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── The credits, set full width ────────────────────────────────────────────
// Advance widths of League Gothic from space to ~, in thousandths of an em, so
// every line can be sized to the sheet in CSS with nothing to measure.
const ADVANCE =
  '154 177 260 614 306 500 423 151 274 274 331 518 151 217 157 352 354 240 363 352 351 342 342 307 340 342 177 177 517 517 517 343 426 389 364 358 372 327 301 363 380 188 212 375 295 484 395 358 352 358 357 338 332 368 362 512 374 358 316 263 387 263 538 591 500 320 304 299 320 301 234 345 314 161 168 304 161 471 309 299 304 304 237 300 232 309 293 437 301 301 296 336 174 336 603'
    .split(' ')
    .map(Number);
const advance = (text: string) => [...text].reduce((sum, ch) => sum + (ADVANCE[ch.charCodeAt(0) - 32] ?? 360), 0) / 1000;
const SMALL = 0.5; // the small words are half the size of the big ones

function CreditLine({ parts }: { parts: string[]; key?: React.Key }) {
  const words = parts.map((text, i) => ({ text, big: i % 2 === 1 })).filter(w => w.text);
  const fit = words.reduce((sum, w) => sum + advance(w.text) * (w.big ? 1 : SMALL), 0) + advance(' ') * (words.length - 1);
  return (
    <span className="credit" style={{ '--fit': fit.toFixed(3) } as Vars}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          {w.big ? w.text : <small>{w.text}</small>}
        </React.Fragment>
      ))}
    </span>
  );
}

function Credits({ name }: { name: string }) {
  const typed = name.trim();
  const fill = (lines: string[][], blank: string) =>
    lines.map(l => l.map(t => t.replace('{name}', (typed || blank).toUpperCase()).replace('{self}', typed ? 'ITSELF' : 'YOURSELF')));
  const wide = fill(wallCredits.wide, 'Your name');
  return (
    <div className="paper credits">
      <p className="sr-only">{wide.map(l => l.filter(Boolean).join(' ')).join('. ')}.</p>
      <div className="credits-wide" aria-hidden="true">
        {wide.map((l, i) => (
          <CreditLine key={i} parts={l} />
        ))}
      </div>
      <div className="credits-narrow" aria-hidden="true">
        {fill(wallCredits.narrow, 'Your name').map((l, i) => (
          <CreditLine key={i} parts={l} />
        ))}
      </div>
    </div>
  );
}

// ── Website prices as tear-off flyers ──────────────────────────────────────
export const PAPERS = ['#ffe45c', '#fff6e2', '#ff9fc0'];
// The phone tabs along the bottom of a flyer; `torn` lists the ones already taken.
// One real phone link per flyer; the other tabs are for show, and still dial.
export function PhoneTabs({ label, torn, tabs = 7 }: { label: string; torn: number[]; tabs?: number }) {
  return (
    <span className="flyer-tabs" style={{ '--tabs': tabs } as Vars}>
      {Array.from({ length: tabs }, (_, n) =>
        torn.includes(n) ? (
          <i key={n} />
        ) : (
          <a key={n} href={business.phoneHref} {...(n === 3 ? { 'aria-label': label } : { tabIndex: -1, 'aria-hidden': true })}>
            <span>{business.phoneBare}</span>
          </a>
        ),
      )}
    </span>
  );
}
function Flyers({ link }: { link: LinkTo }) {
  const packages = services.find(s => s.slug === 'web-design')?.packages ?? [];
  return (
    <ul className="flyers">
      {packages.map((pk, i) => {
        const f = wallFlyers[pk.name];
        if (!f) return null;
        return (
          <li key={pk.name} className="paper flyer" style={{ '--paper': PAPERS[i % PAPERS.length] } as Vars}>
            <a {...link('/services/web-design#packages')} className="flyer-body" data-cursor="View">
              <img src={f.site} alt={f.alt} loading="lazy" style={{ objectPosition: f.pos }} />
              <span className="flyer-price">${pk.price.toLocaleString('en-US')}</span>
              <span className="flyer-name">{pk.name}</span>
              <span className="block mt-2.5">{f.line}</span>
            </a>
            <PhoneTabs label={`Call ${business.phoneBare} about the ${pk.name} website`} torn={f.torn} />
          </li>
        );
      })}
    </ul>
  );
}

export function HomePage({ link, children }: { link: LinkTo; children?: React.ReactNode }) {
  const [name, setName] = React.useState('');
  const golden = React.useRef<Lift | null>(null);
  const touched = React.useRef(false);
  const timer = React.useRef(0);
  const onTouched = React.useCallback(() => {
    touched.current = true;
    window.clearTimeout(timer.current);
  }, []);
  // Another poster was picked: the middle one comes down if it was showing off.
  const onOther = React.useCallback(() => {
    onTouched();
    golden.current?.drop();
  }, [onTouched]);
  const show = React.useCallback(() => {
    golden.current?.lift();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => golden.current?.drop(), 3600);
  }, []);
  // Once per visit, the middle poster lifts by itself to show how it works.
  React.useEffect(() => {
    if (reducedMotion() || saveData()) return;
    const wait = document.documentElement.classList.contains('intro-seen') ? 1600 : 3000;
    timer.current = window.setTimeout(() => {
      if (!touched.current && window.scrollY < 200) show();
    }, wait);
    return () => window.clearTimeout(timer.current);
  }, [show]);

  const half = '(max-width: 760px) 48vw, ';
  return (
    <div className="wall">
      <section className="wall-hero" data-spot="hero" aria-label="Golden Boy Productions">
        <h1 className="snipe">Robert Lazau makes films, photos and websites for the people who run Portland.</h1>
        <Poster poster={wallHero.golden} link={link} className="hero-main" widths={[1092, 640]} sizes="(max-width: 760px) 98vw, 40vw" eager first handle={golden} onTouched={onTouched} />
        <Poster poster={wallHero.strain} link={link} className="hero-left" sizes={`${half}30vw`} eager onTouched={onOther} />
        <Poster poster={wallHero.jerry} link={link} className="hero-right" sizes={`${half}30vw`} eager onTouched={onOther} />
        <button type="button" className="sticker" onClick={() => { onTouched(); show(); }}>
          Lift a poster
        </button>
      </section>

      <section id="about" className="wall-sec wall-lead" data-spot="home-about" aria-labelledby="lead-h">
        <h2 id="lead-h" className="painted text-[clamp(54px,12.4vw,196px)]">
          Your name <br />
          above the title
        </h2>
        <div className="lead-text">
          <p>{wallAbout}</p>
          <p className="flex flex-wrap items-center gap-x-7 gap-y-4 mt-6">
            <a href="#yours" className="wall-btn">
              Put your poster up
            </a>
            <a {...link('/about')} className="wall-link">
              More about Robert
            </a>
          </p>
        </div>
      </section>

      <section id="work" className="wall-sec wall-films" data-spot="home-work" aria-labelledby="work-h">
        <h2 id="work-h" className="sr-only">
          The work
        </h2>
        {wallFilms.map(p => (
          <React.Fragment key={p.art}>
            <Poster poster={p} link={link} className={`film-${p.art}`} sizes={p.art === 'hayes' ? '(max-width: 760px) 96vw, 44vw' : `${half}40vw`} />
          </React.Fragment>
        ))}
        <p className="films-more">
          <a {...link('/work')} className="wall-link">
            See all the work
          </a>
          <a {...link('/services/video-production')} className="wall-link">
            Video production
          </a>
        </p>
      </section>

      <section id="coming-soon" className="wall-sec wall-gap wall-soon" data-spot="home-soon" aria-labelledby="soon-h">
        <div className="soon-side">
          <h2 id="soon-h" className="painted text-[clamp(84px,12.6vw,196px)]">
            Coming <br />
            soon
          </h2>
          {wallSoon.map(({ art, title, about, to, ask }) => (
            <div key={art} className="soon-note">
              <h3>{title}</h3>
              <p>{about}</p>
              <a {...link(to)} className="wall-link">
                {ask}
              </a>
            </div>
          ))}
        </div>
        <div className="soon-posters">
          {wallSoon.map(p => (
            <React.Fragment key={p.art}>
              <Poster poster={p} link={link} sizes="(max-width: 760px) 96vw, 46vw" />
            </React.Fragment>
          ))}
        </div>
      </section>

      <section id="yours" className="wall-sec wall-gap" data-spot="home-yours" aria-labelledby="yours-h">
        <YourPoster name={name} setName={setName} link={link} />
      </section>

      <section id="photos" className="wall-sec wall-gap wall-photos" data-spot="home-photos" aria-labelledby="photos-h">
        <Poster poster={wallDoor} link={link} className="photo-door" sizes="(max-width: 760px) 96vw, 42vw" />
        <div className="photo-side">
          <h2 id="photos-h" className="painted text-[clamp(84px,14vw,216px)]">
            Photos
          </h2>
          <p>
            One cabinet door at Royal Brand Woodworking, followed from the first cut to the finish. Photos by Grant Pauli. Book photos with a film day, or
            on their own.
          </p>
          <img src={`${ART}print-saw-640.webp`} srcSet={`${ART}print-saw-640.webp 640w, ${ART}print-saw-1232.webp 1232w`} sizes="(max-width: 760px) 100vw, 58vw" width={1232} height={852} alt="A hand guides a board past a saw blade at Royal Brand Woodworking" loading="lazy" />
        </div>
      </section>

      <section id="websites" className="wall-sec wall-gap" data-spot="home-websites" aria-labelledby="sites-h">
        <div className="sites-top">
          <h2 id="sites-h" className="painted text-[clamp(72px,12.4vw,190px)]">
            Websites
          </h2>
          <p>
            Your site is where the film plays after opening night. Robert designs and builds them for businesses in Portland and Gresham, including Royal
            Brand Woodworking and Tow Guys. Take a number.
          </p>
        </div>
        <Flyers link={link} />
      </section>

      <section className="wall-sec wall-gap" aria-label="The credits, starring you">
        <Credits name={name} />
      </section>

      {children}

      <section id="contact-cta" className="wall-sec wall-gap wall-close" data-spot="home-close" aria-label="Start a project">
        <a href={business.phoneHref} className="wall-phone" aria-label={`Call ${business.phoneBare}`}>
          <span className="painted">{business.phoneBare}</span>
        </a>
        <div className="close-row">
          <p>
            {replyPromise} Then a 15-minute call, and a written plan and price.
          </p>
          <a {...link('/contact')} className="wall-btn">
            Start a project
          </a>
        </div>
      </section>
    </div>
  );
}
