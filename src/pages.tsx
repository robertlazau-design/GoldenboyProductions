// Every page but the homepage: one per project (/work/<slug>), one per service
// (/services/<slug>), /work, /about, /trucking-towing-trades and /privacy. Same
// look as the homepage ("Everyone turns gold"): a dark opening shot, a clean light
// page, and a last scene on black. Openings are in src/cut.tsx, the last scene in
// src/scene.tsx, styles under "Inner pages" in index.css, words in data.ts.
import React from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { DoorStage } from './door';
import { biography, business, clientApproach, currentProjects, featuredExtras, finishedProjects, gresham, nextSteps, posterOf, posterOfSite, privacy, recentWork, royalBrand, services, shotOf, shots, sunStar, thumbOf, trades, wallWork, type JobPoster, type Package, type Project, type Service, type StoryPhoto, type WorkKind } from './data';
import { ABOUT_PATH, GRESHAM_PATH, TAB_ROUTES, TRADES_PATH, WORK_PATH, projectPath, recapPath, servicePath } from './seo';
import { formatRecapDate, recaps, type Recap } from './recaps';
import { isDriveVideo, isYouTubeEmbed } from './media';
import { carried, fills, snap, warm } from './carry';
import { NextFilm, Opening } from './cut';
import { SunMark, finePointer, reducedMotion, saveData } from './effects';
import { LastScene } from './scene';

export type LinkTo = (to: string) => { href: string; onClick: (e: React.MouseEvent) => void };

// ── Pieces every page uses ─────────────────────────────────────────────────

const isInternal = (to: string) => to.startsWith('/');
const TextLink = ({ link, to, children, className = 'gold-link' }: { link: LinkTo; to: string; children: React.ReactNode; className?: string; key?: React.Key }) =>
  isInternal(to) ? <a {...link(to)} className={className}>{children}</a> : <a href={to} target="_blank" rel="noopener" className={className}>{children}</a>;

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const isPosted = (p: JobPoster | undefined): p is JobPoster => !!p;

const Sec = ({ id, title, children, className = '', intro }: { id: string; title: string; children: React.ReactNode; className?: string; intro?: React.ReactNode }) => (
  <section className={`gold-sec page-sec ${className}`} aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    {intro && <p className="page-intro">{intro}</p>}
    {children}
  </section>
);

// The one solid gold stretch of a page.
const GoldBlock = ({ children }: { children: React.ReactNode }) => <div className="gold-block">{children}</div>;

// Short texts in rows: the name on the left, what it means on the right.
const Rows = ({ items }: { items: Array<{ title: string; desc: string }> }) => (
  <ul className="rows">
    {items.map(o => (
      <li key={o.title}>
        <h3>{o.title}</h3>
        <p>{o.desc}</p>
      </li>
    ))}
  </ul>
);

// Numbered steps. Only for things that happen in order.
const Steps = ({ items, label }: { items: Array<{ title: string; desc: string }>; label?: string }) => (
  <ol className="steps" aria-label={label} style={{ '--n': items.length } as React.CSSProperties}>
    {items.map((s, i) => (
      <li key={s.title}>
        <span aria-hidden="true">{i + 1}</span>
        <h3>{s.title}</h3>
        <p>{s.desc}</p>
      </li>
    ))}
  </ol>
);

// What happens after someone writes in (nextSteps in data.ts).
export const NextSteps = () => <Steps items={nextSteps} label="What happens next" />;

const Photos = ({ photos, credit }: { photos: StoryPhoto[]; credit?: string }) => (
  <figure className="photos">
    <div>
      {photos.map(ph => <img key={ph.src} src={ph.src} alt={ph.alt} loading="lazy" decoding="async" width={1200} height={800} />)}
    </div>
    {credit && <figcaption>{credit}</figcaption>}
  </figure>
);

const MoreLinks = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <nav className="gold-sec more-links" aria-label={label}>{children}</nav>
);

// One job: its own footage, or the client's homepage on a phone. With a mouse the
// clip plays while you point at it; on a phone, while it's in the middle of the
// screen. Nothing downloads before that.
const SITE_ART = ['kyree', 'paw', 'towguys', 'maple', 'fx4', 'royal'];
function Tile({ job, link, eager, bare }: { job: JobPoster; link: LinkTo; eager?: boolean; bare?: boolean; key?: React.Key }) {
  const box = React.useRef<HTMLAnchorElement>(null);
  const [play, setPlay] = React.useState(false);
  const site = job.under && SITE_ART.includes(job.under) ? job.under : null;
  React.useEffect(() => {
    const el = box.current;
    if (!el || !job.clip || finePointer() || reducedMotion() || saveData()) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting), { rootMargin: '-38% 0px -38% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const can = () => job.clip && !reducedMotion() && !saveData();
  // A tile grows into its job's page: from the shot in the tile to the page's opening shot. Not from a phone.
  const shot = !site && job.to.startsWith(WORK_PATH) ? shotOf(job) : undefined;
  const from = () => {
    const pic = box.current?.querySelector<HTMLElement>('.tile-pic'), el = pic?.querySelector('video') ?? pic?.querySelector('img');
    if (!pic || !el || !shot) return null;
    const rect = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    const b = rect(pic);
    return { box: b, pic: fills(shot, b), radius: parseFloat(getComputedStyle(pic).borderRadius) || 0, first: snap(el, b, rect(el)) ?? snap(pic.querySelector('img'), b) };
  };
  const to = isInternal(job.to) ? carried(link(job.to), shot, from) : { href: job.to, target: '_blank', rel: 'noopener' };
  return (
    <a
      ref={box}
      {...to}
      className="tile"
      data-cursor={job.cursor}
      onPointerEnter={e => {
        warm(shot);
        if (e.pointerType === 'mouse' && can()) setPlay(true);
      }}
      onPointerLeave={e => e.pointerType === 'mouse' && setPlay(false)}
      onFocus={e => {
        warm(shot);
        if (e.currentTarget.matches(':focus-visible') && can()) setPlay(true);
      }}
      onBlur={() => finePointer() && setPlay(false)}
    >
      <span className={`tile-pic ${site ? 'is-site' : ''}`}>
        {site
          ? <img src={`/cuts/site-${site}.webp`} alt="" width={480} height={1038} loading={eager ? 'eager' : 'lazy'} decoding="async" />
          : <img src={job.clip ? `/home/wall/film-${job.under}.webp` : `/home/wall/under-${job.under}.webp`} alt="" width={560} height={840} loading={eager ? 'eager' : 'lazy'} decoding="async" />}
        {play && <video src={`/home/wall/film-${job.under}.mp4`} muted loop playsInline autoPlay aria-hidden="true" />}
      </span>
      {bare ? <span className="sr-only">{job.title}</span> : (
        <span className="tile-words">
          <span className="tile-name">{job.title}</span>
          <span className="tile-meta">{job.meta}</span>
        </span>
      )}
    </a>
  );
}

// ── A film's page ──────────────────────────────────────────────────────────

function ProjectVideo({ project }: { project: Project }) {
  if (!project.video) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-overcast">
        <Play size={40} className="mb-2" />
        <p>Video coming soon</p>
      </div>
    );
  }
  return isDriveVideo(project.video) || isYouTubeEmbed(project.video) ? (
    <iframe
      src={isYouTubeEmbed(project.video) ? `${project.video}?rel=0` : project.video}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      loading="lazy"
      className="w-full h-full border-0"
      title={`${project.title}, the film`}
    />
  ) : (
    <video src={project.video} controls playsInline poster={project.image} className="w-full h-full object-cover" />
  );
}

// How big a title can be: as wide as the screen, or its longest word on a phone.
const titleSize = (t: string) => ({ '--em': Math.max(5.2, t.length * 0.475).toFixed(2), '--em-word': Math.max(4.4, Math.max(...t.split(' ').map(x => x.length)) * 0.53).toFixed(2) }) as React.CSSProperties;

export function ProjectPage({ project, link }: { project: Project; link: LinkTo }) {
  const extra = featuredExtras[project.slug];
  const facts: Array<[string, string]> = [
    ['Kind', project.type],
    ['Year', project.year],
    ['Role', project.role],
    ...(project.client ? [['Client', project.client] as [string, string]] : []),
    ...(project.location ? [['Where', project.location] as [string, string]] : []),
    ...(extra?.facts ?? []),
  ];
  // The films in the order they hang on the Work page: three more, then the next one.
  const films = wallWork.filter(p => p.slug);
  const at = films.findIndex(p => p.slug === project.slug);
  const next = films[(at + 1) % films.length];
  const more = [2, 3, 4, 5].map(i => films[(at + i) % films.length]).filter(isPosted);
  const videoService = services.find(s => s.slug === 'video-production');
  const nonprofit = services.find(s => s.films);
  const story = trades.stories.find(st => st.project === project.slug);

  return (
    <article className="gold page">
      <Opening shot={shots[project.slug]} className="film-open">
        <TextLink link={link} to={WORK_PATH}>All work</TextLink>
        <div className="film-title">
          <h1 style={titleSize(project.title)}>{project.title}</h1>
          <a href="#film" className="gold-pill is-gold">Watch the film <Play size={18} aria-hidden="true" /></a>
        </div>
      </Opening>

      <div className="page-dark">
        <section id="film" className="gold-sec film-player" aria-label="The film">
          <div><ProjectVideo project={project} /></div>
        </section>
      </div>

      <div className="gold-sheet">
        <section className="gold-sec film-about" aria-labelledby="about-h">
          <h2 id="about-h" className="sr-only">About the project</h2>
          <div>
            <p className="statement">{project.description}</p>
            {videoService && (
              nonprofit?.films?.includes(project.slug) && !project.type.startsWith('PSA')
                ? <TextLink link={link} to={servicePath(nonprofit)}>Nonprofit video production in Portland</TextLink>
                : <TextLink link={link} to={servicePath(videoService)}>Video production in Portland</TextLink>
            )}
          </div>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {extra && extra.photos.length > 0 && (
          <Sec id="photos-h" title={extra.kinds.includes('photo') ? 'The photos' : 'Stills'}>
            <Photos photos={extra.photos} credit={extra.credit && (/^stills/i.test(extra.credit) ? extra.credit : `Photos: ${extra.credit}`)} />
          </Sec>
        )}

        {story && (
          <Sec id="bts-h" title="Behind the scenes" intro={story.text[story.text.length - 1]}>
            <Photos photos={story.photos} credit={story.credit} />
            <TextLink link={link} to={TRADES_PATH}>More work for trucking, towing and the trades</TextLink>
          </Sec>
        )}

        <Sec id="more-h" title="More films">
          <div className="tiles is-row">{more.map(p => <Tile key={p.art} job={p} link={link} />)}</div>
        </Sec>
      </div>

      {next?.slug && shots[next.slug] && <NextFilm key={next.slug} shot={shots[next.slug]} title={next.title} to={next.to} link={link} />}
      <LastScene link={link} heading="Planning something similar?" />
    </article>
  );
}

// ── Services ───────────────────────────────────────────────────────────────

// The three website packages in full. Prices and items come from `packages` in data.ts.
const Packages = ({ packages, quote, link }: { packages: Package[]; quote?: ReturnType<LinkTo>; link: LinkTo }) => (
  <ul className="plans">
    {packages.map(pk => (
      <li key={pk.name}>
        <h3>{pk.name}</h3>
        <p className="plan-price">{usd(pk.price)}</p>
        <p className="plan-tag">{pk.tag ?? '\u00a0'}</p>
        <p className="plan-sum">{pk.summary}</p>
        <ul>
          {pk.items.map(item => <li key={item}>{item}</li>)}
        </ul>
        {pk.note && <p className="plan-note">{pk.note}</p>}
        <a {...(quote ?? link(TAB_ROUTES.contact.path))} className={`gold-pill ${pk.tag ? 'is-gold' : ''}`}>Ask about {pk.name} <ArrowRight size={18} aria-hidden="true" /></a>
      </li>
    ))}
  </ul>
);

// The open spot at the end of a row of clients.
const OpenSpot = ({ text, link }: { text: string; link: LinkTo }) => (
  <article className="card">
    <a {...link(TAB_ROUTES.contact.path)} className="tile" tabIndex={-1} aria-hidden="true"><span className="tile-pic is-yours">Yours next.</span></a>
    <h3>This spot is open</h3>
    <p>{text}</p>
    <p><TextLink link={link} to={TAB_ROUTES.contact.path}>Start a project</TextLink></p>
  </article>
);
const siteSpot = (from: number) => `Websites start at ${usd(from)}, and you'll see the price in writing before anything gets built.`;

const Card = ({ job, link, name, kind, desc, result, to, label }: { job?: JobPoster; link: LinkTo; name: string; kind: string; desc: string; result?: string; to?: string; label?: React.ReactNode; key?: React.Key }) => (
  <article className="card">
    {job && <Tile job={job} link={link} bare />}
    <h3>{name}</h3>
    <p className="card-kind">{kind}</p>
    <p>{desc}</p>
    {result && <p>{result}</p>}
    {to && <p><TextLink link={link} to={to}>{label}</TextLink></p>}
  </article>
);

// `quote` opens the contact form with this service already picked.
export function ServicePage({ service, link, quote }: { service: Service; link: LinkTo; quote?: ReturnType<LinkTo> }) {
  const work = service.projectSlugs.map(posterOf).filter(isPosted);
  const others = services.filter(s => s.slug !== service.slug);
  const consulting = service.slug === 'media-consulting';
  const nonprofit = services.find(s => s.films);
  const [lede, ...rest] = service.intro;
  const seen = work.length > 0 || service.sites || service.films;

  return (
    <article className="gold page">
      <Opening shot={shots[service.slug]} className="service-open">
        <h1>{service.heading}</h1>
        <p className="open-lede">{lede}</p>
        <p className="open-row">
          <a {...(quote ?? link(TAB_ROUTES.contact.path))} className="gold-pill is-gold">Get a quote <ArrowRight size={20} aria-hidden="true" /></a>
          {(service.packages || service.start) && <a href="#packages" className="gold-pill">Prices</a>}
          {seen && <a href="#results" className="gold-pill">{service.sites ? 'Client websites' : service.films ? 'See the films' : 'See the work'}</a>}
        </p>
      </Opening>

      <div className="gold-sheet">
        <section className="gold-sec page-first" aria-label="About this service">
          {rest.map(p => <p key={p} className="statement">{p}</p>)}
        </section>

        {service.films && (
          <Sec id="films-h" title="Films about people doing good work" className="scroll-mt" >
            <div className="cards" id="results">
              {service.films.map(slug => {
                const project = finishedProjects.find(p => p.slug === slug);
                return project && <Card key={slug} job={posterOf(slug)} link={link} name={project.title} kind={`${project.type}, ${project.year}`} desc={project.description} to={projectPath(project)} label={<>Watch the film<span className="sr-only">: {project.title}</span></>} />;
              })}
            </div>
            <p className="page-intro">Tell Robert who you serve and what the film has to do. You'll have a written plan and price before anyone films. <TextLink link={link} to={TAB_ROUTES.contact.path}>Start a project</TextLink></p>
          </Sec>
        )}

        {service.sites && service.sites.length > 0 && (
          <Sec id="sites-h" title="Websites Robert builds and looks after" intro="Live sites for real local businesses, designed for the phone first and built to be found on Google.">
            <div className="cards" id="results">
              {service.sites.map(site => (
                <Card key={site.url} job={posterOfSite(site.url)} link={link} name={site.name} kind={`${site.type}, ${site.location}`} desc={site.desc} result={site.result} to={site.url} label={`Visit ${site.url.replace(/^https?:\/\/(www\.)?/, '')}`} />
              ))}
              {service.packages && <OpenSpot text={siteSpot(service.packages[0].price)} link={link} />}
            </div>
          </Sec>
        )}

        {service.packages && (
          <section className="gold-sec page-sec" id="packages" aria-labelledby="packages-h">
            <h2 id="packages-h">What a small business website costs</h2>
            <p className="page-intro">Clear prices for the build. Every package starts the same way: a 15-minute call, then a written plan and price.</p>
            <Packages packages={service.packages} quote={quote} link={link} />
            <p className="page-intro">Run a trucking, towing or trade business? <TextLink link={link} to={TRADES_PATH}>See the work for businesses like yours</TextLink>.</p>
          </section>
        )}

        {service.hub && (
          <section className="gold-sec page-sec" aria-labelledby="hub-h">
            <div className="hub">
              <div>
                <h2 id="hub-h">{service.hub.heading}</h2>
                {service.hub.text.map(t => <p key={t}>{t}</p>)}
                <a href={service.hub.url} target="_blank" rel="noopener" className="gold-pill">{service.hub.label} <ArrowUpRight size={20} aria-hidden="true" /></a>
              </div>
              <img src={service.hub.image} alt={service.hub.alt} loading="lazy" decoding="async" width={540} height={1169} />
            </div>
          </section>
        )}

        {consulting ? (
          <section className="gold-sec page-sec" aria-labelledby="included-h">
            <h2 id="included-h" className="sr-only">What Robert can help with</h2>
            <ol className="script">
              {service.offerings.map(o => (
                <li key={o.title}>
                  <h3><span>{o.title}</span></h3>
                  <p>{o.desc}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <Sec id="included-h" title={service.offeringsHeading ?? (service.sites ? "What's included" : 'What Robert makes')}>
            <Rows items={service.offerings} />
            {work.length > 0 && nonprofit && (
              <p className="page-intro">Run a nonprofit? <TextLink link={link} to={servicePath(nonprofit)}>See nonprofit video production</TextLink>.</p>
            )}
          </Sec>
        )}

        {work.length > 0 && (
          <Sec id="work-h" title="Watch the films">
            <div className="tiles is-row is-six" id="results">{work.map(p => <Tile key={p.art} job={p} link={link} />)}</div>
            <TextLink link={link} to={WORK_PATH}>See all the work</TextLink>
          </Sec>
        )}

        {service.start && (
          <section className="gold-sec page-sec" id="packages" aria-labelledby="price-h">
            <h2 id="price-h">{service.films ? 'What a nonprofit video costs' : 'What a video costs'}</h2>
            <div className="from">
              <div>
                <h3>{service.start.name}, from</h3>
                <p className="plan-price">{usd(service.start.price)}</p>
                <p className="plan-sum">{service.start.summary}</p>
                <a {...(quote ?? link(TAB_ROUTES.contact.path))} className="gold-pill is-gold">Get a quote <ArrowRight size={18} aria-hidden="true" /></a>
              </div>
              <div>
                <h3>What you get</h3>
                <ul>{service.start.items.map(i => <li key={i}>{i}</li>)}</ul>
                <h3>What adds to the price</h3>
                <ul>{service.start.more.map(i => <li key={i}>{i}</li>)}</ul>
              </div>
            </div>
            <p className="page-intro">After a 15-minute call, Robert sends a written plan and price, so you know the number before anything is filmed.</p>
            <p className="page-intro">{service.start.bundle} <TextLink link={link} to="/services/web-design#packages">See website prices</TextLink></p>
          </section>
        )}

        <GoldBlock><Sec id="how-h" title="How it works"><Steps items={service.steps ?? clientApproach.points} /></Sec></GoldBlock>

        {service.faqs && (
          <Sec id="faq-h" title="Questions nonprofits ask">
            <Rows items={service.faqs.map(f => ({ title: f.question, desc: f.answer }))} />
          </Sec>
        )}

        <MoreLinks label="Other services">
          {others.map(s => <TextLink key={s.slug} link={link} to={servicePath(s)}>{s.name}</TextLink>)}
          <TextLink link={link} to={TRADES_PATH}>Trucking, towing &amp; trades</TextLink>
          <TextLink link={link} to={GRESHAM_PATH}>Work made in Gresham</TextLink>
          <TextLink link={link} to={ABOUT_PATH}>About Robert</TextLink>
        </MoreLinks>
      </div>

      <LastScene link={link} heading={service.films ? 'Get your people on screen.' : 'Your turn.'} cta={quote && { ...quote, label: 'Get a quote' }} />
    </article>
  );
}

// /trucking-towing-trades: websites, film and photos for the businesses that
// keep Portland moving (content in `trades`, data.ts).
const TRADE_ART: Record<string, string> = { 'Matman Trucking': 'matman', 'Tow Guys': 'towguys', 'FX4 Logistics': 'fx4', 'Royal Brand Woodworking': 'door', 'Armadas Exterior': 'jerry' };
export function TradesPage({ link }: { link: LinkTo }) {
  const web = services.find(s => s.slug === 'web-design');
  const pk = web?.packages ?? [];
  const standard = pk.find(p => p.tag);
  const starter = pk[0];
  const signature = pk[pk.length - 1];
  // The first sentence opens the page; the rest starts the light one.
  const [first, ...others] = trades.intro;
  const stop = first.indexOf('. ') + 1;
  const lede = first.slice(0, stop), rest = [first.slice(stop + 1), ...others];

  return (
    <article className="gold page">
      <Opening shot={shots.trades} className="service-open">
        <p className="open-kicker">{trades.kicker}</p>
        <h1>{trades.heading}</h1>
        <p className="open-lede">{lede}</p>
        <p className="open-row">
          <a {...link(TAB_ROUTES.contact.path)} className="gold-pill is-gold">Start a project <ArrowRight size={20} aria-hidden="true" /></a>
          <a href="#stories" className="gold-pill">Behind the scenes</a>
        </p>
      </Opening>

      <div className="gold-sheet">
        <section className="gold-sec page-first" aria-label="How it works">
          {rest.map(p => <p key={p} className="statement">{p}</p>)}
        </section>

        <Sec id="work-h" title="Clients who haul, tow and build">
          <div className="cards">
            {trades.work.map(w => {
              const poster = wallWork.find(p => p.art === TRADE_ART[w.name]);
              return <Card key={w.name} job={poster && (posterOfSite(poster.to) ?? poster)} link={link} name={w.name} kind={`${w.what}${w.where ? `, ${w.where}` : ''}`} desc={w.desc} to={w.to || undefined} label={w.label} />;
            })}
            {starter && <OpenSpot text={siteSpot(starter.price)} link={link} />}
          </div>
        </Sec>

        <Sec id="needs-h" title="Built for the way your customers find you"><Rows items={trades.needs} /></Sec>

        <section id="stories" className="gold-sec page-sec" aria-labelledby="stories-h">
          <h2 id="stories-h">Two jobs, start to finish</h2>
          {trades.stories.map(st => (
            <article key={st.slug} className="story" aria-labelledby={`story-${st.slug}`}>
              <div>
                <p className="gold-slug">{st.slugline}</p>
                <h3 id={`story-${st.slug}`}>{st.heading}</h3>
                {st.text.map(t => <p key={t}>{t}</p>)}
                <TextLink link={link} to={st.link.to}>{st.link.label}</TextLink>
              </div>
              <Photos photos={st.photos} credit={st.credit} />
            </article>
          ))}
        </section>

        {web && starter && standard && signature && (
          <Sec id="price-h" title="What a site costs" intro={<>
            Websites start at {usd(starter.price)}. Most clients start with {standard.name} at {usd(standard.price)}: a page for every service, a quote form and full local SEO. {signature.name}, at {usd(signature.price)}, adds a half-day Golden Boy shoot of your crew and equipment.
          </>}>
            <TextLink link={link} to={`${servicePath(web)}#packages`}>See all three packages</TextLink>
          </Sec>
        )}

        <GoldBlock><Sec id="next-h" title="What happens next"><NextSteps /></Sec></GoldBlock>
      </div>

      <LastScene link={link} heading="Tell Robert what you haul, fix or build." />
    </article>
  );
}

// ── Gresham ────────────────────────────────────────────────────────────────

// /gresham: the jobs made there, opening on the model of the city up close
// (scripts/gold/town.py gresham). Content in `gresham`, data.ts.
export function GreshamPage({ link }: { link: LinkTo }) {
  const video = services.find(s => s.slug === 'video-production')!, web = services.find(s => s.slug === 'web-design')!;
  const pk = web.packages ?? [], starter = pk[0], standard = pk.find(p => p.tag)!, both = pk[pk.length - 1], shoot = video.start!.price;
  const card = (k: string) => {
    const job = wallWork.find(w => (w.slug ?? w.art) === k)!, film = finishedProjects.find(p => p.slug === k), site = trades.work.find(w => w.name === job.title);
    return film
      ? <Card key={k} job={job} link={link} name={film.title} kind={`${film.type}, ${film.year}`} desc={film.description} to={job.to} label={job.cta} />
      : <Card key={k} job={posterOfSite(job.to) ?? job} link={link} name={job.title} kind={site?.what ?? 'Website'} desc={site?.desc ?? ''} to={job.to} label={job.cta} />;
  };
  return (
    <article className="gold page">
      <Opening shot={shots.gresham} className="service-open gresham-open">
        <h1>{gresham.heading}</h1>
        <p className="open-lede">{gresham.lede}</p>
        <p className="open-row">
          <a {...link(TAB_ROUTES.contact.path)} className="gold-pill is-gold">Start a project <ArrowRight size={20} aria-hidden="true" /></a>
          <a href="#price-h" className="gold-pill">Prices</a>
        </p>
      </Opening>

      <div className="gold-sheet">
        <section className="gold-sec page-first" aria-label="Working in Gresham"><p className="statement">{gresham.intro}</p></section>

        <Sec id="work-h" title="The Gresham jobs">
          <div className="cards">
            {gresham.jobs.map(card)}
            <OpenSpot text="Based in Gresham? Tell Robert what you have in mind, and you'll see a plan and price in writing first." link={link} />
          </div>
        </Sec>

        <Sec id="near-h" title="And right next door" intro="One in Fairview and one in Wood Village."><div className="cards">{gresham.nearby.map(card)}</div></Sec>

        <Sec id="price-h" title="What it costs">
          <Rows items={[
            { title: `A film with photos, from ${usd(shoot)}`, desc: 'A half-day shoot with a short film and photos.' },
            { title: `A website, from ${usd(starter.price)}`, desc: `That's up to three pages. Most clients start with ${standard.name} at ${usd(standard.price)}: a page for every service and a quote form.` },
            { title: `Both together, ${usd(both.price)}`, desc: `The ${both.name} package: a half-day shoot, and a website built around it. Booked separately, the two cost ${usd(standard.price + shoot)}.` },
          ]} />
        </Sec>

        <GoldBlock><Sec id="next-h" title="What happens next"><NextSteps /></Sec></GoldBlock>

        <MoreLinks label="More about each service">
          <TextLink link={link} to={servicePath(video)}>Video production</TextLink>
          <TextLink link={link} to={servicePath(web)}>Web design in Portland and Gresham</TextLink>
          <TextLink link={link} to={WORK_PATH}>All the work</TextLink>
        </MoreLinks>
      </div>

      <LastScene link={link} heading="Yours could be the next one in Gresham." />
    </article>
  );
}

// ── About ──────────────────────────────────────────────────────────────────

// /work/royal-brand: the door through the shop, photo by photo, then through the door to the website.
export function RoyalBrandPage({ link }: { link: LinkTo }) {
  const web = services.find(s => s.slug === 'web-design')!, rb = royalBrand, visit = { href: rb.site, target: '_blank', rel: 'noopener', 'data-cursor': 'View' };
  return (
    <article className="gold page">
      <Opening shot={shots['royal-brand']} className="film-open">
        <TextLink link={link} to={WORK_PATH}>All work</TextLink>
        <div className="film-title">
          <h1 style={titleSize(rb.title)}>{rb.title}</h1>
          <a {...visit} className="gold-pill is-gold">Visit the site <ArrowRight size={20} aria-hidden="true" /></a>
        </div>
      </Opening>

      <div className="gold-sheet">
        <section className="gold-sec film-about" aria-label="About the project">
          <p className="statement">{rb.intro}</p>
          <dl className="facts">{rb.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        <Sec id="door-h" title="One door, one morning" intro="The time on each photo is when it was taken.">{null}</Sec>
        <ol className="door-steps">
          {rb.steps.map(s => (
            <li key={s.art}>
              <picture>
                <source media="(max-aspect-ratio: 1/1)" srcSet={`/work/royal-brand/${s.art}-tall.webp`} width={900} height={1350} />
                <img src={`/work/royal-brand/${s.art}.webp`} alt={s.alt} width={1800} height={1200} loading="lazy" decoding="async" />
              </picture>
              <p><time dateTime={`2026-09-26T${s.time}`}>{s.time}</time> {s.text}</p>
            </li>
          ))}
        </ol>

        <DoorStage phone="/cuts/site-royal.webp" alt={rb.behind.alt} labelledBy="site-h">
          <h2 id="site-h">{rb.behind.title}</h2>
          <p>{rb.behind.text}</p>
          <a {...visit} className="gold-pill">Visit the site <ArrowRight size={20} aria-hidden="true" /></a>
        </DoorStage>
        <div className="gold-block door-after"><Sec id="does-h" title="What's on the site"><Rows items={rb.does} /></Sec></div>

        <MoreLinks label="More like this">
          <TextLink link={link} to={servicePath(web)}>Web design in Portland and Gresham</TextLink>
          <TextLink link={link} to={TRADES_PATH}>Work for the trades</TextLink>
          <TextLink link={link} to={WORK_PATH}>All the work</TextLink>
        </MoreLinks>
      </div>

      <LastScene link={link} heading="Want your work shown like this?" />
    </article>
  );
}

// The sun star turns as you scroll past it.
function BigSun() {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let frame = 0;
    const turn = () => {
      frame = 0;
      const r = el.parentElement!.getBoundingClientRect();
      if (r.bottom > -200 && r.top < innerHeight + 200) el.style.transform = `rotate(${((r.top / innerHeight) * -60).toFixed(2)}deg)`;
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(turn); };
    turn();
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
    };
  }, []);
  return <span ref={ref} role="img" aria-label="Golden Boy Productions sun star logo"><SunMark solid /></span>;
}

export function AboutPage({ link }: { link: LinkTo }) {
  const [lede, ...rest] = biography.text.split('\n\n');
  return (
    <article className="gold page">
      <Opening shot={shots.about} className="service-open about-open">
        <h1>About Robert Lazau</h1>
        <p className="open-lede">{lede}</p>
      </Opening>

      <div className="gold-sheet">
        <section className="gold-sec page-first" aria-label="Robert">
          {rest.map(p => <p key={p} className="statement">{p}</p>)}
        </section>

        <figure className="gold-sec page-sec about-quote">
          <blockquote>{biography.quote}</blockquote>
          <figcaption>Robert Lazau</figcaption>
        </figure>

        <Sec id="how-h" title={clientApproach.title} intro={clientApproach.text}><Steps items={clientApproach.points} /></Sec>

        <section className="gold-sec page-sec" aria-labelledby="sun-h">
          <div className="sun-card">
            <BigSun />
            <div>
              <h2 id="sun-h">{sunStar.title}</h2>
              {sunStar.text.map(p => <p key={p}>{p}</p>)}
            </div>
          </div>
        </section>

        <MoreLinks label="Services">
          {services.map(s => <TextLink key={s.slug} link={link} to={servicePath(s)}>{s.name}</TextLink>)}
          <TextLink link={link} to={WORK_PATH}>See the work</TextLink>
        </MoreLinks>
      </div>

      <LastScene link={link} heading="Work with Robert." />
    </article>
  );
}

// What the site collects and who sees it (privacy in data.ts). Keep it true to the code.
export function PrivacyPage() {
  return (
    <article className="gold page">
      <Opening className="text-open">
        <h1>Privacy</h1>
        <p className="open-lede">{privacy.intro}</p>
        <p>Updated {privacy.updated}</p>
      </Opening>
      <div className="gold-sheet">
        <div className="gold-sec page-first text-rows">
          {privacy.sections.map(s => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <div>
                {s.text.map(p => <p key={p}>{p}</p>)}
                {s.contact && (
                  <p className="text-links">
                    <a href="mailto:robertlazau@gmail.com" className="gold-link">robertlazau@gmail.com</a>
                    <a href={business.phoneHref} className="gold-link"><span className="sr-only">Call </span>{business.phone}</a>
                  </p>
                )}
                {s.links && (
                  <p className="text-links">
                    {s.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener" className="gold-link">{l.label}</a>)}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

// ── Work ───────────────────────────────────────────────────────────────────

type WorkFilter = 'all' | WorkKind;
type Entry = { title: string; kinds: WorkKind[]; what: string; date: string; role?: string; desc: string; to: string; label: string; job?: JobPoster };

// The programme: every job in words, newest first. Films come from finishedProjects,
// the rest from recentWork; the Armadas commercial has no page of its own yet.
const armadas = trades.work.find(w => w.name === 'Armadas Exterior');
const ENTRIES: Entry[] = ([
  ...finishedProjects.map(p => ({
    title: p.title,
    kinds: featuredExtras[p.slug]?.kinds ?? (['film'] as WorkKind[]),
    what: p.type,
    date: featuredExtras[p.slug]?.date ?? p.year,
    role: p.role,
    desc: p.description,
    to: projectPath(p),
    label: 'Watch the film',
  })),
  ...recentWork.map(r => ({ title: r.title, kinds: r.kinds, what: r.label, date: r.date, role: r.role, desc: r.description, to: r.page ?? r.url, label: r.page ? 'See the project' : 'Visit the site' })),
  ...(armadas ? [{ title: armadas.name, kinds: ['film'] as WorkKind[], what: armadas.what, date: '', desc: armadas.desc, to: TAB_ROUTES.contact.path, label: 'Get a commercial' }] : []),
] as Entry[]).map(e => ({ ...e, job: wallWork.find(w => w.to === e.to) }));

export function WorkPage({ link }: { link: LinkTo }) {
  const [filter, setFilter] = React.useState<WorkFilter>('all');
  const shows = (kinds: WorkKind[]) => filter === 'all' || kinds.includes(filter);
  const filters: Array<[WorkFilter, string]> = [['all', 'Everything'], ['film', 'Films'], ['photo', 'Photos'], ['website', 'Websites']];
  const count = (k: WorkFilter) => wallWork.filter(p => k === 'all' || p.kinds.includes(k)).length;
  const videoService = services.find(s => s.slug === 'video-production');
  const webService = services.find(s => s.slug === 'web-design');

  return (
    <article className="gold page">
      <Opening className="work-open">
        <h1>Films, photos and websites made around Portland</h1>
        <p className="open-lede">The work is for businesses, nonprofits and cities around Portland and Gresham.</p>
        {/* the filter is the headline */}
        <div role="group" aria-label="Filter the work" className="big-tabs">
          {filters.map(([k, name]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {name} <span>{count(k)}</span>
            </button>
          ))}
        </div>
      </Opening>

      <section className="page-dark is-flat" aria-label="The work">
        <div className="gold-sec tiles is-wall" key={filter}>
          {wallWork.filter(p => shows(p.kinds)).map((p, i) => <Tile key={p.art} job={p} link={link} eager={i < 4} />)}
          <a {...link(TAB_ROUTES.contact.path)} className="tile">
            <span className="tile-pic is-yours" aria-hidden="true">Yours next.</span>
            <span className="tile-words"><span className="tile-name">Start a project</span><span className="tile-meta">A film, photos or a website</span></span>
          </a>
        </div>
      </section>

      <div className="gold-sheet">
        <section id="films" className="gold-sec page-first" aria-labelledby="list-h">
          <h2 id="list-h">The full list</h2>
          <ul className="programme">
            {ENTRIES.filter(e => shows(e.kinds)).map(e => (
              <li key={e.title}>
                {e.job && <img src={thumbOf(e.job)} alt="" width={420} height={280} loading="lazy" decoding="async" />}
                <h3>{e.title}</h3>
                <p>{e.what}{e.date && <><br />{e.date}</>}</p>
                <div>
                  <p>{e.desc}</p>
                  {e.role && <p>Role: {e.role}</p>}
                </div>
                <TextLink link={link} to={e.to}>{e.label}<span className="sr-only">: {e.title}</span></TextLink>
              </li>
            ))}
          </ul>
        </section>

        {currentProjects.length > 0 && filter === 'all' && (
          <Sec id="in-production" title="In production">
            <Rows items={currentProjects.map(p => ({ title: p.title, desc: `${p.type}. ${p.description} ${p.status}` }))} />
          </Sec>
        )}

        <MoreLinks label="Services">
          {videoService && <TextLink link={link} to={servicePath(videoService)}>Video production in Portland</TextLink>}
          {webService && <TextLink link={link} to={servicePath(webService)}>Web design in Portland and Gresham</TextLink>}
        </MoreLinks>
      </div>

      <LastScene link={link} heading="Have a project in mind?" />
    </article>
  );
}

// ── Project recaps (off the site until January 2027; see HIDDEN_TABS in seo.ts) ──

// /recaps: every project recap, newest first.
export function RecapsPage({ link }: { link: LinkTo }) {
  return (
    <article className="gold page">
      <Opening className="text-open">
        <h1>Behind the work</h1>
        <p className="open-lede">
          After every project, Robert sits down to talk it through: what went right, what surprised him and what caught him off guard. Each recap has the
          interview, behind-the-scenes photos and video from the set, and a link to the finished work.
        </p>
      </Opening>

      <div className="gold-sheet">
        {recaps.length > 0 ? (
          <section className="gold-sec page-first cards" aria-label="All recaps">
            {recaps.map(r => (
              <a key={r.slug} {...link(recapPath(r))} className="card recap-card">
                {r.cover && <img src={r.cover} alt={`Behind the scenes of ${r.title}`} loading="lazy" />}
                <h2>{r.title}</h2>
                <p>{[r.client, formatRecapDate(r.date)].filter(Boolean).join(', ')}</p>
                {r.summary && <p>{r.summary}</p>}
              </a>
            ))}
          </section>
        ) : (
          <section className="gold-sec page-first" aria-labelledby="covers-h">
            <h2 id="covers-h">What every recap covers</h2>
            <Rows
              items={[
                { title: 'The interview', desc: 'Robert on camera, talking through the project start to finish.' },
                { title: 'Wins', desc: 'What worked, and what the client got out of it.' },
                { title: 'Surprises', desc: "What he didn't see coming, and how the team handled it." },
                { title: 'From the set', desc: 'Behind-the-scenes photos and video from every shoot.' },
              ]}
            />
            <p className="page-intro">First recaps in January 2027. <TextLink link={link} to={WORK_PATH}>See the finished work</TextLink></p>
          </section>
        )}
      </div>

      <LastScene link={link} heading="Your project could be next." />
    </article>
  );
}

function RecapVideo({ recap }: { recap: Recap }) {
  const iframe = /youtube-nocookie\.com\/embed\/|drive\.google\.com\/file\/d\/.+\/preview/.test(recap.video);
  return iframe ? (
    <iframe
      src={recap.video}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      loading="lazy"
      className="w-full h-full border-0"
      title={`${recap.title}: project recap interview`}
    />
  ) : (
    <video src={recap.video} controls playsInline preload="metadata" poster={recap.cover || undefined} className="w-full h-full object-cover" />
  );
}

// /recaps/<slug>: one project recap.
export function RecapPage({ recap, link }: { recap: Recap; link: LinkTo }) {
  const project = finishedProjects.find(p => p.slug === recap.project);
  const others = recaps.filter(r => r.slug !== recap.slug).slice(0, 3);
  const meta = [recap.client, formatRecapDate(recap.date)].filter(Boolean).join(', ');
  const poster = project && posterOf(project.slug);
  return (
    <article className="gold page">
      <Opening shot={project && shots[project.slug]} className={project ? 'service-open' : 'text-open'}>
        <TextLink link={link} to={TAB_ROUTES.recaps.path}>All recaps</TextLink>
        <h1>{recap.title}</h1>
        {meta && <p>{meta}</p>}
        {recap.summary && <p className="open-lede">{recap.summary}</p>}
      </Opening>

      {recap.video && (
        <div className="page-dark">
          <section className="gold-sec film-player" aria-label="Recap interview"><div><RecapVideo recap={recap} /></div></section>
        </div>
      )}

      <div className="gold-sheet">
        {recap.sections.length > 0 && (
          <section className="gold-sec page-first text-rows" aria-label="The recap">
            {recap.sections.map(sec => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                <div>{sec.paragraphs.map(p => <p key={p}>{p}</p>)}</div>
              </section>
            ))}
          </section>
        )}
        {recap.photos.length > 0 && (
          <Sec id="set-h" title="Behind the scenes">
            <Photos
              photos={recap.photos.map(ph => ({ src: ph.src, alt: ph.caption || `Behind the scenes of ${recap.title}` }))}
              credit={recap.photographer ? `Photos by ${recap.photographer}` : undefined}
            />
          </Sec>
        )}
        {poster && <Sec id="done-h" title="The finished work"><div className="tiles is-row"><Tile job={poster} link={link} /></div></Sec>}
        {others.length > 0 && (
          <MoreLinks label="More recaps">
            {others.map(r => <TextLink key={r.slug} link={link} to={recapPath(r)}>{r.title}</TextLink>)}
          </MoreLinks>
        )}
      </div>

      <LastScene link={link} heading="Your project could be next." />
    </article>
  );
}
