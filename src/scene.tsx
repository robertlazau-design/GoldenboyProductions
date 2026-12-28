// The last scene, at the bottom of the homepage and every inner page.
import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { business, replyPromise } from './data';
import { reducedMotion } from './effects';
import type { LinkTo } from './pages';

// ── The last scene ─────────────────────────────────────────────────────────
// Set in Portland, right now. And "within one business day" turned into the day.
const HOLIDAY = (d: Date) => {
  const m = d.getUTCMonth(), day = d.getUTCDate(), dow = d.getUTCDay();
  return (m === 0 && day === 1) || (m === 6 && day === 4) || (m === 11 && day === 25) || (m === 10 && dow === 4 && day > 21 && day < 29) || (m === 4 && dow === 1 && day > 24) || (m === 8 && dow === 1 && day < 8);
};
export function lastScene(now: Date) {
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now).map(p => [p.type, p.value]));
  const today = new Date(Date.UTC(+part.year, +part.month - 1, +part.day));
  // Where the sun is over Portland (45.5 N, 122.7 W), give or take a quarter hour.
  const turn = Math.PI / 180, tilt = -23.44 * turn * Math.cos(((now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5 + 11) * ((2 * Math.PI) / 365.25));
  const half = Math.acos((Math.sin(-0.833 * turn) - Math.sin(45.5 * turn) * Math.sin(tilt)) / (Math.cos(45.5 * turn) * Math.cos(tilt))) / turn / 15;
  const fromNoon = ((now.getUTCHours() + now.getUTCMinutes() / 60 - 20.18 + 36) % 24) - 12;
  const light = Math.abs(fromNoon) < half ? (+part.hour < 12 ? 'morning' : 'afternoon') : Math.abs(fromNoon) < half + 0.6 ? (fromNoon < 0 ? 'dawn' : 'dusk') : fromNoon < 0 && +part.hour < 12 ? 'before dawn' : 'night';
  const reply = new Date(today);
  do reply.setUTCDate(reply.getUTCDate() + 1);
  while (reply.getUTCDay() % 6 === 0 || HOLIDAY(reply));
  return { scene: `Ext. Portland, OR - ${part.weekday} ${light}`, reply: reply.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) };
}

export function LastScene({ link, heading, cta }: { link: LinkTo; heading?: string; cta?: ReturnType<LinkTo> & { label: string } }) {
  const el = React.useRef<HTMLElement>(null);
  const [now, setNow] = React.useState<ReturnType<typeof lastScene> | null>(null);
  React.useEffect(() => {
    setNow(lastScene(new Date()));
    const box = el.current;
    if (!box || reducedMotion()) return;
    // Someone turns the lamp on when you get here.
    box.dataset.lamp = 'off';
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (box.dataset.lamp = 'on'), { threshold: 0.45 });
    io.observe(box);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={el} id="contact-cta" className="gold-close" data-spot={heading ? 'page-close' : 'home-close'} aria-label={heading ? undefined : 'Start a project'} aria-labelledby={heading ? 'last-h' : undefined}>
      <img src="/home/gold/close.webp" width={1512} height={1536} alt="" loading="lazy" />
      <div className="gold-sec">
        <p className="gold-slug">{now?.scene ?? 'Ext. Portland, OR'}</p>
        {heading && <h2 id="last-h">{heading}</h2>}
        <a href={business.phoneHref} className="gold-phone" aria-label={`Call ${business.phoneBare}`}>{business.phoneBare}</a>
        <p>{now ? `Robert reads every message himself. Write now and you'll hear back by ${now.reply}.` : replyPromise} Then a 15-minute call, and a written plan and price.</p>
        <div className="open-row">
          <a {...(cta ? { href: cta.href, onClick: cta.onClick } : link('/contact'))} className="gold-pill">{cta?.label ?? 'Start a project'} <ArrowRight size={20} aria-hidden="true" /></a>
          <a href={business.textHref} className="gold-pill is-text">Text Robert <MessageSquare size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
