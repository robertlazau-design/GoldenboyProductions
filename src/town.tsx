// "Made right around here." (Robert picked it on Dec 30, 2026.) Portland as a black model at
// night, the rivers in gold, and eight jobs standing in their towns like drive-in screens.
//
// The dark city is one picture and each screen's light is another, laid over it with
// mix-blend-mode: screen, so a screen switching on lights the blocks around it. They come on one
// by one as the model scrolls up, and stay on. Each screen is a real link to its job, and a
// film's screen grows into its page (src/carry.ts).
//
// No JavaScript, reduce motion or data saver: one picture with every screen already on.
// Pictures and positions: scripts/gold/town.py.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { carried, fills, warm } from './carry';
import { goldTown, shots, wallWork, type TownBox } from './data';
import { reducedMotion, saveData } from './effects';
import type { LinkTo } from './pages';

const ART = '/home/gold/town/', N = goldTown.jobs.length;
const EVERY = 190; // ms between two screens, however fast you scroll
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const at = (wide: TownBox, phone: TownBox) =>
  ({ '--x': wide[0], '--y': wide[1], '--w': wide[2], '--h': wide[3], '--px': phone[0], '--py': phone[1], '--pw': phone[2], '--ph': phone[3] }) as Vars;
const Pic = ({ name, ...img }: { name: string } & React.ImgHTMLAttributes<HTMLImageElement>) => (
  <picture>
    {/* The size holds the space open while it loads, or the page below jumps. Only the city itself needs it. */}
    <source media="(max-width: 760px)" srcSet={`${ART}phone${name}.webp`} {...(img.width ? { width: 900, height: 1097 } : {})} />
    <img src={`${ART}wide${name}.webp`} loading="lazy" decoding="async" {...img} />
  </picture>
);

export function Town({ link }: { link: LinkTo }) {
  const map = React.useRef<HTMLDivElement>(null);
  // null: every screen is on, in one picture. A number: that many have come on so far.
  const [lit, setLit] = React.useState<number | null>(null);
  React.useEffect(() => {
    const el = map.current;
    // Already on screen when the page opens: leave it lit, don't switch it off in front of someone.
    if (!el || reducedMotion() || saveData() || el.getBoundingClientRect().top < window.innerHeight) return;
    let on = 0, want = 0, timer = 0;
    const next = () => {
      timer = 0;
      if (on >= want) return;
      setLit(++on);
      if (on === N) return stop();
      timer = window.setTimeout(next, EVERY);
    };
    // The first comes on as the model rises into view, the last when all of it is there.
    const look = () => {
      const r = el.getBoundingClientRect(), H = window.innerHeight, from = H * 0.72, to = Math.max(H - r.height, H * 0.1);
      want = Math.max(want, Math.min(N, Math.ceil(((from - r.top) / Math.max(1, from - to)) * N)));
      if (!timer) next();
    };
    const stop = () => {
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
    setLit(0);
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section id="around-here" className="gold-town" data-spot="home-town" aria-labelledby="town-h">
      <div className="gold-sec">
        <h2 id="town-h">{goldTown.title}</h2>
        <p>{goldTown.text}</p>
      </div>
      <div ref={map} className="town-map">
        <div className="town-pic">
          <Pic name={lit === null ? '' : '-off'} width={1800} height={947} alt={goldTown.alt} />
          {lit !== null && goldTown.jobs.map((j, i) => (
            <div key={j.job} className="town-light" data-on={i < lit || undefined} style={at(j.wide.light, j.phone.light)}><Pic name={`-${j.job}`} alt="" /></div>
          ))}
        </div>
        {goldTown.tags.map(t => {
          const style = { '--x': t.wide[0], '--y': t.wide[1], '--px': t.phone[0], '--py': t.phone[1] } as Vars;
          return t.to
            ? <a key={t.name} {...link(t.to)} className="town-tag" style={style}>{t.name}<span className="sr-only">: see the work made there</span> <ArrowRight size={16} aria-hidden="true" /></a>
            : <span key={t.name} className="town-tag" aria-hidden="true" style={style}>{t.name}</span>;
        })}
        <ul>
          {goldTown.jobs.map(j => {
            const job = wallWork.find(w => (w.slug ?? w.art) === j.job)!, shot = shots[job.slug ?? ''];
            const ready = () => warm(shot);
            const from = (e: Element | null) => {
              const r = e?.getBoundingClientRect();
              if (!r) return null;
              const box = { x: r.x, y: r.y, w: r.width, h: r.height };
              return { box, pic: fills(shot, box) };
            };
            const go = job.slug
              ? carried(link(job.to), shot, () => from(map.current?.querySelector(`[data-job="${j.job}"]`) ?? null))
              : { href: job.to, target: '_blank', rel: 'noopener' };
            return (
              <li key={j.job} style={at(j.wide.screen, j.phone.screen)}>
                <a {...go} data-job={j.job} data-cursor={job.cursor} onPointerEnter={ready} onFocus={ready}>
                  <span>{job.title}<span className="sr-only">, {j.town}</span></span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <a {...link(goldTown.to)} className="gold-pill">{goldTown.cta} <ArrowRight size={20} aria-hidden="true" /></a>
    </section>
  );
}
