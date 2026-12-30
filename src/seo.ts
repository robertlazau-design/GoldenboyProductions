// Routing and per-page search metadata. Used by the app when navigating and
// by scripts/prerender.mjs when it writes a static HTML file for each page.
import { faqs, finishedProjects, recentWork, services, shots, biography, gresham, royalBrand, trades, wallWork, type Project, type Service } from './data';
import { recaps, type Recap } from './recaps';

export const SITE_URL = 'https://www.robertlazau.com';

export type Tab = 'home' | 'movies' | 'recaps' | 'contact';

// Tabs taken off the site for now: hidden from the menus and the sitemap, and
// vercel.json sends their old URLs elsewhere. Remove a tab from this list (and
// its redirect in vercel.json) to bring it back.
export const HIDDEN_TABS: Tab[] = ['movies', 'recaps'];
export const isTabShown = (tab: Tab) => !HIDDEN_TABS.includes(tab);

export const TAB_ROUTES: Record<Tab, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'Golden Boy Productions | Portland Video & Web Design',
    description:
      'Portland video production and web design. Robert Lazau makes films, photos and websites for businesses in Portland and Gresham, Oregon. Call (503) 863-8966.',
  },
  movies: {
    path: '/favorite-movies',
    title: 'Favorite Movies | Robert Lazau',
    description:
      'Films that shaped director Robert Lazau, with notes on why they matter. Recommend a movie for Robert to watch next.',
  },
  recaps: {
    path: '/recaps',
    title: 'Project Recaps | Robert Lazau, Golden Boy Productions',
    description:
      'After every project, Robert Lazau talks through the wins, the surprises and what caught him off guard, with behind-the-scenes photos and video.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Robert Lazau | Golden Boy Productions, Portland',
    description:
      'Call (503) 863-8966 or send a message about a video, photos or a website in Portland or Gresham. Robert Lazau replies himself, within one business day.',
  },
};

export const ABOUT_PATH = '/about';
export const WORK_PATH = '/work';
export const TRADES_PATH = '/trucking-towing-trades';
export const GRESHAM_PATH = '/gresham';
export const ROYAL_PATH = '/work/royal-brand';
export const PRIVACY_PATH = '/privacy';
export const projectPath = (p: Project) => `/work/${p.slug}`;
export const servicePath = (s: Service) => `/services/${s.slug}`;
export const recapPath = (r: Recap) => `/recaps/${r.slug}`;

export type Page =
  | { kind: 'tab'; tab: Tab }
  | { kind: 'about' }
  | { kind: 'work' }
  | { kind: 'trades' }
  | { kind: 'gresham' }
  | { kind: 'royal' }
  | { kind: 'privacy' }
  | { kind: 'project'; project: Project }
  | { kind: 'service'; service: Service }
  | { kind: 'recap'; recap: Recap };

export const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

export const pageFromPath = (pathname: string): Page => {
  const path = normalizePath(pathname);
  if (path === ABOUT_PATH) return { kind: 'about' };
  if (path === WORK_PATH) return { kind: 'work' };
  if (path === TRADES_PATH) return { kind: 'trades' };
  if (path === GRESHAM_PATH) return { kind: 'gresham' };
  if (path === ROYAL_PATH) return { kind: 'royal' };
  if (path === PRIVACY_PATH) return { kind: 'privacy' };
  const project = finishedProjects.find(p => projectPath(p) === path);
  if (project) return { kind: 'project', project };
  const service = services.find(s => servicePath(s) === path);
  if (service) return { kind: 'service', service };
  const recap = recaps.find(r => recapPath(r) === path);
  if (recap) return { kind: 'recap', recap };
  const tab = (Object.keys(TAB_ROUTES) as Tab[]).find(t => TAB_ROUTES[t].path === path);
  return { kind: 'tab', tab: tab ?? 'home' };
};

// Every page the site serves, in sitemap order.
export const ALL_PATHS: string[] = [
  '/',
  WORK_PATH,
  ABOUT_PATH,
  ...services.map(servicePath),
  TRADES_PATH,
  GRESHAM_PATH,
  ROYAL_PATH,
  ...finishedProjects.map(projectPath),
  ...(isTabShown('recaps') ? [TAB_ROUTES.recaps.path, ...recaps.map(recapPath)] : []),
  TAB_ROUTES.contact.path,
  ...(isTabShown('movies') ? [TAB_ROUTES.movies.path] : []),
  PRIVACY_PATH,
];

// The first option that fits within max characters (the last one if none does).
const fit = (max: number, ...options: string[]) => options.find((o) => o.length <= max) ?? options[options.length - 1];

export const pageMeta = (page: Page): { path: string; title: string; description: string } => {
  switch (page.kind) {
    case 'tab':
      return TAB_ROUTES[page.tab];
    case 'about':
      return {
        path: ABOUT_PATH,
        title: 'About Robert Lazau | Portland Director & Producer',
        description:
          'Robert Lazau is a director and producer in Portland, Oregon. He founded Golden Boy Productions to film the stories happening in his own backyard.',
      };
    case 'work':
      return {
        path: WORK_PATH,
        title: 'Portland Films, Photos & Websites | Golden Boy Productions',
        description:
          'Commercials, nonprofit films, PSAs, photo shoots and websites by Robert Lazau for businesses, nonprofits and cities in Portland and Gresham, Oregon.',
      };
    case 'project': {
      const p = page.project;
      return {
        path: projectPath(p),
        // Keep titles to 60 characters and descriptions to 155 so Google shows them whole.
        title: fit(60, `${p.title}: ${p.type} | Robert Lazau`, `${p.title} | Robert Lazau`),
        description: fit(155, `${p.description} By Robert Lazau, Golden Boy Productions.`, `${p.description} By Robert Lazau.`, p.description),
      };
    }
    case 'trades':
      return {
        path: TRADES_PATH,
        title: fit(60, 'Website Design for Trucking, Towing & Trades | Golden Boy', 'Trucking, Towing & Trades Websites | Golden Boy'),
        description: fit(155,
          'Website design, film and photos for towing companies, haulers and contractors in Portland and Gresham. Clients include Tow Guys and FX4 Logistics.',
          'Website design, film and photos for towing companies, haulers and contractors in Portland and Gresham.'),
      };
    case 'gresham':
      // The web design page already answers "web design gresham": this one leads with film.
      return {
        path: GRESHAM_PATH,
        title: 'Gresham Video Production & Websites | Golden Boy',
        description:
          'Films, photos and websites made in Gresham, Oregon: EMOPI, Hive Recovery, Tow Guys and Matman Trucking. Video from $2,800, websites from $950.',
      };
    case 'royal':
      return {
        path: ROYAL_PATH,
        title: 'Royal Brand Woodworking Website & Photos | Golden Boy',
        description:
          "One cabinet door, photographed from the first cut to the last sanding, and the Portland woodworking shop's website that Robert Lazau built around it.",
      };
    case 'privacy':
      return {
        path: PRIVACY_PATH,
        title: 'Privacy | Golden Boy Productions',
        description:
          'What robertlazau.com collects when you visit or send a message, who else sees it, and how to have your information corrected or deleted.',
      };
    case 'service':
      return { path: servicePath(page.service), title: page.service.title, description: page.service.description };
    case 'recap': {
      const r = page.recap;
      return {
        path: recapPath(r),
        title: `${r.title}: Project Recap | Robert Lazau`,
        description: r.summary || `Robert Lazau looks back on ${r.title}: the wins, the surprises and what caught him off guard, with behind-the-scenes photos.`,
      };
    }
  }
};

export const canonicalUrl = (path: string) => `${SITE_URL}${path}`;

// The picture people see when a page's link is shared (made by scripts/gold/share.py).
// Films, Royal Brand, and the services in this list, have their own. Everything else uses the site's.
const SHARED = ['video-production', 'nonprofit-video', 'web-design'];
// Three of them use a different shot from the page's own opening, so they need their own words.
const SHARED_ALT: Record<string, string> = {
  'royal-brand': 'Two hands and a hammer over a cabinet door at Royal Brand Woodworking',
  emopi: 'Someone climbing an indoor bouldering wall, from the EMOPI film',
  'video-production': 'A person beside a white horse in a barn, from the film Hayes Hustle',
};
export const shareOf = (page: Page): { src: string; alt: string } => {
  const own = page.kind === 'project' ? page.project.slug : page.kind === 'trades' ? 'trucking-towing-trades' : page.kind === 'gresham' ? 'gresham' : page.kind === 'royal' ? 'royal-brand' : page.kind === 'service' && SHARED.includes(page.service.slug) ? page.service.slug : '';
  const shot = own && shots[page.kind === 'trades' ? 'trades' : own];
  return shot
    ? { src: `/share/${own}.jpg`, alt: `${SHARED_ALT[own] ?? shot.alt}.` }
    : { src: '/share/golden-boy.jpg', alt: 'Robert Lazau in the light of a projector with his films floating around him, and the words Golden Boy' };
};

const ORG = { '@type': 'Organization', name: 'Golden Boy Productions', url: `${SITE_URL}/` };
const PERSON = { '@type': 'Person', name: 'Robert Lazau', url: `${SITE_URL}/` };
const AREA = ['Portland, OR', 'Gresham, OR', 'Fairview, OR', 'Pacific Northwest', 'Tigard, OR', 'Oregon'];

const faqPage = (items: Array<{ question: string; answer: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});

const breadcrumbs = (items: Array<[string, string]>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: canonicalUrl(path),
  })),
});

// Page-specific structured data, written into the prerendered HTML.
export const pageJsonLd = (page: Page): object[] => {
  switch (page.kind) {
    case 'tab':
      if (page.tab === 'recaps') {
        return [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Project Recaps',
            url: canonicalUrl(TAB_ROUTES.recaps.path),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: recaps.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.title, url: canonicalUrl(recapPath(r)) })),
            },
          },
          breadcrumbs([['Home', '/'], ['Project Recaps', TAB_ROUTES.recaps.path]]),
        ];
      }
      return page.tab === 'home'
        ? [faqPage(faqs)]
        : [];
    case 'about':
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          url: canonicalUrl(ABOUT_PATH),
          mainEntity: { ...PERSON, jobTitle: ['Director', 'Producer'], worksFor: ORG, description: biography.text.split('\n\n')[0] },
        },
        breadcrumbs([['Home', '/'], ['About', ABOUT_PATH]]),
      ];
    case 'work':
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Work',
          url: canonicalUrl(WORK_PATH),
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: [
              ...finishedProjects.map(p => ({ name: p.title, url: canonicalUrl(projectPath(p)) })),
              ...recentWork.map(r => ({ name: r.kinds.includes('website') ? `${r.title} website` : r.title, url: r.page ? canonicalUrl(r.page) : r.url })),
            ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })),
          },
        },
        breadcrumbs([['Home', '/'], ['Work', WORK_PATH]]),
      ];
    case 'project': {
      const p = page.project;
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          genre: p.type,
          description: p.description,
          url: canonicalUrl(projectPath(p)),
          image: canonicalUrl(p.image),
          dateCreated: p.year,
          creator: PERSON,
          producer: ORG,
          ...(p.client ? { sourceOrganization: { '@type': 'Organization', name: p.client } } : {}),
          ...(p.location ? { locationCreated: { '@type': 'Place', name: p.location } } : {}),
        },
        // Tells Google the page is for watching this film. It needs the real date the video went up.
        ...(p.video && p.uploaded
          ? [{
              '@context': 'https://schema.org',
              '@type': 'VideoObject',
              name: p.title,
              description: p.description,
              thumbnailUrl: [canonicalUrl(shots[p.slug] ? `/cuts/${shots[p.slug].art}.webp` : p.image)],
              uploadDate: p.uploaded,
              ...(p.length ? { duration: p.length } : {}),
              embedUrl: p.video,
              creator: PERSON,
              productionCompany: ORG,
            }]
          : []),
        breadcrumbs([['Home', '/'], ['Work', WORK_PATH], [p.title, projectPath(p)]]),
      ];
    }
    case 'trades':
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Website design, film and photos for trucking, towing and the trades',
          url: canonicalUrl(TRADES_PATH),
          about: ['Trucking', 'Towing', 'Skilled trades'].map(name => ({ '@type': 'Thing', name })),
          provider: ORG,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: trades.work.map((w, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `${w.name}: ${w.what}`,
              ...(w.to ? { url: w.to.startsWith('/') ? canonicalUrl(w.to) : w.to } : {}),
            })),
          },
        },
        breadcrumbs([['Home', '/'], ['Trucking, Towing & Trades', TRADES_PATH]]),
      ];
    case 'gresham':
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: gresham.heading,
          url: canonicalUrl(GRESHAM_PATH),
          about: { '@type': 'City', name: 'Gresham', containedInPlace: { '@type': 'State', name: 'Oregon' } },
          provider: ORG,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: gresham.jobs.map((k, i) => {
              const j = wallWork.find(w => (w.slug ?? w.art) === k)!;
              return { '@type': 'ListItem', position: i + 1, name: j.title, url: j.to.startsWith('/') ? canonicalUrl(j.to) : j.to };
            }),
          },
        },
        breadcrumbs([['Home', '/'], ['Gresham', GRESHAM_PATH]]),
      ];
    case 'royal':
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: `${royalBrand.title} website and photos`,
          url: canonicalUrl(ROYAL_PATH),
          image: canonicalUrl('/cuts/royal-brand.webp'),
          about: { '@type': 'Organization', name: royalBrand.title, url: royalBrand.site },
          creator: PERSON,
          contributor: { '@type': 'Organization', name: 'Grant Pauli Photography' },
          provider: ORG,
        },
        breadcrumbs([['Home', '/'], ['Work', WORK_PATH], [royalBrand.title, ROYAL_PATH]]),
      ];
    case 'privacy':
      return [breadcrumbs([['Home', '/'], ['Privacy', PRIVACY_PATH]])];
    case 'service': {
      const s = page.service;
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.name,
          serviceType: s.name,
          description: s.description,
          url: canonicalUrl(servicePath(s)),
          provider: ORG,
          areaServed: AREA,
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: s.name,
            itemListElement: [
              ...(s.packages ?? []).map(pk => ({
                '@type': 'Offer',
                name: `${pk.name} website package`,
                price: pk.price,
                priceCurrency: 'USD',
                description: pk.summary,
                itemOffered: { '@type': 'Service', name: `${pk.name} website`, description: pk.items.join('; ') },
              })),
              ...(s.start
                ? [{
                    '@type': 'Offer',
                    name: s.start.name,
                    priceSpecification: { '@type': 'PriceSpecification', minPrice: s.start.price, priceCurrency: 'USD' },
                    description: s.start.summary,
                    itemOffered: { '@type': 'Service', name: s.start.name, description: s.start.items.join('; ') },
                  }]
                : []),
              ...s.offerings.map(o => ({
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: o.title, description: o.desc },
              })),
            ],
          },
        },
        breadcrumbs([['Home', '/'], [s.name, servicePath(s)]]),
        ...(s.faqs ? [faqPage(s.faqs)] : []),
      ];
    }
    case 'recap': {
      const r = page.recap;
      const url = canonicalUrl(recapPath(r));
      const image = r.cover ? (r.cover.startsWith('/') ? canonicalUrl(r.cover) : r.cover) : undefined;
      const project = finishedProjects.find(p => p.slug === r.project);
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${r.title}: Project Recap`,
          description: r.summary,
          url,
          ...(image ? { image } : {}),
          ...(r.date ? { datePublished: r.date } : {}),
          author: PERSON,
          publisher: ORG,
          ...(project ? { about: { '@type': 'CreativeWork', name: project.title, url: canonicalUrl(projectPath(project)) } } : {}),
          ...(r.video && image && r.date
            ? { video: { '@type': 'VideoObject', name: `${r.title}: Project Recap`, description: r.summary || r.title, thumbnailUrl: image, uploadDate: r.date, embedUrl: r.video } }
            : {}),
        },
        breadcrumbs([['Home', '/'], ['Project Recaps', TAB_ROUTES.recaps.path], [r.title, recapPath(r)]]),
      ];
    }
  }
};
