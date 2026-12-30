// Royal Brand Woodworking's cabinet door, on /work/royal-brand. It swings open as you scroll, you
// go through it, and the shop's website is behind it on solid gold.
//
// The door is its front and its edge, two pictures made in Blender from the real one, turned with
// CSS. Only `transform` and `opacity` move. With reduce motion or no JavaScript there's no door:
// the words and the phone stand on gold (see .door in index.css).
import React from 'react';
import { reducedMotion } from './effects';

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ART = '/work/royal-brand/';

export function DoorStage({ children, phone, alt, labelledBy }: { children: React.ReactNode; phone: string; alt: string; labelledBy: string }) {
  const box = React.useRef<HTMLElement>(null), stage = React.useRef<HTMLDivElement>(null), way = React.useRef<HTMLDivElement>(null);
  // Where the page has to be for the door to be behind you.
  const through = () => box.current!.getBoundingClientRect().top + window.scrollY + (box.current!.offsetHeight - stage.current!.offsetHeight) * 0.97;
  React.useEffect(() => {
    const el = box.current, st = stage.current, w = way.current;
    if (!el || !st || !w || reducedMotion()) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - st.offsetHeight)));
      const far = Math.max(st.offsetWidth / w.offsetWidth, st.offsetHeight / w.offsetHeight) * 1.04; // the doorway fills the screen
      const go = smooth(0.42, 0.82, p), words = smooth(0.78, 0.92, p);
      const set = (k: string, v: number) => el.style.setProperty(k, v.toFixed(4));
      set('--open', smooth(0.05, 0.52, p));
      set('--out', go ** 3); // the phone comes out after the doorway has grown around it
      set('--zoom', far ** go);
      set('--words', words);
      el.toggleAttribute('data-through', go === 1);
      el.toggleAttribute('data-words', words > 0.5);
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);
  // Tabbing to the link before the door is open: go through it.
  const reach = () => { if (!reducedMotion() && !box.current?.hasAttribute('data-words')) window.scrollTo({ top: through(), behavior: 'instant' }); };
  return (
    <section ref={box} className="door" aria-labelledby={labelledBy}>
      <div ref={stage} className="door-stage is-gold">
        <div ref={way} className="door-way" aria-hidden="true" />
        <div className="door-phone"><img src={phone} alt={alt} width={480} height={1038} loading="lazy" decoding="async" /></div>
        <div className="door-way is-leaf" aria-hidden="true">
          <div className="door-leaf">
            <img src={`${ART}door.webp`} alt="" width={1000} height={1351} loading="lazy" decoding="async" />
            <img src={`${ART}door-edge.webp`} alt="" width={56} height={1351} loading="lazy" decoding="async" />
            <b />
          </div>
        </div>
        <div className="door-words" onFocus={reach}>{children}</div>
      </div>
    </section>
  );
}
