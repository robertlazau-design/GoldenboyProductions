// Every page but the homepage: one per project (/work/<slug>), one per service
// (/services/<slug>), /work, /about, /trucking-towing-trades and /privacy. They hang
// on the same fence as the homepage (styles under "The wall" in index.css). A film's
// page repaints the fence in that film's color.
import React from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { biography, business, clientApproach, currentProjects, featuredExtras, finishedProjects, nextSteps, posterOf, posterOfSite, privacy, recentWork, replyPromise, services, sunStar, trades, wallCause, wallFlyers, wallWork, type JobPoster, type Package, type Project, type Service, type StoryPhoto, type WallPoster, type WorkKind } from './data';
import { ABOUT_PATH, TAB_ROUTES, TRADES_PATH, WORK_PATH, projectPath, recapPath, servicePath } from './seo';
import { formatRecapDate, recaps, type Recap } from './recaps';
import { isDriveVideo, isYouTubeEmbed } from './media';
import { PAPERS, PhoneTabs, Poster, type Vars } from './home';

export type LinkTo = (to: string) => { href: string; onClick: (e: React.MouseEvent) => void };

// ── Pieces every page uses ─────────────────────────────────────────────────

const TextLink = ({ link, to, children }: { link: LinkTo; to: string; children: React.ReactNode; key?: React.Key }) => (
  <a {...link(to)} className="wall-link">
    {children}
  </a>
);

const isInternal = (to: string) => to.startsWith('/');
const AnyLink = ({ link, to, children, className = 'wall-link' }: { link: LinkTo; to: string; children: React.ReactNode; className?: string }) =>
  isInternal(to) ? <a {...link(to)} className={className}>{children}</a> : <a href={to} target="_blank" rel="noopener" className={className}>{children}</a>;

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const isPosted = (p: JobPoster | undefined): p is JobPoster => !!p;

// Notices: short texts, each on its own torn piece of paper.
function Slips({ items, className = '' }: { items: Array<{ title: string; desc: string }>; className?: string }) {
  return (
    <ul className={`slips ${className}`}>
      {items.map((o, i) => (
        <li key={o.title} className="slip" style={{ '--paper': PAPERS[(i * 2 + 1) % PAPERS.length] } as Vars}>
          <div className="paper">
            <h3>{o.title}</h3>
            <p>{o.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

// Numbered steps, painted straight on the boards. Only for things that happen in order.
function Steps({ items, label }: { items: Array<{ title: string; desc: string }>; label?: string }) {
  return (
    <ol className="steps" aria-label={label} style={{ '--n': items.length } as Vars}>
      {items.map((s, i) => (
        <li key={s.title}>
          <span className="painted" aria-hidden="true">{i + 1}</span>
          <h3>{s.title}</h3>
          <p>{s.desc}</p>
        </li>
      ))}
    </ol>
  );
}

// What happens after someone writes in (nextSteps in data.ts).
export const NextSteps = () => <Steps items={nextSteps} label="What happens next" />;

// Photos pasted up as prints, with torn edges.
function Prints({ photos, credit, className = '' }: { photos: StoryPhoto[]; credit?: string; className?: string }) {
  return (
    <figure className={`prints ${className}`}>
      <div>
        {photos.map((ph, i) => (
          <span key={ph.src} className="print" style={{ '--torn': `url("/home/wall/torn-${(i % 2) + 1}.webp")` } as Vars}>
            <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" width={1200} height={800} />
          </span>
        ))}
      </div>
      {credit && <figcaption>{credit}</figcaption>}
    </figure>
  );
}

// A row of posters from the Work page.
const PosterRow = ({ posters, link, className = '' }: { posters: JobPoster[]; link: LinkTo; className?: string }) => (
  <div className={`poster-row ${className}`} style={{ '--n': posters.length } as Vars}>
    {posters.map(p => (
      <React.Fragment key={p.art}>
        <Poster poster={p} link={link} sizes="(max-width: 760px) 48vw, 32vw" />
      </React.Fragment>
    ))}
  </div>
);

// The bottom of every page: what to do next, and the number painted on the fence.
function Close({ link, heading, cta, steps }: { link: LinkTo; heading: string; cta?: ReturnType<LinkTo> & { label: string }; steps?: boolean }) {
  return (
    <section id="contact-cta" className="wall-sec wall-gap wall-close" data-spot="page-close" aria-label="Get in touch">
      <h2 className="painted flat">{heading}</h2>
      {steps && <NextSteps />}
      <a href={business.phoneHref} className="wall-phone" aria-label={`Call ${business.phoneBare}`}>
        <span className="painted">{business.phoneBare}</span>
      </a>
      <div className="close-row">
        <p>{replyPromise}{!steps && ' Then a 15-minute call, and a written plan and price.'}</p>
        <a {...(cta ? { href: cta.href, onClick: cta.onClick } : link(TAB_ROUTES.contact.path))} className="wall-btn">
          {cta?.label ?? 'Start a project'}
        </a>
      </div>
    </section>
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

export function ProjectPage({ project, link }: { project: Project; link: LinkTo }) {
  const poster = posterOf(project.slug);
  const extra = featuredExtras[project.slug];
  const facts: Array<[string, string]> = [
    ['Kind', project.type],
    ['Year', project.year],
    ['Role', project.role],
    ...(project.client ? [['Client', project.client] as [string, string]] : []),
    ...(project.location ? [['Where', project.location] as [string, string]] : []),
    ...(extra?.facts ?? []),
  ];
  // The next four posters along the wall.
  const films = wallWork.filter(p => p.slug);
  const at = films.findIndex(p => p.slug === project.slug);
  const more = Array.from({ length: 4 }, (_, i) => films[(at + 1 + i) % films.length]).filter(isPosted);
  const videoService = services.find(s => s.slug === 'video-production');
  const nonprofit = services.find(s => s.films);
  const story = trades.stories.find(st => st.project === project.slug);
  const [whole, word] = poster?.em ?? [10, 5];

  return (
    <article className="wall" data-paint={poster?.art}>
      <header className="wall-sec wall-top job-head">
        <TextLink link={link} to={WORK_PATH}>All work</TextLink>
        <h1 className="painted flat" style={{ fontFamily: poster?.face ? `"${poster.face}", "Sprat Condensed", serif` : undefined, '--em': whole, '--em-word': word } as Vars}>
          {project.title}
        </h1>
      </header>

      <div className="wall-sec job">
        {poster && <Poster poster={{ ...poster, to: '#film', cta: 'Watch the film' }} link={link} className="job-poster" sizes="(max-width: 760px) 70vw, 30vw" eager />}
        <section id="film" className="job-film scroll-mt-28" aria-label="The film">
          <ProjectVideo project={project} />
        </section>
        <div className="job-about">
          <h2 className="sr-only">About the project</h2>
          <p>{project.description}</p>
          {videoService && (
            <p className="mt-6">
              {nonprofit?.films?.includes(project.slug) && !project.type.startsWith('PSA')
                ? <TextLink link={link} to={servicePath(nonprofit)}>Nonprofit video production in Portland</TextLink>
                : <TextLink link={link} to={servicePath(videoService)}>Video production in Portland</TextLink>}
            </p>
          )}
        </div>
        <dl className="paper job-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {extra && extra.photos.length > 0 && (
        <section className="wall-sec wall-gap" aria-labelledby="photos-h">
          <h2 id="photos-h" className="painted flat">{extra.kinds.includes('photo') ? 'The photos' : 'Stills'}</h2>
          <Prints photos={extra.photos} credit={extra.credit && (/^stills/i.test(extra.credit) ? extra.credit : `Photos: ${extra.credit}`)} />
        </section>
      )}

      {story && (
        <section className="wall-sec wall-gap" aria-labelledby="bts-h">
          <h2 id="bts-h" className="painted flat">Behind the scenes</h2>
          <p className="wall-intro">{story.text[story.text.length - 1]}</p>
          <Prints photos={story.photos} credit={story.credit} />
          <p className="mt-9">
            <TextLink link={link} to={TRADES_PATH}>More work for trucking, towing and the trades</TextLink>
          </p>
        </section>
      )}

      <section className="wall-sec wall-gap" aria-labelledby="more-h">
        <h2 id="more-h" className="painted flat">More films</h2>
        <PosterRow posters={more} link={link} />
      </section>

      <Close link={link} heading="Planning something similar?" />
    </article>
  );
}

// ── Services ───────────────────────────────────────────────────────────────

// The three website packages, as full flyers: the price, everything in it, and
// phone tabs to tear off. Prices and items come from `packages` in data.ts.
function PackageFlyers({ packages, quote, link }: { packages: Package[]; quote?: ReturnType<LinkTo>; link: LinkTo }) {
  return (
    <ul className="flyers flyers-full">
      {packages.map((pk, i) => (
        <li key={pk.name} className="paper flyer" style={{ '--paper': PAPERS[i % PAPERS.length] } as Vars}>
          <div className="flyer-body">
            <h3 className="flyer-name">{pk.name}</h3>
            <p className="flyer-price">{usd(pk.price)}</p>
            {pk.tag && <p className="flyer-tag">{pk.tag}</p>}
            <p className="mt-4">{pk.summary}</p>
            <ul className="flyer-list">
              {pk.items.map(item => <li key={item}>{item}</li>)}
            </ul>
            {pk.note && <p className="mt-5">{pk.note}</p>}
            <a {...(quote ?? link(TAB_ROUTES.contact.path))} className="flyer-ask">
              Ask about {pk.name}
            </a>
          </div>
          <PhoneTabs label={`Call ${business.phoneBare} about the ${pk.name} website`} torn={wallFlyers[pk.name]?.torn ?? []} />
        </li>
      ))}
    </ul>
  );
}

// The open spot at the end of a row of client posters.
const OpenSpot = ({ text, link }: { text: string; link: LinkTo }) => (
  <article className="site-job">
    <div className="site-open" aria-hidden="true">
      <span className="painted flat">Yours?</span>
    </div>
    <div>
      <h3>This spot is open</h3>
      <p className="mt-3">{text}</p>
      <p className="mt-4">
        <TextLink link={link} to={TAB_ROUTES.contact.path}>Ask for your poster</TextLink>
      </p>
    </div>
  </article>
);

const siteSpot = (from: number) => `Websites start at ${usd(from)}, and you'll see the price in writing before anything gets built.`;

// Films one by one, with what they are: a poster and a few lines each.
function FilmPosters({ slugs, link, spot }: { slugs: string[]; link: LinkTo; spot: string }) {
  return (
    <div className="site-jobs">
      {slugs.map(slug => {
        const project = finishedProjects.find(p => p.slug === slug);
        const poster = posterOf(slug);
        if (!project || !poster) return null;
        return (
          <article key={slug} className="site-job">
            <Poster poster={poster} link={link} sizes="(max-width: 760px) 44vw, 24vw" />
            <div>
              <h3>{project.title}</h3>
              <p className="site-kind">{project.type}, {project.year}</p>
              <p>{project.description}</p>
              <p className="mt-4"><TextLink link={link} to={projectPath(project)}>Watch the film<span className="sr-only">: {project.title}</span></TextLink></p>
            </div>
          </article>
        );
      })}
      <OpenSpot text={spot} link={link} />
    </div>
  );
}

// Client websites: a poster each, with the real homepage underneath.
function SitePosters({ sites, link, from }: { sites: NonNullable<Service['sites']>; link: LinkTo; from?: number }) {
  return (
    <div className="site-jobs">
      {sites.map(site => {
        const poster = posterOfSite(site.url);
        const domain = site.url.replace(/^https?:\/\/(www\.)?/, '');
        return (
          <article key={site.url} className="site-job">
            {poster && <Poster poster={poster} link={link} sizes="(max-width: 760px) 44vw, 24vw" />}
            <div>
              <h3>{site.name}</h3>
              <p className="site-kind">{site.type}, {site.location}</p>
              <p>{site.desc}</p>
              {site.result && <p className="mt-3">{site.result}</p>}
              <p className="mt-4">
                <a href={site.url} target="_blank" rel="noopener" className="wall-link">Visit {domain}</a>
              </p>
            </div>
          </article>
        );
      })}
      {from && <OpenSpot text={siteSpot(from)} link={link} />}
    </div>
  );
}

// Media consulting: the offerings as a page of a script that someone has marked up.
function ScriptPage({ items }: { items: Service['offerings'] }) {
  return (
    <div className="paper script">
      <ol>
        {items.map((o, i) => (
          <li key={o.title}>
            <h3>
              {o.title}
              {/* pencil: a ring, an underline, a double underline, a tick */}
              <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true" className={`pencil pencil-${i % 4}`}>
                <path
                  d={[
                    'M34 60C-18 42 8 10 120 7S392 4 396 38 250 78 130 74 14 62 22 36',
                    'M4 66C90 58 250 72 396 60',
                    'M4 60C120 70 280 52 396 62M18 74C130 80 250 66 372 74',
                    'M30 62C2 40 40 8 190 6S398 18 394 44 210 80 80 70',
                  ][i % 4]}
                />
              </svg>
            </h3>
            <p>{o.desc}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// `quote` opens the contact form with this service already picked.
export function ServicePage({ service, link, quote }: { service: Service; link: LinkTo; quote?: ReturnType<LinkTo> }) {
  const work = service.projectSlugs.map(posterOf).filter(isPosted);
  const others = services.filter(s => s.slug !== service.slug);
  const consulting = service.slug === 'media-consulting';
  const hero: WallPoster[] = consulting
    ? []
    : service.films
      ? [wallCause]
      : (service.sites ? ['paw', 'towguys'] : ['hayes', 'dis']).map(art => wallWork.find(p => p.art === art)).filter(isPosted);
  const nonprofit = services.find(s => s.films);

  return (
    <article className="wall">
      <header className={`wall-sec wall-top service-head ${hero.length ? '' : 'is-plain'}`}>
        <div>
          <h1 className="painted flat">{service.heading}</h1>
          <div className="service-intro">
            {service.intro.map(p => <p key={p}>{p}</p>)}
            <p className="flex flex-wrap items-center gap-x-7 gap-y-4 pt-2">
              <a {...(quote ?? link(TAB_ROUTES.contact.path))} className="wall-btn">Get a quote</a>
              {service.packages && <a href="#packages" className="wall-link">Prices</a>}
              {(work.length > 0 || service.sites || service.films) && <a href="#results" className="wall-link">{service.sites ? 'Client websites' : service.films ? 'See the films' : 'See the work'}</a>}
            </p>
          </div>
        </div>
        {hero.length > 0 && (
          <div className={`service-posters ${hero.length === 1 ? 'is-one' : ''}`}>
            {hero.map(p => (
              <React.Fragment key={p.art}>
                <Poster poster={p} link={link} sizes={hero.length === 1 ? '(max-width: 760px) 86vw, 38vw' : '(max-width: 760px) 48vw, 28vw'} eager first={hero.length === 1} />
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {service.films && (
        <section className="wall-sec wall-gap" id="results" aria-labelledby="films-h">
          <h2 id="films-h" className="painted flat">Films about people doing good work</h2>
          <FilmPosters slugs={service.films} link={link} spot="Tell Robert who you serve and what the film has to do. You'll have a written plan and price before anyone films." />
        </section>
      )}

      {service.sites && service.sites.length > 0 && (
        <section className="wall-sec wall-gap" id="results" aria-labelledby="sites-h">
          <h2 id="sites-h" className="painted flat">Websites Robert builds and looks after</h2>
          <p className="wall-intro">Live sites for real local businesses, designed for the phone first and built to be found on Google. Lift a poster to see the real homepage.</p>
          <SitePosters sites={service.sites} link={link} from={service.packages?.[0].price} />
        </section>
      )}

      {service.packages && (
        <section className="wall-sec wall-gap scroll-mt-8" id="packages" aria-labelledby="packages-h">
          <h2 id="packages-h" className="painted flat">What a small business website costs</h2>
          <p className="wall-intro">Clear prices for the build. Every package starts the same way: a 15-minute call, then a written plan and price.</p>
          <PackageFlyers packages={service.packages} quote={quote} link={link} />
          <p className="wall-intro mt-10">
            Run a trucking, towing or trade business? <TextLink link={link} to={TRADES_PATH}>See the work for businesses like yours</TextLink>.
          </p>
        </section>
      )}

      {service.hub && (
        <section className="wall-sec wall-gap hub" aria-labelledby="hub-h">
          <div>
            <h2 id="hub-h" className="painted flat">{service.hub.heading}</h2>
            {service.hub.text.map(t => <p key={t} className="mt-5">{t}</p>)}
            <p className="mt-7">
              <a href={service.hub.url} target="_blank" rel="noopener" className="wall-btn">{service.hub.label}</a>
            </p>
          </div>
          <div className="hub-phone">
            <img src={service.hub.image} alt={service.hub.alt} loading="lazy" decoding="async" width={540} height={1169} />
          </div>
        </section>
      )}

      {consulting ? (
        <section className="wall-sec script-sec" aria-labelledby="included-h">
          <h2 id="included-h" className="sr-only">What Robert can help with</h2>
          <ScriptPage items={service.offerings} />
        </section>
      ) : (
        <section className="wall-sec wall-gap" aria-labelledby="included-h">
          <h2 id="included-h" className="painted flat">{service.offeringsHeading ?? (service.sites ? "What's included" : 'What Robert makes')}</h2>
          <Slips items={service.offerings} />
          {work.length > 0 && nonprofit && (
            <p className="wall-intro mt-10">
              Run a nonprofit? <TextLink link={link} to={servicePath(nonprofit)}>See nonprofit video production</TextLink>.
            </p>
          )}
        </section>
      )}

      {work.length > 0 && (
        <section id="results" className="wall-sec wall-gap" aria-labelledby="work-h">
          <h2 id="work-h" className="painted flat">Lift a poster, watch the film</h2>
          <PosterRow posters={work} link={link} className="is-six" />
          <p className="mt-9"><TextLink link={link} to={WORK_PATH}>See all the work</TextLink></p>
        </section>
      )}

      <section className="wall-sec wall-gap" aria-labelledby="how-h">
        <h2 id="how-h" className="painted flat">How it works</h2>
        <Steps items={service.steps ?? clientApproach.points} />
      </section>

      {service.faqs && (
        <section className="wall-sec wall-gap" aria-labelledby="faq-h">
          <div className="paper sheet">
            <h2 id="faq-h" className="sheet-title">Questions nonprofits ask</h2>
            {service.faqs.map(f => (
              <section key={f.question}>
                <h3>{f.question}</h3>
                <div><p>{f.answer}</p></div>
              </section>
            ))}
          </div>
        </section>
      )}

      <nav className="wall-sec more-links" aria-label="Other services">
        {others.map(s => <TextLink key={s.slug} link={link} to={servicePath(s)}>{s.name}</TextLink>)}
        <TextLink link={link} to={TRADES_PATH}>Trucking, towing &amp; trades</TextLink>
        <TextLink link={link} to={ABOUT_PATH}>About Robert</TextLink>
      </nav>

      <Close link={link} heading={service.films ? 'Get your people up there' : 'Get your name up there'} cta={quote && { ...quote, label: 'Get a quote' }} />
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

  return (
    <article className="wall">
      <header className="wall-sec wall-top trades-head">
        <p className="snipe snipe-line">{trades.kicker}</p>
        <h1 className="painted flat">{trades.heading}</h1>
        <div className="service-intro">
          {trades.intro.map(p => <p key={p}>{p}</p>)}
          <p className="flex flex-wrap items-center gap-x-7 gap-y-4 pt-2">
            <a {...link(TAB_ROUTES.contact.path)} className="wall-btn">Start a project</a>
            <a href="#stories" className="wall-link">Behind the scenes</a>
          </p>
        </div>
      </header>

      <section className="wall-sec wall-gap" aria-labelledby="work-h">
        <h2 id="work-h" className="painted flat">Clients who haul, tow and build</h2>
        <div className="site-jobs">
          {trades.work.map(w => {
            const poster = wallWork.find(p => p.art === TRADE_ART[w.name]);
            return (
              <article key={w.name} className="site-job">
                {poster && <Poster poster={posterOfSite(poster.to) ?? poster} link={link} sizes="(max-width: 760px) 44vw, 24vw" />}
                <div>
                  <h3>{w.name}</h3>
                  <p className="site-kind">{w.what}{w.where ? `, ${w.where}` : ''}</p>
                  <p>{w.desc}</p>
                  {w.to && <p className="mt-4"><AnyLink link={link} to={w.to}>{w.label}</AnyLink></p>}
                </div>
              </article>
            );
          })}
          {starter && <OpenSpot text={siteSpot(starter.price)} link={link} />}
        </div>
      </section>

      <section className="wall-sec wall-gap" aria-labelledby="needs-h">
        <h2 id="needs-h" className="painted flat">Built for the way your customers find you</h2>
        <Slips items={trades.needs} className="is-four" />
      </section>

      <section id="stories" className="wall-sec wall-gap scroll-mt-8" aria-labelledby="stories-h">
        <h2 id="stories-h" className="painted flat">Two jobs, start to finish</h2>
        {trades.stories.map(st => (
          <article key={st.slug} className="story" aria-labelledby={`story-${st.slug}`}>
            <div>
              <span className="slug">{st.slugline}</span>
              <h3 id={`story-${st.slug}`}>{st.heading}</h3>
              {st.text.map(t => <p key={t} className="mt-4">{t}</p>)}
              <p className="mt-6"><AnyLink link={link} to={st.link.to}>{st.link.label}</AnyLink></p>
            </div>
            <Prints photos={st.photos} credit={st.credit} />
          </article>
        ))}
      </section>

      {web && starter && standard && signature && (
        <section className="wall-sec wall-gap" aria-labelledby="price-h">
          <h2 id="price-h" className="painted flat">What a site costs</h2>
          <p className="wall-intro">
            Websites start at {usd(starter.price)}. Most clients start with {standard.name} at {usd(standard.price)}: a page for every service, a quote form and full local SEO. {signature.name}, at {usd(signature.price)}, adds a half-day Golden Boy shoot of your crew and equipment.
          </p>
          <p className="mt-6"><TextLink link={link} to={`${servicePath(web)}#packages`}>See all three packages</TextLink></p>
        </section>
      )}

      <Close link={link} heading="Tell Robert what you haul, fix or build" steps />
    </article>
  );
}

// ── About ──────────────────────────────────────────────────────────────────

export function AboutPage({ link }: { link: LinkTo }) {
  return (
    <article className="wall">
      <header className="wall-sec wall-top about-head">
        <img
          src="/home/wall/print-robert-912.webp"
          srcSet="/home/wall/print-robert-480.webp 480w, /home/wall/print-robert-912.webp 912w"
          sizes="(max-width: 760px) 80vw, 38vw"
          width={912}
          height={1322}
          alt="Robert Lazau, director and producer in Portland, Oregon"
          fetchPriority="high"
        />
        <div>
          <h1 className="painted flat">About Robert Lazau</h1>
          <div className="service-intro">
            {biography.text.split('\n\n').map(p => <p key={p}>{p}</p>)}
          </div>
        </div>
      </header>

      <figure className="wall-sec wall-gap about-quote">
        <blockquote className="painted flat">{biography.quote}</blockquote>
        <figcaption>Robert Lazau</figcaption>
      </figure>

      <section className="wall-sec wall-gap" aria-labelledby="how-h">
        <h2 id="how-h" className="painted flat">{clientApproach.title}</h2>
        <p className="wall-intro">{clientApproach.text}</p>
        <Steps items={clientApproach.points} />
      </section>

      <section className="wall-sec wall-gap about-sun" aria-labelledby="sun-h">
        <span role="img" aria-label="Golden Boy Productions sun star logo" className="painted-sun" />
        <div>
          <h2 id="sun-h" className="painted flat">{sunStar.title}</h2>
          {sunStar.text.map(p => <p key={p} className="mt-5">{p}</p>)}
        </div>
      </section>

      <nav className="wall-sec more-links" aria-label="Services">
        {services.map(s => <TextLink key={s.slug} link={link} to={servicePath(s)}>{s.name}</TextLink>)}
        <TextLink link={link} to={WORK_PATH}>See the work</TextLink>
      </nav>

      <Close link={link} heading="Work with Robert" />
    </article>
  );
}

// What the site collects and who sees it (privacy in data.ts). Keep it true to the code.
export function PrivacyPage() {
  const linkClass = 'underline underline-offset-4 decoration-2 hover:text-accent transition-colors';
  return (
    <article className="wall">
      <div className="wall-sec wall-top wall-end">
        <div className="paper sheet">
          <h1>Privacy</h1>
          <p>Updated {privacy.updated}</p>
          <p className="sheet-lead">{privacy.intro}</p>
          {privacy.sections.map(s => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              <div>
                {s.text.map(p => <p key={p}>{p}</p>)}
                {s.contact && (
                  <p className="flex flex-wrap gap-x-8 gap-y-3">
                    <a href="mailto:robertlazau@gmail.com" className={linkClass}>robertlazau@gmail.com</a>
                    <a href={business.phoneHref} className={linkClass}><span className="sr-only">Call </span>{business.phone}</a>
                  </p>
                )}
                {s.links && (
                  <p className="flex flex-wrap gap-x-8 gap-y-3">
                    {s.links.map(l => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener" className={linkClass}>{l.label}</a>
                    ))}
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
type Entry = { title: string; kinds: WorkKind[]; what: string; date: string; role?: string; desc: string; to: string; label: string };

// The programme: every job in words, newest first. Films come from finishedProjects,
// the rest from recentWork; the Armadas commercial has no page of its own yet.
const armadas = trades.work.find(w => w.name === 'Armadas Exterior');
const ENTRIES: Entry[] = [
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
  ...recentWork.map(r => ({ title: r.title, kinds: r.kinds, what: r.label, date: r.date, role: r.role, desc: r.description, to: r.url, label: 'Visit the site' })),
  ...(armadas ? [{ title: armadas.name, kinds: ['film'] as WorkKind[], what: armadas.what, date: '', desc: armadas.desc, to: TAB_ROUTES.contact.path, label: 'Get a commercial' }] : []),
];

// Which sheets are printed twice the size, for each filter, so the wall comes out
// as a full rectangle, four sheets wide. Check these after adding a poster.
const BIG: Record<WorkFilter, number[]> = { all: [0, 5, 10], film: [0], photo: [0, 1], website: [0, 3] };

export function WorkPage({ link }: { link: LinkTo }) {
  const [filter, setFilter] = React.useState<WorkFilter>('all');
  const shows = (kinds: WorkKind[]) => filter === 'all' || kinds.includes(filter);
  const filters: Array<[WorkFilter, string]> = [['all', 'Everything'], ['film', 'Films'], ['photo', 'Photos'], ['website', 'Websites']];
  const count = (k: WorkFilter) => wallWork.filter(p => k === 'all' || p.kinds.includes(k)).length;
  const posters = wallWork.filter(p => shows(p.kinds));
  const videoService = services.find(s => s.slug === 'video-production');
  const webService = services.find(s => s.slug === 'web-design');

  return (
    <article className="wall">
      <header className="wall-sec wall-top work-head">
        <h1 className="painted flat">Films, photos and websites made around Portland</h1>
        <div>
          <p>Every job gets a poster. Lift one to see what's under it. The work is for businesses, nonprofits and cities around Portland and Gresham.</p>
          <div role="group" aria-label="Filter the work" className="tabs">
            {filters.map(([k, name]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {name} <span>{count(k)}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="wall-sec hoarding" aria-label="Posters">
        {posters.map((p, i) => (
          <React.Fragment key={p.art}>
            <Poster
              poster={p}
              link={link}
              className={BIG[filter].includes(i) ? 'is-big' : ''}
              sizes={BIG[filter].includes(i) ? '(max-width: 760px) 98vw, 48vw' : '(max-width: 760px) 49vw, 25vw'}
              eager={i < 3}
            />
          </React.Fragment>
        ))}
      </section>

      <section id="films" className="wall-sec wall-gap scroll-mt-8" aria-labelledby="list-h">
        <div className="paper programme">
          <h2 id="list-h">The full list</h2>
          <ul>
            {ENTRIES.filter(e => shows(e.kinds)).map(e => (
              <li key={e.title}>
                <h3>{e.title}</h3>
                <p>{[e.what, e.date].filter(Boolean).join(', ')}</p>
                <div>
                  <p>{e.desc}</p>
                  {e.role && <p>Role: {e.role}</p>}
                </div>
                <AnyLink link={link} to={e.to}>{e.label}<span className="sr-only">: {e.title}</span></AnyLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {currentProjects.length > 0 && filter === 'all' && (
        <section className="wall-sec wall-gap" aria-labelledby="in-production">
          <h2 id="in-production" className="painted flat">In production</h2>
          <Slips items={currentProjects.map(p => ({ title: p.title, desc: `${p.type}. ${p.description} ${p.status}` }))} />
        </section>
      )}

      <nav className="wall-sec more-links" aria-label="Services">
        {videoService && <TextLink link={link} to={servicePath(videoService)}>Video production in Portland</TextLink>}
        {webService && <TextLink link={link} to={servicePath(webService)}>Web design in Portland and Gresham</TextLink>}
      </nav>

      <Close link={link} heading="Have a project in mind?" />
    </article>
  );
}

// ── Project recaps (off the site until January 2027; see HIDDEN_TABS in seo.ts) ──

// /recaps: every project recap, newest first.
export function RecapsPage({ link }: { link: LinkTo }) {
  return (
    <article className="wall">
      <header className="wall-sec wall-top">
        <h1 className="painted flat">Behind the work</h1>
        <p className="wall-intro">
          After every project, Robert sits down to talk it through: what went right, what surprised him and what caught him off guard. Each recap has the
          interview, behind-the-scenes photos and video from the set, and a link to the finished work.
        </p>
      </header>

      {recaps.length > 0 ? (
        <section className="wall-sec recaps" aria-label="All recaps">
          {recaps.map(r => (
            <a key={r.slug} {...link(recapPath(r))} className="paper recap-card">
              {r.cover && <img src={r.cover} alt={`Behind the scenes of ${r.title}`} loading="lazy" />}
              <h2>{r.title}</h2>
              <p>{[r.client, formatRecapDate(r.date)].filter(Boolean).join(', ')}</p>
              {r.summary && <p className="mt-3">{r.summary}</p>}
            </a>
          ))}
        </section>
      ) : (
        <section className="wall-sec wall-gap" aria-labelledby="covers-h">
          <h2 id="covers-h" className="painted flat">What every recap covers</h2>
          <Slips
            className="is-four"
            items={[
              { title: 'The interview', desc: 'Robert on camera, talking through the project start to finish.' },
              { title: 'Wins', desc: 'What worked, and what the client got out of it.' },
              { title: 'Surprises', desc: "What he didn't see coming, and how the team handled it." },
              { title: 'From the set', desc: 'Behind-the-scenes photos and video from every shoot.' },
            ]}
          />
          <p className="mt-10">First recaps in January 2027. <TextLink link={link} to={WORK_PATH}>See the finished work</TextLink></p>
        </section>
      )}

      <Close link={link} heading="Your project could be next" />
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
    <article className="wall" data-paint={poster?.art}>
      <header className="wall-sec wall-top">
        <TextLink link={link} to={TAB_ROUTES.recaps.path}>All recaps</TextLink>
        <h1 className="painted flat mt-6">{recap.title}</h1>
        {meta && <p className="mt-6">{meta}</p>}
        {recap.summary && <p className="wall-intro">{recap.summary}</p>}
      </header>

      {recap.video && (
        <section className="wall-sec" aria-label="Recap interview">
          <div className="job-film"><RecapVideo recap={recap} /></div>
        </section>
      )}

      {recap.sections.length > 0 && (
        <section className="wall-sec wall-gap" aria-label="The recap">
          <div className="paper sheet">
            {recap.sections.map(sec => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                <div>{sec.paragraphs.map(p => <p key={p}>{p}</p>)}</div>
              </section>
            ))}
          </div>
        </section>
      )}

      {recap.photos.length > 0 && (
        <section className="wall-sec wall-gap" aria-labelledby="set-h">
          <h2 id="set-h" className="painted flat">Behind the scenes</h2>
          <Prints
            photos={recap.photos.map(ph => ({ src: ph.src, alt: ph.caption || `Behind the scenes of ${recap.title}` }))}
            credit={recap.photographer ? `Photos by ${recap.photographer}` : undefined}
          />
        </section>
      )}

      {poster && (
        <section className="wall-sec wall-gap" aria-labelledby="done-h">
          <h2 id="done-h" className="painted flat">The finished work</h2>
          <PosterRow posters={[poster]} link={link} />
        </section>
      )}

      {others.length > 0 && (
        <nav className="wall-sec more-links" aria-label="More recaps">
          {others.map(r => <TextLink key={r.slug} link={link} to={recapPath(r)}>{r.title}</TextLink>)}
        </nav>
      )}

      <Close link={link} heading="Your project could be next" />
    </article>
  );
}
