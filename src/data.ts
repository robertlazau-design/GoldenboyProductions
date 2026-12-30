import robertPortrait from '../assets/robert_portrait.webp';
import type { Shot } from './cut';

// Google Drive video embed URLs (using /preview for iframe embedding)
const projVideo1 = 'https://drive.google.com/file/d/1TaUrXIMbKXiIAWJynMxWxxQfIVW0_Hhy/preview';
const projVideo2 = 'https://drive.google.com/file/d/1GP8QnVWwXrq3Om58uaJLAAWCbU5szH1C/preview';
const projVideo3 = 'https://drive.google.com/file/d/1-36T8D9BXnkGCYyrHkzWmPURhkoxY3UZ/preview';
const projVideo4 = 'https://drive.google.com/file/d/1Jib_GgwhffI2Br_i6cfu_TffWWmo1m7D/preview';
const projVideo5 = 'https://drive.google.com/file/d/1qAgiLaHfsxvVoRHC15NyA79gspo4Z2Ln/preview';
const projVideo6 = 'https://drive.google.com/file/d/1Bub3hHrB8I1j1x7Ea8ff5wT10tbXQ5lT/preview';
// YouTube embeds (youtube-nocookie). New films go on YouTube, then here.
const matmanVideo = 'https://www.youtube-nocookie.com/embed/c-HqvIjidCc';
const strainVideo = 'https://www.youtube-nocookie.com/embed/q2aydxW3B1I';
const bts1 = 'https://drive.google.com/file/d/1QkL_-PAwx52tWigHB_egNYlH07Gleq3V/preview';
const bts2 = 'https://drive.google.com/file/d/1WHtfiZ_iMiWSyezXGbSKaR8Q66UsAdBM/preview';
const bts3 = 'https://drive.google.com/file/d/1k-UWdaZIqZYgh8ms6PC8ewpSQxiPaj1y/preview';
const bts4 = 'https://drive.google.com/file/d/1zmhlmCAPOpZUSbzWLctzZOA09onptxgc/preview';
import bts6 from '../assets/bts/IMG_0367.webp';
import bts7 from '../assets/bts/FullSizeRender.webp';
import bts8 from '../assets/bts/IMG_2556.webp';
import bts9 from '../assets/bts/IMG_2058.webp';
import bts10 from '../assets/bts/IMG_2077.webp';
import bts11 from '../assets/bts/IMG_6656.webp';
import bts12 from '../assets/bts/IMG_6744.webp';
import bts13 from '../assets/bts/IMG_1208.webp';
import bts14 from '../assets/bts/IMG_2494.webp';
import bts15 from '../assets/bts/IMG_2553.webp';
import bts16 from '../assets/bts/IMG_2165.webp';
import bts17 from '../assets/bts/IMG_2540.webp';
import bts18 from '../assets/bts/IMG_1383.webp';

// Business details, matched to the verified Google Business Profile. Keep these, the
// JSON-LD in index.html and CLAUDE.md → Business details in sync.
// Service-area business: there is no street address, so don't add one.
export const business = {
  phone: '(503) 863-8966',
  phoneBare: '503 863-8966', // the way it's painted and printed on tabs; labels have to match it
  phoneHref: 'tel:+15038638966',
  textHref: 'sms:+15038638966?&body=Hi%20Robert%2C%20', // the same number takes texts (Robert, Dec 27, 2026). "?&body" is the form iPhones and Androids both read
  googleProfile: 'https://maps.google.com/?cid=2653123704889832847',
  googleReview: 'https://g.page/r/CY91IOfzydEkECE/review',
  linkedIn: 'https://www.linkedin.com/company/golden-boy-productions/',
  instagram: 'https://www.instagram.com/goldenboyproductionss/',
};

// What happens after someone writes in, and the reply promise (Robert, Nov 24,
// 2026). Shown on Contact, at the bottom of every page and in the form's
// thank-you. Change them only when Robert changes how he works.
export const replyPromise = "Robert reads every message himself and replies within one business day.";

export const nextSteps: Array<{ title: string; desc: string }> = [
  { title: "You write or call", desc: "Tell Robert what's going on: more calls, a video, a new site, or not sure yet." },
  { title: "Robert replies", desc: "Within one business day, from Robert himself." },
  { title: "A 15-minute call", desc: "A quick talk about your goals, your customers and your timeline." },
  { title: "A written plan and price", desc: "What Robert would make, when it would be ready and what it costs." },
];

export const biography = {
  year: "Portland, OR",
  title: "Early Vision",
  subtitle: "The Beginning of Golden Boy Productions",
  text: "Robert Lazau is a director and producer in Portland, Oregon. He started Golden Boy Productions to film the stories happening in his own backyard: a disaster-preparedness campaign for the City of Fairview, a profile of the EMOPI program in Gresham, Hayes Hustle's work with kids and horses.\n\nHe directs, produces and shoots, so the person you meet on day one is the same person behind the camera and in the edit. He also designs and builds websites for small businesses in Portland and Gresham.",
  quote: "The best stories are the ones happening right around us.",
  image: robertPortrait
};

export const clientApproach = {
  title: "How Robert works",
  subtitle: "Working together",
  text: "Every project starts with a conversation: who you are, who you need to reach and what you want them to do. Robert plans the shoot around that. Whether it's a city PSA or a short film for a nonprofit, it should sound like you and show the people who do the work.",
  points: [
    {
      title: "Listen first",
      desc: "A real conversation about your goals, your audience and your story before any gear comes out."
    },
    {
      title: "Plan the shoot",
      desc: "Concept, shot list, locations and schedule, worked out ahead so the day runs smoothly and stays on budget."
    },
    {
      title: "Shoot and finish",
      desc: "Robert directs, runs camera and edits, so the person you planned with is the one who finishes it."
    }
  ]
};

export const consultingServices = [
  {
    title: "Story & script",
    desc: "Turning your idea into a story with a clear beginning, middle and end before anything is shot."
  },
  {
    title: "Look & visual direction",
    desc: "A visual plan for your project: references, color, lighting and framing."
  },
  {
    title: "Production planning",
    desc: "Practical advice on crew, gear, locations and scheduling for the budget you have."
  },
  {
    title: "Post-production notes",
    desc: "Notes on the edit, the pacing, the sound and the color, until it's done."
  }
];

export type Project = {
  id: number;
  title: string;
  slug: string;
  client?: string;
  location?: string;
  type: string;
  year: string;
  role: string;
  image: string;
  description: string;
  video: string;
  uploaded?: string; // when the video went up (Google Drive's or YouTube's own date). Without it the page isn't labelled as a video
  length?: string; // PT4M34S is 4 minutes 34 seconds
};

// Clients Robert has confirmed. Only these may be named on the site; his own
// projects are left out. (Armadas Exterior: confirmed by Robert, Nov 18, 2026.
// FX4 Logistics: confirmed by Robert, Nov 24, 2026.)
export const clientNames: string[] = [
  "Matman Trucking",
  "Armadas Exterior",
  "City of Fairview",
  "Hive Recovery Collective",
  "EMOPI",
  "Refined Kollective",
  "Hayes Hustle",
  "Royal Brand Woodworking",
  "Kyree Films",
  "Pasture & Paw",
  "Tow Guys",
  "FX4 Logistics",
];

// Newest first: the first film here is the big "Newest" card on the Work page.
export const finishedProjects: Project[] = [
  {
    id: 7,
    title: "Matman Trucking",
    slug: "matman-trucking",
    client: "Matman Trucking",
    location: "Gresham, OR",
    type: "Commercial Film + Photo",
    year: "2026",
    role: "Director / Producer",
    image: "/work/matman-trucking.webp",
    description: "A website film and photo set for Matman Trucking, which runs Oregon's first natural gas garbage transfer trucks. Photo and video shot together in Gresham.",
    video: matmanVideo
  },
  {
    id: 8,
    title: "Strain",
    slug: "strain",
    type: "Short Film · 48 Hour Film Project",
    year: "2026",
    role: "Director / Producer",
    image: "/work/strain-1.webp",
    description: "A 4/20 dark comedy about a man who tries to end his life every April 20 and fails every time because he gets way too high. Made in 48 hours.",
    video: strainVideo,
    uploaded: '2026-11-09T09:21:11-08:00',
    length: 'PT4M34S'
  },
  {
    id: 1,
    title: "Valentines Model Mash",
    slug: "valentines-model-mash",
    type: "Event Film",
    year: "2026",
    role: "Production House / Director",
    image: "/projects/valentines-model-mash.webp",
    description: "A Valentine's shoot that brought models, photographers and videographers together to make new photos and video for brand partners.",
    video: projVideo6,
    uploaded: '2026-07-15T07:07:44Z'
  },
  {
    id: 2,
    title: "Disaster Preparedness",
    slug: "disaster-preparedness",
    client: "City of Fairview",
    location: "Fairview, OR",
    type: "PSA Campaign",
    year: "2025",
    role: "Producer / Director",
    image: "/projects/disaster-preparedness.webp",
    description: "A public service campaign for the City of Fairview. It promotes the city's disaster preparedness course and helps residents get ready before an emergency.",
    video: projVideo1,
    uploaded: '2026-07-15T06:48:16Z'
  },
  {
    id: 3,
    title: "Hive Recovery",
    slug: "hive-recovery",
    client: "Hive Recovery Collective",
    location: "Gresham, OR",
    type: "Website Film",
    year: "2025",
    role: "Visual Director",
    image: "/projects/hive-recovery.webp",
    description: "A website film and promo loop for Hive Recovery Collective in Gresham. It shows how calm and hands-on their space is.",
    video: projVideo4,
    uploaded: '2026-07-15T07:03:45Z'
  },
  {
    id: 4,
    title: "EMOPI",
    slug: "emopi",
    client: "EMOPI",
    location: "Gresham, OR",
    type: "Community Film",
    year: "2025",
    role: "Co-Director / Video Producer",
    image: "/projects/emopi.webp",
    description: "A community profile of the people behind the EMOPI program in Gresham and the work they do.",
    video: projVideo2,
    uploaded: '2026-07-15T06:52:47Z'
  },
  {
    id: 5,
    title: "Refined Kollective",
    slug: "refined-kollective",
    client: "Refined Kollective",
    type: "Fashion Film",
    year: "2025",
    role: "Director / Cinematographer",
    image: "/projects/refined-kollective.webp",
    description: "A fashion film for a Refined Kollective collection.",
    video: projVideo5,
    uploaded: '2026-07-15T07:04:51Z'
  },
  {
    id: 6,
    title: "Hayes Hustle",
    slug: "hayes-hustle",
    client: "Hayes Hustle",
    type: "Nonprofit Film",
    year: "2025",
    role: "Production House / Director",
    image: "/projects/hayes-hustle.webp",
    description: "A film about Hayes Hustle, a nonprofit that gets kids around nature, horses and wildlife and teaches them hands-on skills like podcasting and sewing.",
    video: projVideo3,
    uploaded: '2026-07-15T07:02:40Z'
  }
];

// Films shown big in the "Newest" section of the Work page, by project slug, in
// finishedProjects order. Remove a film's entry here to move it down to "Earlier films".
export type FeaturedExtra = {
  date: string;
  kinds: Array<'film' | 'photo' | 'website'>;
  facts?: Array<[string, string]>;
  photos: Array<{ src: string; alt: string }>;
  credit?: string;
};
export const featuredExtras: Record<string, FeaturedExtra> = {
  "matman-trucking": {
    date: "Nov 2026",
    kinds: ['film', 'photo'],
    facts: [["Delivered", "47-second website film, full edit and a photo set"]],
    photos: [
      { src: "/work/matman-147.webp", alt: "The Matman Trucking logo on a truck door, framed by fall leaves" },
      { src: "/work/matman-156.webp", alt: "The CNG fuel tanks on a Matman natural gas truck" },
      { src: "/work/matman-149.webp", alt: "A Matman truck rolling onto the scale" },
      { src: "/work/matman-170.webp", alt: "A Matman driver securing the trailer" },
    ],
    credit: "Grant Pauli Photography",
  },
  "strain": {
    date: "Aug 2026",
    kinds: ['film'],
    facts: [["Genres drawn", "Dark comedy + holiday"], ["Festival", "48 Hour Film Project, nominated"], ["Runtime", "4:34"]],
    photos: [
      { src: "/work/strain-2.webp", alt: "Still from Strain: an older man in a beret talks with a budtender" },
      { src: "/work/strain-3.webp", alt: "Still from Strain: the budtender explains, hand raised" },
      { src: "/work/strain-4.webp", alt: "Still from Strain: a worried woman on the phone while the older man stands outside" },
      { src: "/work/strain-5.webp", alt: "Still from Strain: the older man cleaning a bathroom mirror, grinning" },
    ],
    credit: "Stills from the film",
  },
};

// "The last few months" on the Work page: recent shoots, sites and site updates, newest first.
// Delete a card here once it's old news; it drops off the page.
export type WorkKind = 'film' | 'photo' | 'website';
export type RecentWork = {
  title: string;
  kinds: WorkKind[];
  label: string;
  date: string;
  role: string;
  description: string;
  url: string;
  page?: string; // its own page on this site, if it has one
};

export const recentWork: RecentWork[] = [
  {
    title: "Royal Brand Woodworking",
    kinds: ['photo', 'website'],
    label: "Photo shoot + website",
    date: "Oct 2026",
    role: "Photo shoot / Website build",
    description: "Photographer Grant Pauli followed one cabinet door through Robert Burlacu's Portland shop. The new site is built around those photos.",
    url: "https://www.royalbrandwoodworking.com",
    page: "/work/royal-brand",
  },
  {
    title: "Maple Classic Guide",
    kinds: ['website'],
    label: "Website · Our own",
    date: "Oct 2026",
    role: "Creator / Developer",
    description: "A free, ad-free fan guide for MapleStory Classic World, built for players' phones. 1,309 visitors in the week of Oct 27.",
    url: "https://mapleclassicguide.com",
  },
  {
    title: "Kyree Films",
    kinds: ['website'],
    label: "Website",
    date: "Nov 2026",
    role: "Web design & management",
    description: "The portfolio site for Portland videographer Kyree Films, with separate pages for weddings, events and sports.",
    url: "https://kyreefilms.com",
  },
  {
    title: "Pasture & Paw",
    kinds: ['website'],
    label: "Website",
    date: "Oct 2026",
    role: "Web design & management",
    description: "The site for a working farm and dog-training academy in Enumclaw, WA, with a booking form that takes boarding dates.",
    url: "https://www.pasturepaw.com",
  },
  {
    title: "Tow Guys",
    kinds: ['website'],
    label: "Website",
    date: "Oct 2026",
    role: "Web design & management",
    description: "A call-first site for a 24/7 towing company in Gresham, with a page for every service and every town it covers.",
    url: "https://www.towguysgresham.com",
  },
  {
    title: "FX4 Logistics",
    kinds: ['website'],
    label: "Website",
    date: "Nov 2026",
    role: "Web design & management",
    description: "The site for a locally owned flatbed, step deck and dry van carrier in Wood Village, with pages for trucking, warehousing and driver jobs.",
    url: "https://www.fx4logistics.com",
  },
];

export const currentProjects: Array<{
  id: number;
  title: string;
  status: string;
  type: string;
  expectedRelease: string;
  image: string;
  description: string;
}> = [];

// Film reviews come from the Markdown files in src/reviews/ (see src/reviews.ts).
import { reviews } from './reviews';

export const favoriteMovies: Array<{
  id: number;
  title: string;
  director: string;
  year: string;
  duration: string;
  rating: string;
  image: string;
  description: string;
}> = reviews.map((r, i) => ({
  id: i + 1,
  title: r.title,
  director: r.director,
  year: r.year,
  duration: r.runtime,
  rating: r.rating,
  image: r.cover,
  description: r.body,
}));

export const behindTheScenes = [
  {
    id: 1,
    title: "Steadicam Tracking",
    location: "On Set",
    date: "2025",
    image: bts1,
    description: "On-set active camera tracking."
  },
  {
    id: 2,
    title: "Monitor Playback",
    location: "On Set",
    date: "2025",
    image: bts2,
    description: "Reviewing active production feed."
  },
  {
    id: 3,
    title: "Lighting Setup",
    location: "On Set",
    date: "2025",
    image: bts3,
    description: "Configuring dynamic shadow depth."
  },
  {
    id: 4,
    title: "Behind the Lens",
    location: "On Set",
    date: "2025",
    image: bts4,
    description: "Calibrating macro focal length."
  },
  {
    id: 6,
    title: "Camera Calibration",
    location: "On Set",
    date: "2025",
    image: bts6,
    alt: "Crew member watching a two-person interview being filmed on the Silicon Forest set, lit in green and purple",
    description: "Balancing primary gear rigs."
  },
  {
    id: 7,
    title: "Shadow Staging",
    location: "On Location",
    date: "2025",
    image: bts7,
    alt: "Two models posing on a reflective, blue-lit studio floor during a fashion shoot",
    description: "Drafting dramatic scene silhouettes."
  },
  {
    id: 8,
    title: "Spotlight Control",
    location: "On Set",
    date: "2025",
    image: bts8,
    alt: "Film crew with a boom mic and camera shooting an outdoor scene on a lawn",
    description: "Testing dynamic key light ray paths."
  },
  {
    id: 9,
    title: "Lens Staging",
    location: "On Set",
    date: "2025",
    image: bts9,
    alt: "Wide view of a multi-camera interview set with softboxes and a car on the Silicon Forest stage",
    description: "Mounting customized vintage glass."
  },
  {
    id: 10,
    title: "Light Refraction",
    location: "On Set",
    date: "2025",
    image: bts10,
    alt: "Two-camera interview of two men seated in front of a car on the Silicon Forest set",
    description: "Splitting lighting into graphic shapes."
  },
  {
    id: 11,
    title: "On-Set Coordination",
    location: "On Set",
    date: "2025",
    image: bts11,
    alt: "Crew filming a woman in a pink dress against a white studio backdrop",
    description: "Reviewing cast positioning."
  },
  {
    id: 12,
    title: "Focus Adjustments",
    location: "On Set",
    date: "2025",
    image: bts12,
    alt: "Director and crew with a camera and boom mic gathered on a grassy field for an outdoor shoot",
    description: "Calibrating lens focus markings."
  },
  {
    id: 13,
    title: "Rig Profile",
    location: "On Set",
    date: "2025",
    image: bts13,
    alt: "Camera monitor framing two men on a couch in a room decorated with sports memorabilia",
    description: "Verifying high contrast framing."
  },
  {
    id: 14,
    title: "Light Modifiers",
    location: "On Set",
    date: "2025",
    image: bts14,
    alt: "Camera operators filming on an outdoor deck among trees",
    description: "Setting up bounce boards."
  },
  {
    id: 15,
    title: "Close-up Blocking",
    location: "On Set",
    date: "2025",
    image: bts15,
    alt: "Clapperboard for Tailspin Episode 1, directed by Robert Lazau",
    description: "Securing focus margins."
  },
  {
    id: 16,
    title: "Staging Setup",
    location: "On Set",
    date: "2025",
    image: bts16,
    alt: "Crew in silhouette filming in a dark studio with coloured lights",
    description: "Checking camera elevation level."
  },
  {
    id: 17,
    title: "Color Grading Check",
    location: "Edit Suite",
    date: "2025",
    image: bts17,
    alt: "Crew on a camera dolly track filming a dog walking on a treadmill in a studio",
    description: "Locking in target color spaces."
  },
  {
    id: 18,
    title: "Atmosphere Control",
    location: "On Set",
    date: "2025",
    image: bts18,
    alt: "Two-person interview filmed in a blue-lit studio with a cinema camera in the foreground",
    description: "Calibrating stage fog thickness."
  }
];

export const faqs = [
  {
    question: "How much does a website cost?",
    answer: "A new site starts at $950 for up to three pages. Most clients go with Standard at $1,500, which adds a page for every service, a quote or booking form and full local SEO. Signature is $3,800 and includes a half-day photo and video shoot."
  },
  {
    question: "How much does a video cost?",
    answer: "A video starts at $2,800. That's a half-day shoot, with a short film and real photos. More days, a bigger crew or extra versions cost more. After a 15-minute call, Robert sends a written plan and price, so you know the number before anything is filmed."
  },
  {
    question: "What happens after I get in touch?",
    answer: "Robert replies himself, within one business day. Then there's a 15-minute call about your goals, your customers and your timeline, and a written plan and price after that."
  },
  {
    question: "Can you do the video and the website together?",
    answer: "Yes. The Signature package is built for that: a half-day shoot with real photos and a short film of your crew, plus a site of up to 12 pages, for $3,800. Booked separately, the two cost $4,300."
  },
  {
    question: "Where do you work?",
    answer: "Golden Boy Productions is based in Portland and works in Gresham, Fairview, Tigard and across Oregon. Ask about jobs farther out, too."
  },
  {
    question: "What cameras do you shoot on?",
    answer: "Whatever fits the job. Robert picks the cameras, lenses and lighting for each project's look, budget and schedule, from a compact cinema setup to a full rental package."
  },
  {
    question: "Do you work with emerging filmmakers?",
    answer: "Yes. Robert is always glad to meet editors, camera operators and production assistants who are building their craft. Send a link to your work through the contact page."
  }
];

export const recommendableMovies = [
  // 1970s Classics
  { title: "One Flew Over the Cuckoo's Nest", director: "Miloš Forman", year: "1975" },
  { title: "Jaws", director: "Steven Spielberg", year: "1975" },
  { title: "Barry Lyndon", director: "Stanley Kubrick", year: "1975" },
  { title: "Taxi Driver", director: "Martin Scorsese", year: "1976" },
  { title: "Rocky", director: "John G. Avildsen", year: "1976" },
  { title: "Network", director: "Sidney Lumet", year: "1976" },
  { title: "Annie Hall", director: "Woody Allen", year: "1977" },
  { title: "Star Wars", director: "George Lucas", year: "1977" },
  { title: "Close Encounters of the Third Kind", director: "Steven Spielberg", year: "1977" },
  { title: "The Deer Hunter", director: "Michael Cimino", year: "1978" },
  { title: "Days of Heaven", director: "Terrence Malick", year: "1978" },
  { title: "Apocalypse Now", director: "Francis Ford Coppola", year: "1979" },
  { title: "Alien", director: "Ridley Scott", year: "1979" },
  { title: "Stalker", director: "Andrei Tarkovsky", year: "1979" },
  // 1980s
  { title: "The Shining", director: "Stanley Kubrick", year: "1980" },
  { title: "Raging Bull", director: "Martin Scorsese", year: "1980" },
  { title: "The Empire Strikes Back", director: "Irvin Kershner", year: "1980" },
  { title: "Raiders of the Lost Ark", director: "Steven Spielberg", year: "1981" },
  { title: "Das Boot", director: "Wolfgang Petersen", year: "1981" },
  { title: "Blade Runner", director: "Ridley Scott", year: "1982" },
  { title: "E.T. the Extra-Terrestrial", director: "Steven Spielberg", year: "1982" },
  { title: "Scarface", director: "Brian De Palma", year: "1983" },
  { title: "The Right Stuff", director: "Philip Kaufman", year: "1983" },
  { title: "Amadeus", director: "Miloš Forman", year: "1984" },
  { title: "Paris, Texas", director: "Wim Wenders", year: "1984" },
  { title: "The Terminator", director: "James Cameron", year: "1984" },
  { title: "Once Upon a Time in America", director: "Sergio Leone", year: "1984" },
  { title: "Back to the Future", director: "Robert Zemeckis", year: "1985" },
  { title: "Ran", director: "Akira Kurosawa", year: "1985" },
  { title: "Come and See", director: "Elem Klimov", year: "1985" },
  { title: "Blue Velvet", director: "David Lynch", year: "1986" },
  { title: "Platoon", director: "Oliver Stone", year: "1986" },
  { title: "Stand by Me", director: "Rob Reiner", year: "1986" },
  { title: "Full Metal Jacket", director: "Stanley Kubrick", year: "1987" },
  { title: "Wings of Desire", director: "Wim Wenders", year: "1987" },
  { title: "The Princess Bride", director: "Rob Reiner", year: "1987" },
  { title: "Rain Man", director: "Barry Levinson", year: "1988" },
  { title: "Cinema Paradiso", director: "Giuseppe Tornatore", year: "1988" },
  { title: "My Neighbor Totoro", director: "Hayao Miyazaki", year: "1988" },
  { title: "Do the Right Thing", director: "Spike Lee", year: "1989" },
  { title: "Dead Poets Society", director: "Peter Weir", year: "1989" },
  // 1990s
  { title: "Goodfellas", director: "Martin Scorsese", year: "1990" },
  { title: "Edward Scissorhands", director: "Tim Burton", year: "1990" },
  { title: "The Silence of the Lambs", director: "Jonathan Demme", year: "1991" },
  { title: "The Double Life of Véronique", director: "Krzysztof Kieślowski", year: "1991" },
  { title: "Boyz n the Hood", director: "John Singleton", year: "1991" },
  { title: "Terminator 2: Judgment Day", director: "James Cameron", year: "1991" },
  { title: "Reservoir Dogs", director: "Quentin Tarantino", year: "1992" },
  { title: "Unforgiven", director: "Clint Eastwood", year: "1992" },
  { title: "Schindler's List", director: "Steven Spielberg", year: "1993" },
  { title: "Jurassic Park", director: "Steven Spielberg", year: "1993" },
  { title: "Groundhog Day", director: "Harold Ramis", year: "1993" },
  { title: "Dazed and Confused", director: "Richard Linklater", year: "1993" },
  { title: "Pulp Fiction", director: "Quentin Tarantino", year: "1994" },
  { title: "The Shawshank Redemption", director: "Frank Darabont", year: "1994" },
  { title: "Forrest Gump", director: "Robert Zemeckis", year: "1994" },
  { title: "The Lion King", director: "Roger Allers & Rob Minkoff", year: "1994" },
  { title: "Léon: The Professional", director: "Luc Besson", year: "1994" },
  { title: "Trois Couleurs: Rouge", director: "Krzysztof Kieślowski", year: "1994" },
  { title: "La Haine", director: "Mathieu Kassovitz", year: "1995" },
  { title: "Se7en", director: "David Fincher", year: "1995" },
  { title: "Heat", director: "Michael Mann", year: "1995" },
  { title: "Toy Story", director: "John Lasseter", year: "1995" },
  { title: "Before Sunrise", director: "Richard Linklater", year: "1995" },
  { title: "Fargo", director: "Joel & Ethan Coen", year: "1996" },
  { title: "Trainspotting", director: "Danny Boyle", year: "1996" },
  { title: "Good Will Hunting", director: "Gus Van Sant", year: "1997" },
  { title: "L.A. Confidential", director: "Curtis Hanson", year: "1997" },
  { title: "Titanic", director: "James Cameron", year: "1997" },
  { title: "Princess Mononoke", director: "Hayao Miyazaki", year: "1997" },
  { title: "Saving Private Ryan", director: "Steven Spielberg", year: "1998" },
  { title: "The Thin Red Line", director: "Terrence Malick", year: "1998" },
  { title: "The Big Lebowski", director: "Joel & Ethan Coen", year: "1998" },
  { title: "The Truman Show", director: "Peter Weir", year: "1998" },
  { title: "Fight Club", director: "David Fincher", year: "1999" },
  { title: "The Matrix", director: "The Wachowskis", year: "1999" },
  { title: "American Beauty", director: "Sam Mendes", year: "1999" },
  { title: "Magnolia", director: "Paul Thomas Anderson", year: "1999" },
  { title: "Eyes Wide Shut", director: "Stanley Kubrick", year: "1999" },
  // 2000s
  { title: "In the Mood for Love", director: "Wong Kar-wai", year: "2000" },
  { title: "Gladiator", director: "Ridley Scott", year: "2000" },
  { title: "Requiem for a Dream", director: "Darren Aronofsky", year: "2000" },
  { title: "Memento", director: "Christopher Nolan", year: "2000" },
  { title: "Crouching Tiger, Hidden Dragon", director: "Ang Lee", year: "2000" },
  { title: "Amélie", director: "Jean-Pierre Jeunet", year: "2001" },
  { title: "Mulholland Drive", director: "David Lynch", year: "2001" },
  { title: "Spirited Away", director: "Hayao Miyazaki", year: "2001" },
  { title: "The Lord of the Rings: The Fellowship of the Ring", director: "Peter Jackson", year: "2001" },
  { title: "City of God", director: "Fernando Meirelles", year: "2002" },
  { title: "The Pianist", director: "Roman Polanski", year: "2002" },
  { title: "28 Days Later", director: "Danny Boyle", year: "2002" },
  { title: "Lost in Translation", director: "Sofia Coppola", year: "2003" },
  { title: "Kill Bill: Volume 1", director: "Quentin Tarantino", year: "2003" },
  { title: "Oldboy", director: "Park Chan-wook", year: "2003" },
  { title: "Eternal Sunshine of the Spotless Mind", director: "Michel Gondry", year: "2004" },
  { title: "The Motorcycle Diaries", director: "Walter Salles", year: "2004" },
  { title: "Crash", director: "Paul Haggis", year: "2004" },
  { title: "Million Dollar Baby", director: "Clint Eastwood", year: "2004" },
  { title: "Brokeback Mountain", director: "Ang Lee", year: "2005" },
  { title: "A History of Violence", director: "David Cronenberg", year: "2005" },
  { title: "Batman Begins", director: "Christopher Nolan", year: "2005" },
  { title: "Pan's Labyrinth", director: "Guillermo del Toro", year: "2006" },
  { title: "Children of Men", director: "Alfonso Cuarón", year: "2006" },
  { title: "The Departed", director: "Martin Scorsese", year: "2006" },
  { title: "Babel", director: "Alejandro González Iñárritu", year: "2006" },
  { title: "There Will Be Blood", director: "Paul Thomas Anderson", year: "2007" },
  { title: "No Country for Old Men", director: "Joel & Ethan Coen", year: "2007" },
  { title: "Into the Wild", director: "Sean Penn", year: "2007" },
  { title: "The Diving Bell and the Butterfly", director: "Julian Schnabel", year: "2007" },
  { title: "The Dark Knight", director: "Christopher Nolan", year: "2008" },
  { title: "WALL·E", director: "Andrew Stanton", year: "2008" },
  { title: "Slumdog Millionaire", director: "Danny Boyle", year: "2008" },
  { title: "The Wrestler", director: "Darren Aronofsky", year: "2008" },
  { title: "Inglourious Basterds", director: "Quentin Tarantino", year: "2009" },
  { title: "Up", director: "Pete Docter", year: "2009" },
  { title: "A Prophet", director: "Jacques Audiard", year: "2009" },
  { title: "District 9", director: "Neill Blomkamp", year: "2009" },
  // 2010s
  { title: "Inception", director: "Christopher Nolan", year: "2010" },
  { title: "The Social Network", director: "David Fincher", year: "2010" },
  { title: "Black Swan", director: "Darren Aronofsky", year: "2010" },
  { title: "Toy Story 3", director: "Lee Unkrich", year: "2010" },
  { title: "The Tree of Life", director: "Terrence Malick", year: "2011" },
  { title: "Drive", director: "Nicolas Winding Refn", year: "2011" },
  { title: "A Separation", director: "Asghar Farhadi", year: "2011" },
  { title: "The Artist", director: "Michel Hazanavicius", year: "2011" },
  { title: "Django Unchained", director: "Quentin Tarantino", year: "2012" },
  { title: "Moonrise Kingdom", director: "Wes Anderson", year: "2012" },
  { title: "Amour", director: "Michael Haneke", year: "2012" },
  { title: "Beasts of the Southern Wild", director: "Benh Zeitlin", year: "2012" },
  { title: "12 Years a Slave", director: "Steve McQueen", year: "2013" },
  { title: "Gravity", director: "Alfonso Cuarón", year: "2013" },
  { title: "Her", director: "Spike Jonze", year: "2013" },
  { title: "Blue Is the Warmest Colour", director: "Abdellatif Kechiche", year: "2013" },
  { title: "Boyhood", director: "Richard Linklater", year: "2014" },
  { title: "Whiplash", director: "Damien Chazelle", year: "2014" },
  { title: "Birdman", director: "Alejandro González Iñárritu", year: "2014" },
  { title: "The Grand Budapest Hotel", director: "Wes Anderson", year: "2014" },
  { title: "Interstellar", director: "Christopher Nolan", year: "2014" },
  { title: "Mad Max: Fury Road", director: "George Miller", year: "2015" },
  { title: "The Revenant", director: "Alejandro González Iñárritu", year: "2015" },
  { title: "Spotlight", director: "Tom McCarthy", year: "2015" },
  { title: "Carol", director: "Todd Haynes", year: "2015" },
  { title: "Room", director: "Lenny Abrahamson", year: "2015" },
  { title: "Moonlight", director: "Barry Jenkins", year: "2016" },
  { title: "La La Land", director: "Damien Chazelle", year: "2016" },
  { title: "Arrival", director: "Denis Villeneuve", year: "2016" },
  { title: "Manchester by the Sea", director: "Kenneth Lonergan", year: "2016" },
  { title: "The Handmaiden", director: "Park Chan-wook", year: "2016" },
  { title: "Get Out", director: "Jordan Peele", year: "2017" },
  { title: "Dunkirk", director: "Christopher Nolan", year: "2017" },
  { title: "Blade Runner 2049", director: "Denis Villeneuve", year: "2017" },
  { title: "Phantom Thread", director: "Paul Thomas Anderson", year: "2017" },
  { title: "Lady Bird", director: "Greta Gerwig", year: "2017" },
  { title: "Call Me by Your Name", director: "Luca Guadagnino", year: "2017" },
  { title: "Roma", director: "Alfonso Cuarón", year: "2018" },
  { title: "The Favourite", director: "Yorgos Lanthimos", year: "2018" },
  { title: "Burning", director: "Lee Chang-dong", year: "2018" },
  { title: "Shoplifters", director: "Hirokazu Kore-eda", year: "2018" },
  { title: "Spider-Man: Into the Spider-Verse", director: "Peter Ramsey", year: "2018" },
  { title: "Parasite", director: "Bong Joon-ho", year: "2019" },
  { title: "1917", director: "Sam Mendes", year: "2019" },
  { title: "Marriage Story", director: "Noah Baumbach", year: "2019" },
  { title: "Portrait of a Lady on Fire", director: "Céline Sciamma", year: "2019" },
  { title: "The Lighthouse", director: "Robert Eggers", year: "2019" },
  { title: "Uncut Gems", director: "Josh & Benny Safdie", year: "2019" },
  // 2020s
  { title: "Nomadland", director: "Chloé Zhao", year: "2020" },
  { title: "Minari", director: "Lee Isaac Chung", year: "2020" },
  { title: "Sound of Metal", director: "Darius Marder", year: "2020" },
  { title: "Another Round", director: "Thomas Vinterberg", year: "2020" },
  { title: "Promising Young Woman", director: "Emerald Fennell", year: "2020" },
  { title: "Dune", director: "Denis Villeneuve", year: "2021" },
  { title: "The Power of the Dog", director: "Jane Campion", year: "2021" },
  { title: "Drive My Car", director: "Ryûsuke Hamaguchi", year: "2021" },
  { title: "The Worst Person in the World", director: "Joachim Trier", year: "2021" },
  { title: "Licorice Pizza", director: "Paul Thomas Anderson", year: "2021" },
  { title: "Everything Everywhere All at Once", director: "Daniel Kwan & Daniel Scheinert", year: "2022" },
  { title: "The Banshees of Inisherin", director: "Martin McDonagh", year: "2022" },
  { title: "Tár", director: "Todd Field", year: "2022" },
  { title: "Aftersun", director: "Charlotte Wells", year: "2022" },
  { title: "Top Gun: Maverick", director: "Joseph Kosinski", year: "2022" },
  { title: "Decision to Leave", director: "Park Chan-wook", year: "2022" },
  { title: "Oppenheimer", director: "Christopher Nolan", year: "2023" },
  { title: "Killers of the Flower Moon", director: "Martin Scorsese", year: "2023" },
  { title: "Past Lives", director: "Celine Song", year: "2023" },
  { title: "The Zone of Interest", director: "Jonathan Glazer", year: "2023" },
  { title: "Anatomy of a Fall", director: "Justine Triet", year: "2023" },
  { title: "Poor Things", director: "Yorgos Lanthimos", year: "2023" },
  { title: "Dune: Part Two", director: "Denis Villeneuve", year: "2024" },
  { title: "Anora", director: "Sean Baker", year: "2024" },
  { title: "The Brutalist", director: "Brady Corbet", year: "2024" },
  { title: "Conclave", director: "Edward Berger", year: "2024" },
  { title: "The Substance", director: "Coralie Fargeat", year: "2024" },
  { title: "A Real Pain", director: "Jesse Eisenberg", year: "2024" },
  { title: "Emilia Pérez", director: "Jacques Audiard", year: "2024" },
  { title: "All We Imagine as Light", director: "Payal Kapadia", year: "2024" },
  { title: "Flow", director: "Gints Zilbalodis", year: "2024" },
];

// Service pages (/services/<slug>). Copy is drawn from the projects and
// process described elsewhere on the site.
// Website packages (Robert, Nov 24, 2026). Prices are for the build. One is
// marked "most clients start here" so the choice is easy.
export type Package = { name: string; price: number; tag?: string; summary: string; items: string[]; note?: string };

export type Service = {
  slug: string;
  name: string;
  title: string;
  description: string;
  heading: string;
  intro: string[];
  offerings: Array<{ title: string; desc: string }>;
  projectSlugs: string[];
  sites?: Array<{ name: string; type: string; location: string; url: string; desc: string; result?: string }>;
  steps?: Array<{ title: string; desc: string }>;
  packages?: Package[];
  // The lowest price for the service, with what's in it and what makes it cost more.
  start?: { price: number; name: string; summary: string; items: string[]; more: string[]; bundle: string };
  films?: string[]; // project slugs shown one by one, with their descriptions
  offeringsHeading?: string;
  faqs?: Array<{ question: string; answer: string }>;
  // "You'll always know where your project stands": the client hub, shown with
  // a screenshot of the made-up sample page (never a real client's page).
  hub?: { heading: string; text: string[]; image: string; alt: string; url: string; label: string };
};

export const services: Service[] = [
  {
    slug: "video-production",
    name: "Video Production",
    title: "Portland Video Production Company | Golden Boy Productions",
    description:
      "Commercials, nonprofit films, PSAs and website videos in Portland, Gresham and Fairview. Robert Lazau directs, shoots and edits. Call (503) 863-8966.",
    heading: "Video production in Portland for businesses, nonprofits and cities",
    intro: [
      "Golden Boy Productions is a video production company in Portland, Oregon. Robert Lazau directs and produces every job himself, from the first conversation to the final edit.",
      "Recent work includes a disaster-preparedness campaign with the City of Fairview, a profile of the EMOPI program in Gresham, a website film for Hive Recovery Collective and a film about the nonprofit Hayes Hustle.",
    ],
    offerings: [
      { title: "Commercials & brand films", desc: "Short films that show what your business does and who does it, cut for your website, social media and ads." },
      { title: "PSAs & city campaigns", desc: "Public service videos for cities and public agencies, like the City of Fairview's disaster-preparedness campaign." },
      { title: "Nonprofit & community films", desc: "Nonprofit video production that puts the people behind the work on screen, like the films for Hayes Hustle and the EMOPI program." },
      { title: "Website films & loops", desc: "Short films for the top of your homepage, like the one for Hive Recovery Collective." },
      { title: "Fashion films", desc: "Films for collections, lookbooks and brand campaigns." },
    ],
    projectSlugs: ["disaster-preparedness", "emopi", "hayes-hustle", "hive-recovery", "refined-kollective", "valentines-model-mash"],
    // $2,800 is Robert's own price for the shoot: the site and the shoot are $4,300 separately and a
    // Standard site is $1,500. If a package price changes, work this out again (and the FAQ below).
    start: {
      price: 2800,
      name: "Half-day shoot",
      summary: "A short film of your crew and your work, with real photos from the same day.",
      items: ["Half a day of filming, directed by Robert", "One short film, edited and ready to post", "Photos for your website and social media"],
      more: ["More days of filming", "A bigger crew", "Extra versions, like short cuts for ads or social media"],
      bundle: "Need a website too? The Signature package puts the shoot and the site together for $3,800. That's $500 less than booking them separately.",
    },
  },
  {
    slug: "nonprofit-video",
    name: "Nonprofit Video",
    title: "Nonprofit Video Production in Portland | Golden Boy",
    description:
      "Nonprofit video production in Portland: fundraising, event and program films. Robert Lazau directs, shoots and edits them himself. Call (503) 863-8966.",
    heading: "Nonprofit video production in Portland",
    intro: [
      "Golden Boy Productions makes films for nonprofits and community programs in Portland, Gresham and across Oregon. Robert Lazau directs, shoots and edits. Your staff and the people you serve deal with the same person from the first call to the final cut.",
      "He has filmed kids and horses at Hayes Hustle, the people behind the EMOPI program in Gresham, and a disaster preparedness campaign for the City of Fairview.",
    ],
    offeringsHeading: "Show donors what their money did",
    offerings: [
      { title: "Fundraising videos", desc: "A short film for your donation page, your year-end campaign or a grant application, built around one person or one day." },
      { title: "Event and gala films", desc: "Something to play on the night, before anyone asks the room for money." },
      { title: "Program stories", desc: "What a normal day looks like, told by the people who run it. The Hayes Hustle and EMOPI films are both this kind." },
      { title: "Volunteer and hiring videos", desc: "Show people what they'd be signing up for." },
      { title: "Short cuts for social", desc: "The same shoot, cut down for Instagram, Facebook and email." },
    ],
    projectSlugs: [],
    films: ["hayes-hustle", "emopi", "disaster-preparedness"],
    // The same price as every other video: Robert doesn't charge nonprofits differently (Dec 27, 2026).
    start: {
      price: 2800,
      name: "Half-day shoot",
      summary: "A short film of your people and your work, with real photos from the same day.",
      items: ["Half a day of filming, directed by Robert", "One short film, edited and ready to share", "Photos for your website, reports and social media"],
      more: ["More days of filming", "A bigger crew", "Extra versions, like short cuts for social media or email"],
      bundle: "Need a website too? The Signature package puts the shoot and the site together for $3,800. That's $500 less than booking them separately.",
    },
    steps: [
      { title: "Start with who you serve", desc: "A 15-minute call about who you help, what the film has to do and when you need it." },
      { title: "Decide who's on camera", desc: "You and Robert agree on who to film, who to leave out and what shouldn't be shown, before anyone brings a camera." },
      { title: "Film a real day", desc: "Robert films while the work is going on. Nobody has to act." },
      { title: "Cut it for where it's going", desc: "Robert edits the main film and any shorter versions, and works on the cut with you until it's ready to share." },
    ],
    faqs: [
      { question: "How much does a nonprofit video cost?", answer: "Videos start at $2,800 for a half-day shoot, with a short film and real photos. Everyone pays the same price. More days, a bigger crew or extra versions cost more. After a 15-minute call you get a written plan and price, so you have a real number to take to your board." },
      { question: "Can you work from a grant budget?", answer: "Yes. Tell Robert what the grant allows for video and when it has to be spent, and he'll tell you what fits." },
      { question: "Can we get more than one video from a shoot?", answer: "Usually. Say where you'll use it before the shoot, and Robert will film with each version in mind." },
      { question: "What if some of the people we serve can't be shown?", answer: "Say so on the first call. The film can be built around staff, hands, places and voices." },
      { question: "Do you film outside Portland?", answer: "Yes. Golden Boy Productions works in Gresham, Fairview, Tigard and across Oregon." },
    ],
  },
  {
    slug: "media-consulting",
    name: "Media Consulting",
    title: "Media Consulting for Filmmakers & Brands | Robert Lazau",
    description:
      "One-on-one media consulting with Portland director Robert Lazau: story, visual direction, production planning and edit notes for filmmakers and brands.",
    heading: "Media consulting, from first idea to final cut",
    intro: [
      "Have a project and want a second set of eyes on it? Robert works one-on-one with filmmakers, creators and organizations at any stage, from the first idea to the final cut.",
      "Robert directs, produces and shoots his own projects, so his advice is practical and fits the budget, crew and schedule you have.",
    ],
    offerings: consultingServices,
    projectSlugs: [],
  },
  {
    slug: "web-design",
    name: "Website Design",
    title: "Portland & Gresham Web Design | Golden Boy Productions",
    description:
      "Web design for Portland and Gresham small businesses, from $950: custom design, local SEO, quote and booking forms, and care after launch. By Robert Lazau.",
    heading: "Web design in Portland and Gresham that gets the phone ringing",
    intro: [
      "Golden Boy Productions designs, builds and looks after websites for small businesses in Portland, Gresham and across East Multnomah County. Robert plans each site around what your customers type into Google, then keeps it fast, secure and up to date after launch.",
      "The same studio shoots video and photos, so your site can launch with real footage of your work instead of stock images. Clients include a cabinet maker in Portland, a towing company in Gresham, a flatbed and dry van carrier in Wood Village, a working farm and dog-training academy in Enumclaw and a Portland videographer.",
    ],
    offerings: [
      { title: "Custom design & build", desc: "A fast, mobile-first site designed around your business, with clear buttons to call, book or request a quote on every page." },
      { title: "Local SEO", desc: "A page for each service and each town you serve, plus Google Search Console, a sitemap and structured data, so you show up when people nearby search." },
      { title: "Booking & lead forms", desc: "Booking requests, quote forms and tap-to-call buttons that send new leads straight to your inbox or phone." },
      { title: "Real video & photos", desc: "Launch films, short loops and photos of your own crew and work, so your site looks like your business." },
      { title: "Monthly site care", desc: "Updates, new pages, speed and security checks, and a regular look at your traffic and Google rankings." },
      { title: "Fixes & redesigns", desc: "Already have a site? Robert finds what's holding it back on Google, fixes it and updates the design." },
    ],
    projectSlugs: [],
    sites: [
      { name: "Royal Brand Woodworking", type: "Custom cabinets & remodels", location: "Portland, OR", url: "https://www.royalbrandwoodworking.com", desc: "A site for Robert Burlacu's cabinet shop, built around photos of one door followed from the first cut to the finish.", result: "Went live in October 2026." },
      { name: "Tow Guys", type: "Towing & roadside assistance", location: "Gresham, OR", url: "https://www.towguysgresham.com", desc: "A call-first site for a 24/7 towing company, with its own page for every service and every town they cover, plus a regularly updated blog.", result: "Shows up on Google for its name and for local towing searches around Gresham, and brings in visitors from search every week." },
      { name: "FX4 Logistics", type: "Trucking & warehousing", location: "Wood Village, OR", url: "https://www.fx4logistics.com", desc: "A site for a locally owned flatbed, step deck and dry van carrier with warehouse storage off I-84, with its own pages for trucking, warehousing, the service area and driver jobs.", result: "Live since November 2026." },
      { name: "Pasture & Paw", type: "Farm, dog boarding & training", location: "Enumclaw, WA", url: "https://www.pasturepaw.com", desc: "A working farm and canine academy site with an online booking form for boarding and training, a dedicated dog boarding page and answers to common questions.", result: "Boarding requests started coming in through the site soon after launch." },
      { name: "Kyree Films", type: "Videographer", location: "Portland, OR", url: "https://kyreefilms.com", desc: "A portfolio site for a Portland videographer, with separate pages for weddings, events and sports so each one can be found on Google.", result: "Weddings, events and sports each have their own page on Google." },
    ],
    steps: [
      { title: "Listen first", desc: "A real conversation about your business, your customers and what the site has to bring in: calls, bookings or quote requests." },
      { title: "Design & build", desc: "Pages, words, photos and SEO planned around how your customers search, then built for the phone first." },
      { title: "Launch & look after", desc: "Search Console, analytics and forms set up at launch, then updates and a regular check on how the site is doing." },
    ],
    packages: [
      {
        name: "Starter",
        price: 950,
        summary: "A clean, fast site that gets you found and gets you calls.",
        items: [
          "Up to 3 pages: Home, Services, Contact",
          "Tap-to-call and text buttons",
          "Contact form",
          "Basic local SEO: titles, sitemap, business schema",
          "Analytics with lead tracking",
          "Your domain connected",
          "Your own client page to follow the work",
          "Built with your own photos",
        ],
      },
      {
        name: "Standard",
        price: 1500,
        tag: "Most clients start here",
        summary: "A page for every service, so you show up for what you actually do.",
        items: [
          "Everything in Starter",
          "Up to 7 pages: a page per service, About, Service Area, Contact",
          "Quote or booking form",
          "Full local SEO: Google Search Console, Bing and IndexNow",
          "Google Business Profile setup help",
        ],
      },
      {
        name: "Signature",
        price: 3800,
        summary: "Your site and your story, shot and built by the same crew.",
        items: [
          "Everything in Standard",
          "A half-day Golden Boy shoot: real photos and a short hero film of your crew and work",
          "Up to 12 pages, with town or location pages",
          "Motion effects",
        ],
        note: "$4,300 if you book the shoot and the site separately.",
      },
    ],
    hub: {
      heading: "You'll always know where your project stands",
      text: [
        "Every website client gets a private page of their own while the work is under way: the steps, what's happening now, what comes next and anything Robert needs from you. Robert updates it as the work moves, so you never have to ask where things are.",
        "It also walks you through connecting your domain and setting up your Google Business Profile, one step at a time.",
      ],
      image: "/work/hub-sample.webp",
      alt: "A sample client page on a phone: the project steps, with Revisions marked \"We're here\"",
      url: "https://clients.robertlazau.com/sample-8r83",
      label: "See a sample client page",
    },
  },
];

// ── Trucking, towing & trades (/trucking-towing-trades) ────────────────────
// The niche page (Robert, Nov 24, 2026): "the people who run Portland". Only
// confirmed clients (clientNames) and facts from the work itself. Stories use
// real behind-the-scenes photos (public/work/stories); the slug lines come from
// the photos' own dates and times.
export type StoryPhoto = { src: string; alt: string };
export type Story = {
  slug: string;
  client: string;
  project?: string; // a finishedProjects slug: its page shows the same photos
  slugline: string;
  heading: string;
  text: string[];
  photos: StoryPhoto[];
  credit: string;
  link: { label: string; to: string };
};

export const trades = {
  kicker: "For the people who run Portland",
  heading: "Website design, film and photos for trucking, towing and the trades",
  intro: [
    "Golden Boy Productions works with the businesses that keep Portland and Gresham moving: haulers, tow operators, builders and remodelers. Their customers usually find them on a phone, in a hurry, so the site has to do the selling: the number up top, real photos of real trucks and crews, and a page for every service and town they cover.",
    "The same small crew shoots and builds, so the photos and film on your site come from your own yard, shop or job site.",
  ],
  needs: [
    { title: "Call first", desc: "Tap-to-call and text buttons at the top of every page, for customers searching on their phone." },
    { title: "Your trucks, your crew", desc: "Photos and film of your own equipment and people. Customers can tell a stock photo from your yard." },
    { title: "A page for every service and town", desc: "So you show up when someone nearby searches for exactly what you do, from flatbed hauling to cabinet installs." },
    { title: "Leads that reach you on the job", desc: "Quote and booking forms that land in your inbox, and a Google Business Profile that matches your site." },
  ],
  work: [
    { name: "Matman Trucking", what: "Commercial film + photo set", where: "Gresham, OR", desc: "Oregon's first natural gas garbage transfer trucks, on film.", to: "/work/matman-trucking", label: "Watch the film" },
    { name: "Tow Guys", what: "Website", where: "Gresham, OR", desc: "A call-first site for a 24/7 towing company, with a page for every service and every town they cover.", to: "https://www.towguysgresham.com", label: "Visit the site" },
    { name: "FX4 Logistics", what: "Website", where: "Wood Village, OR", desc: "Flatbed, step deck, dry van and warehousing, with pages for trucking, warehousing and driver jobs.", to: "https://www.fx4logistics.com", label: "Visit the site" },
    { name: "Royal Brand Woodworking", what: "Photo shoot + website", where: "Portland, OR", desc: "Custom cabinets and kitchen and bathroom remodels, with photos shot in the client's own shop.", to: "/work/royal-brand", label: "See the project" },
    { name: "Armadas Exterior", what: "Commercial", where: "", desc: "Cousin Jerry versus the gutter: a short commercial where the gutter wins.", to: "", label: "" },
  ] as Array<{ name: string; what: string; where: string; desc: string; to: string; label: string }>,
  stories: [
    {
      slug: "matman",
      client: "Matman Trucking",
      project: "matman-trucking",
      slugline: "EXT. TRUCK LOT - GRESHAM, OR - MIDDAY",
      heading: "Matman Trucking: film and photos, shot together",
      text: [
        "Matman Trucking runs Oregon's first natural gas garbage transfer trucks. Golden Boy made them a 47-second website film, a full edit and a photo set.",
        "It was all shot in Gresham on November 2, 2026, with Matman's own trucks and drivers. The film crew and photographer Grant Pauli worked side by side, so the film and the photos match: the same trucks, the same drivers, the same day.",
      ],
      photos: [
        { src: "/work/stories/matman-bts-1.webp", alt: "Filming two Matman drivers as they climb into a truck cab" },
        { src: "/work/stories/matman-bts-2.webp", alt: "Checking a take on the camera while the Matman crew stands by" },
        { src: "/work/stories/matman-bts-3.webp", alt: "Setting up a shot beside a Matman transfer trailer" },
        { src: "/work/stories/matman-bts-4.webp", alt: "Two Matman trucks and trailers parked for the shoot" },
      ],
      credit: "Behind-the-scenes photos: Grant Pauli Photography",
      link: { label: "Watch the film", to: "/work/matman-trucking" },
    },
    {
      slug: "royal-brand",
      client: "Royal Brand Woodworking",
      slugline: "INT. WOODWORKING SHOP - PORTLAND, OR - MORNING",
      heading: "Royal Brand Woodworking: one cabinet door, start to finish",
      text: [
        "Royal Brand Woodworking is Robert Burlacu's shop in Portland: custom cabinets, plus kitchen and bathroom remodels.",
        "On September 26, 2026, photographer Grant Pauli followed one cabinet door through the shop in a single morning, from the first cut on the miter saw to the finished door. Golden Boy then designed and built the new site around those photos, so it shows Burlacu's own shop and his own work. It went live in October.",
      ],
      photos: [
        { src: "/work/stories/royal-step-1.webp", alt: "Cutting cabinet door stock on the miter saw" },
        { src: "/work/stories/royal-step-2.webp", alt: "Machining a door rail, in red work gloves" },
        { src: "/work/stories/royal-step-3.webp", alt: "The cabinet door glued up in bar clamps" },
        { src: "/work/stories/royal-step-4.webp", alt: "The finished cabinet door" },
      ],
      credit: "Photos: Grant Pauli Photography",
      link: { label: "Follow the door, photo by photo", to: "/work/royal-brand" },
    },
  ] as Story[],
};

// /gresham: the work made for Gresham, on one page. Only jobs with that town on this site.
// Names, words and years come from finishedProjects and trades.work, so there's one place to change them.
export const gresham = {
  heading: 'Films, photos and websites made in Gresham',
  lede: 'Three films, a set of photos and a website so far, all for clients in Gresham.',
  intro: 'Golden Boy Productions is based in Portland, Oregon, and works in Gresham too. Robert comes to you, so the people and places on screen are your own.',
  jobs: ['emopi', 'hive-recovery', 'towguys', 'matman-trucking'],
  nearby: ['disaster-preparedness', 'fx4'],
};

// About page: the story behind the Golden Boy Productions mark.
export const sunStar = {
  title: "The sun star",
  text: [
    "The Golden Boy Productions mark is a six-petal rosette, a sun symbol found throughout Romanian folk art. It is carved into the wooden gates of Maramureș, painted on household objects and stitched into traditional embroidery, where it has long stood for light and protection.",
    "For Robert, it is a nod to his Romanian roots and to craft passed down by hand: the same care he tries to bring to every frame.",
  ],
};

// ── The homepage, "The wall" (src/home.tsx) ────────────────────────────────
// Every job is a film poster pasted on a fence. Lifting one shows the film under
// it, and a click opens the project. Posters are printed by scripts/posters into
// public/home/wall as <art>-<width>.webp; the clip or photo under each is
// film-<under>.mp4 + .webp, or under-<under>.webp. Titles and facts come from
// finishedProjects and clientNames, nothing made up.
export type WallPoster = {
  art: string;
  under?: string; // left out: the poster stays pasted down and is just a link
  clip: boolean; // a film under the poster, or a photo
  title: string;
  meta: string;
  cta: string; // shows once the poster is lifted
  to: string;
  cursor: string; // the word in the custom cursor
};

export const wallHero: Record<'golden' | 'strain' | 'jerry', WallPoster> = {
  golden: { art: 'golden', under: 'reel', clip: true, title: 'Golden Boy', meta: 'Films, photos and websites by Robert Lazau', cta: 'See all the work', to: '/work', cursor: 'Watch' },
  strain: { art: 'strain', under: 'strain', clip: true, title: 'Strain', meta: 'Short film, made in 48 hours, 2026', cta: 'Watch the film', to: '/work/strain', cursor: 'Watch' },
  // No project page yet, so this one goes to Contact.
  jerry: { art: 'jerry', under: 'jerry', clip: true, title: 'Cousin Jerry vs. the gutter', meta: 'Commercial, Armadas Exterior', cta: 'Get a commercial', to: '/contact', cursor: 'Watch' },
};

export const wallFilms: WallPoster[] = [
  { art: 'hayes', under: 'hayes', clip: true, title: 'Hayes Hustle', meta: 'Nonprofit film, 2025', cta: 'Watch the film', to: '/work/hayes-hustle', cursor: 'Watch' },
  { art: 'emopi', under: 'emopi', clip: true, title: 'EMOPI', meta: 'Community profile, Gresham, 2025', cta: 'Watch the film', to: '/work/emopi', cursor: 'Watch' },
  { art: 'val', under: 'val', clip: true, title: 'Valentines Model Mash', meta: 'Event film, 2026', cta: 'Watch the film', to: '/work/valentines-model-mash', cursor: 'Watch' },
  { art: 'dis', under: 'dis', clip: true, title: 'Disaster Preparedness', meta: 'Public service film, City of Fairview, 2025', cta: 'Watch the film', to: '/work/disaster-preparedness', cursor: 'Watch' },
  { art: 'hive', under: 'hive', clip: false, title: 'Hive Recovery Collective', meta: 'Website film, Gresham, 2025', cta: 'See the project', to: '/work/hive-recovery', cursor: 'View' },
];

export const wallDoor: WallPoster = {
  art: 'door', under: 'door', clip: false, title: 'Royal Brand Woodworking', meta: 'Photo shoot and website, Portland, 2026', cta: 'See the project', to: '/work/royal-brand', cursor: 'View',
};

// One poster per job, in the order they hang on the Work page. The films reuse the
// posters above; `slug` ties a poster to its project page, where the fence is painted
// to match (`data-paint` in index.css) and the title is set in that film's typeface.
// `em` is how wide the title is in that face, whole and by its longest word, in ems.
// `page` is the same for a job whose page isn't a film's (its opening shot is `shots[page]`), and `site` is its website.
export type JobPoster = WallPoster & { kinds: WorkKind[]; slug?: string; page?: string; site?: string };
const job = (p: WallPoster, kinds: WorkKind[], more: Partial<JobPoster> = {}): JobPoster => ({ ...p, kinds, ...more });
const film = (art: string) => wallFilms.find(p => p.art === art) as WallPoster;
const site = (art: string, title: string, meta: string, to: string, under = art): JobPoster => ({
  art, under, clip: false, title, meta, cta: 'Visit the site', to, cursor: 'View', kinds: ['website'],
});
export const wallWork: JobPoster[] = [
  job(wallHero.strain, ['film'], { slug: 'strain' }),
  job(wallDoor, ['photo', 'website'], { page: 'royal-brand', site: 'https://www.royalbrandwoodworking.com' }),
  job(film('hayes'), ['film'], { slug: 'hayes-hustle' }),
  site('kyree', 'Kyree Films', 'Website, Portland', 'https://kyreefilms.com'),
  job(film('dis'), ['film'], { slug: 'disaster-preparedness' }),
  job(film('emopi'), ['film'], { slug: 'emopi' }),
  site('paw', 'Pasture & Paw', 'Website, Enumclaw, WA', 'https://www.pasturepaw.com'),
  job(film('val'), ['film'], { slug: 'valentines-model-mash' }),
  site('towguys', 'Tow Guys', 'Website, Gresham', 'https://www.towguysgresham.com'),
  job(wallHero.jerry, ['film']),
  { art: 'refined', under: 'refined', clip: false, title: 'Refined Kollective', meta: 'Fashion film, 2025', cta: 'Watch the film', to: '/work/refined-kollective', cursor: 'Watch', kinds: ['film'], slug: 'refined-kollective' },
  site('maple', 'Maple Classic Guide', 'Website, our own', 'https://mapleclassicguide.com'),
  { art: 'matman', under: 'matman', clip: true, title: 'Matman Trucking', meta: 'Website film and photos, Gresham, 2026', cta: 'Watch the film', to: '/work/matman-trucking', cursor: 'Watch', kinds: ['film', 'photo'], slug: 'matman-trucking' },
  job(film('hive'), ['film'], { slug: 'hive-recovery' }),
  site('fx4', 'FX4 Logistics', 'Website, Wood Village', 'https://www.fx4logistics.com'),
];
// The small picture beside a job's name (made by scripts/gold/cuts.py thumbs).
export const thumbOf = (p: JobPoster) => `/cuts/t-${p.slug ?? p.art}.webp`;
// Its frame on the homepage's film reel (made by scripts/gold/cuts.py reel).
export const frameOf = (p: JobPoster) => `/cuts/r-${p.slug ?? p.art}.webp`;
// The opening shot of a job's own page. None: it has no page here.
export const shotOf = (p?: JobPoster) => shots[p?.slug ?? p?.page ?? ''];
export const posterOf = (slug: string) => wallWork.find(p => p.slug === slug);
// Client websites, by address: the photo under the poster is the real homepage.
export const posterOfSite = (url: string): JobPoster | undefined => {
  const p = wallWork.find(w => w.to === url || w.site === url);
  return p?.art === 'door' ? { ...p, under: 'royal', cta: 'Visit the site' } : p;
};

// /work/royal-brand: one cabinet door, from the first cut to the website. The times are the photos' own
// capture times. What the site does was read off royalbrandwoodworking.com on Dec 30, 2026.
export const royalBrand = {
  title: 'Royal Brand Woodworking',
  site: 'https://www.royalbrandwoodworking.com',
  intro: "Robert Burlacu builds custom cabinets in his own Portland shop. Photographer Grant Pauli followed one door through it in a single morning, and Robert Lazau built the shop's website around the photos.",
  facts: [
    ['Client', 'Royal Brand Woodworking'],
    ['Where', 'Portland, Oregon'],
    ['Work', 'Photo shoot and website'],
    ['Photos', 'Grant Pauli Photography, September 26, 2026'],
    ['Website', 'Designed and built by Robert Lazau'],
    ['Live since', 'October 2026'],
  ] as Array<[string, string]>,
  steps: [
    { time: '10:40', art: '1-cut', text: 'Cutting the wood to size on the miter saw.', alt: 'A miter saw cutting a board for a cabinet door' },
    { time: '10:51', art: '2-shape', text: 'Shaping the edges, so every piece matches.', alt: 'A hand guiding a long strip of wood past a red saw blade' },
    { time: '11:05', art: '3-machine', text: 'Machining a rail.', alt: 'A red work glove holding a door rail against a machine' },
    { time: '11:14', art: '4-join', text: 'Tapping the frame together by hand.', alt: 'Two hands and a hammer over a cabinet door' },
    { time: '11:46', art: '5-clamp', text: 'Glued, and clamped square.', alt: 'A cabinet door held square in bar clamps' },
    { time: '11:49', art: '6-sand', text: 'Sanded smooth, ready for a finish.', alt: 'A hand sanding the finished cabinet door' },
  ],
  behind: {
    title: 'Behind it, a website that sells doors.',
    text: 'Customers can order custom cabinet doors right on it. They pick a style, a wood and a color and type in the sizes, and Burlacu comes back with a price.',
    alt: 'The Royal Brand Woodworking homepage on a phone: Custom cabinets and furniture, built by hand',
  },
  does: [
    { title: 'An order form for doors', desc: 'Five short steps. Burlacu checks the measurements and sends a price, and nothing is made or charged until the customer says yes.' },
    { title: 'Estimates, booked online', desc: 'Someone planning a kitchen can book a visit to their home without calling first.' },
    { title: 'A page for each kind of work', desc: 'Kitchen cabinets, bathroom vanities, and custom cabinets and built-ins.' },
    { title: 'His own shop, all the way through', desc: "The photos of the door run through the site, so people see Burlacu's own hands and his own work." },
  ],
};

// The "everyone turns gold" homepage (src/gold.tsx): one line per scene, in order.
export const goldAbout =
  'Robert Lazau runs a video production and web design studio in Portland, Oregon. He directs, produces and shoots, so the person you meet on day one is the same person behind the camera and in the edit.';
export const goldScenes: Array<{ step: string; title: string; text: string; cta: string; to: string; still?: string; alt?: string }> = [
  {
    step: 'Films', title: 'Films about the people who do the work.',
    text: 'Commercials, nonprofit films, PSAs and website videos. This one is for Hayes Hustle, a nonprofit that gets kids around horses, nature and wildlife.',
    cta: 'Watch Hayes Hustle', to: '/work/hayes-hustle', still: 'still-hayes.webp', alt: 'A boy with his hand on a horse in a barn, from the film Hayes Hustle',
  },
  {
    step: 'Photos', title: 'Photos of how it gets made.',
    text: 'A cabinet door at Royal Brand Woodworking and a day in the yard with Matman Trucking. Photos by Grant Pauli. Book them with a film day, or on their own.',
    cta: 'Book photos', to: '/contact',
  },
  {
    step: 'Websites', title: 'Websites to put them on.',
    text: 'Robert designs and builds them. These six are for a cabinet shop, a towing company, a videographer, a farm, a trucking company and a game.',
    cta: 'See websites and prices', to: '/services/web-design',
  },
];

// The spot between the reel and the prices: Portland as a black model, the rivers in gold, and
// a screen for every job with a town on this site, standing in that town (never at an address).
export type TownBox = [number, number, number, number];
type TownSpot = { light: TownBox; screen: TownBox };
type TownJob = { job: string; town: string; wide: TownSpot; phone: TownSpot };
export const goldTown = {
  title: 'Made right around here.',
  text: 'Eight of the jobs, in the towns they came from: two in Portland, four in Gresham, one in Fairview and one in Wood Village.',
  cta: 'See all the work', to: '/work',
  // The screens, in the order they come on. `job` is its slug (or art) in wallWork; the positions are
  // the `spots` lines scripts/gold/town.py prints: x, y, width, height in percent of the picture.
  jobs: [
    { job: 'door', town: 'Portland',
      wide: { light: [5.72, 37.59, 38.39, 58.82], screen: [18.73, 44.51, 12.38, 15.23] },
      phone: { light: [37.56, 48.77, 61.78, 41.2], screen: [58.52, 53.61, 19.9, 10.69] } },
    { job: 'kyree', town: 'Portland',
      wide: { light: [15.22, 18.69, 33.33, 50.37], screen: [26.52, 24.62, 10.74, 13.05] },
      phone: { light: [0.0, 46.95, 56.67, 42.75], screen: [15.48, 51.94, 20.07, 11.09] } },
    { job: 'emopi', town: 'Gresham',
      wide: { light: [45.94, 31.36, 35.78, 53.33], screen: [58.07, 37.62, 11.53, 13.82] },
      phone: { light: [43.22, 28.26, 52.44, 35.19], screen: [61.0, 32.41, 16.86, 9.12] } },
    { job: 'hive-recovery', town: 'Gresham',
      wide: { light: [50.83, 44.98, 39.78, 55.02], screen: [64.3, 52.11, 12.82, 15.61] },
      phone: { light: [31.89, 16.32, 44.11, 28.71], screen: [46.84, 19.73, 14.2, 7.44] } },
    { job: 'towguys', town: 'Gresham',
      wide: { light: [58.39, 30.2, 36.94, 56.6], screen: [70.92, 36.89, 11.89, 14.67] },
      phone: { light: [28.22, 28.44, 49.22, 31.18], screen: [44.9, 32.15, 15.85, 8.08] } },
    { job: 'disaster-preparedness', town: 'Fairview',
      wide: { light: [55.28, 18.27, 33.61, 51.11], screen: [66.68, 24.25, 10.83, 13.25] },
      phone: { light: [12.44, 22.61, 48.44, 32.09], screen: [28.83, 26.39, 15.6, 8.32] } },
    { job: 'fx4', town: 'Wood Village',
      wide: { light: [66.83, 18.16, 33.17, 53.85], screen: [78.64, 24.48, 11.22, 13.96] },
      phone: { light: [16.33, 14.68, 44.56, 29.63], screen: [31.46, 18.18, 14.33, 7.67] } },
    { job: 'matman-trucking', town: 'Gresham',
      wide: { light: [71.0, 30.94, 29.0, 60.51], screen: [84.09, 38.08, 12.45, 15.68] },
      phone: { light: [45.44, 15.04, 46.56, 31.54], screen: [61.25, 18.8, 15.0, 8.16] } },
  ] as TownJob[],
  // Where each name sits on the picture, in percent from the left and top: wide screens, then phones.
  tags: [
    { name: 'Portland', wide: [18.9, 39.6], phone: [37.6, 56] },
    { name: 'Gresham', wide: [58.1, 52.6], phone: [61, 42.8], to: '/gresham' },
    { name: 'Fairview', wide: [66.7, 19], phone: [9.5, 28.8] },
    { name: 'Wood Village', wide: [78.7, 19], phone: [5, 20.2] },
  ] as Array<{ name: string; wide: [number, number]; phone: [number, number]; to?: string }>,
  alt: 'A dark model of Portland at night with the Columbia and Willamette rivers in gold. Eight lit screens stand in Portland, Gresham, Fairview and Wood Village, each showing a job from that town.',
};

// The photos you flick through in the Photos scene, in order: Royal Brand Woodworking and Matman
// Trucking take turns. Made by scripts/gold/photos.py: keep the order the same there. `at` is where
// to look on a phone, 0 to 1 across the picture. All of them by Grant Pauli.
const RB = 'Royal Brand Woodworking', MT = 'Matman Trucking';
export const goldPhotos: Array<{ file: string; who: string; at: number; alt: string }> = [
  { file: 'royal-25', who: RB, at: 0.27, alt: 'Red work gloves holding a board against a machine' },
  { file: 'matman-175', who: MT, at: 0.27, alt: 'A driver in a hi-vis hoodie looking up as he works a long pole' },
  { file: 'royal-04', who: RB, at: 0.46, alt: 'A hand sanding a cabinet door' },
  { file: 'matman-146', who: MT, at: 0.78, alt: 'A driver at the door of a white Matman truck, under yellow leaves' },
  { file: 'royal-36', who: RB, at: 0.24, alt: 'A red saw blade cutting into a board' },
  { file: 'matman-160', who: MT, at: 0.56, alt: 'A driver connecting the hoses on a trailer' },
  { file: 'royal-12', who: RB, at: 0.30, alt: 'Two hands and a hammer over a cabinet door' },
  { file: 'matman-153', who: MT, at: 0.70, alt: 'A driver walking toward his truck, the Matman logo on his back' },
  { file: 'royal-29', who: RB, at: 0.46, alt: 'Cabinet door parts stacked on a bench, their ends cut at an angle' },
  { file: 'matman-156', who: MT, at: 0.60, alt: 'The CNG fuel tanks on a Matman truck' },
  { file: 'royal-09', who: RB, at: 0.54, alt: 'A hand driving a nailer into a clamped cabinet door' },
  { file: 'matman-155', who: MT, at: 0.34, alt: 'A driver at the window of his truck on the scale' },
];

// The websites that flip past in the last scene, in order. `art` is the name in public/cuts/site-<art>.webp
// and in phones.webp (scripts/gold/sites.py takes the screenshots, build.py phones puts them together).
export const goldSites: Array<{ art: string; name: string; url: string; tall: number }> = [
  { art: 'royal', name: 'Royal Brand Woodworking', url: 'https://www.royalbrandwoodworking.com', tall: 1038 },
  { art: 'towguys', name: 'Tow Guys', url: 'https://www.towguysgresham.com', tall: 1038 },
  { art: 'kyree', name: 'Kyree Films', url: 'https://kyreefilms.com', tall: 1038 },
  { art: 'paw', name: 'Pasture & Paw', url: 'https://www.pasturepaw.com', tall: 1038 },
  { art: 'fx4', name: 'FX4 Logistics', url: 'https://www.fx4logistics.com', tall: 1038 },
  { art: 'maple', name: 'Maple Classic Guide', url: 'https://mapleclassicguide.com', tall: 724 },
];

// The opening shot of each inner page (src/cut.tsx), by project or service slug.
// `word` runs through the gold. `at` is where to look, 0 to 1 across the picture:
// on a wide screen, then on a phone. Files: scripts/gold/cuts.py → public/cuts.
export const shots: Record<string, Shot> = {
  'matman-trucking': { art: 'matman-trucking', word: 'Matman Trucking', clip: true, at: [0.5, 0.58], alt: 'Three Matman Trucking drivers from behind, in hi-vis jackets, facing their trucks' },
  strain: { art: 'strain', word: 'Strain', clip: true, at: [0.5, 0.46], alt: 'A man in a dark blue room throwing a shirt over his shoulders, from the film Strain' },
  'valentines-model-mash': { art: 'valentines-model-mash', word: 'Valentines Model Mash', clip: true, at: [0.5, 0.48], alt: 'A model in profile while someone holds up her long red hair' },
  'disaster-preparedness': { art: 'disaster-preparedness', word: 'Disaster Preparedness', clip: true, at: [0.5, 0.5], alt: 'An emergency exit bar with a red alarm warning on it' },
  'hive-recovery': { art: 'hive-recovery', word: 'Hive Recovery', at: [0.5, 0.56], alt: 'A woman lying back with her eyes closed while someone works on her neck and head' },
  emopi: { art: 'emopi', word: 'EMOPI', clip: true, at: [0.5, 0.5], alt: 'Two people reaching out to shake hands on a basketball court' },
  'refined-kollective': { art: 'refined-kollective', word: 'Refined Kollective', at: [0.5, 0.56], alt: 'A black Refined Kollective bag, close up' },
  'hayes-hustle': { art: 'hayes-hustle', word: 'Hayes Hustle', clip: true, at: [0.5, 0.38], alt: 'A man in a cowboy hat walking a brown horse on a long rope, from the film Hayes Hustle' },
  'video-production': { art: 'video', word: 'Films', clip: true, at: [0.5, 0.56], alt: 'Three people in a gym with their arms stretched out, from one of the films' },
  'nonprofit-video': { art: 'nonprofit', word: 'Nonprofits', clip: true, at: [0.5, 0.5], alt: 'A man in a yellow shirt talking outdoors, from the film Hayes Hustle' },
  'web-design': { art: 'web-design', word: 'Websites', at: [0.5, 0.7], alt: 'Four client websites on phones: Royal Brand Woodworking, Tow Guys, Kyree Films and Pasture & Paw' },
  trades: { art: 'trades', word: 'Haul, tow, build', clip: true, at: [0.5, 0.44], alt: 'A Matman Trucking driver in a hi-vis jacket working on a trailer' },
  gresham: { art: 'gresham', word: 'Gresham', at: [0.5, 0.7], alt: 'A dark model of Gresham at night with the Columbia River in gold, and four lit screens showing EMOPI, Hive Recovery, Tow Guys and Matman Trucking' },
  'royal-brand': { art: 'royal-brand', word: 'Royal Brand', at: [0.5, 0.27], alt: 'Red work gloves holding a piece of a cabinet door against a machine' },
  contact: { art: 'contact', word: 'Contact', at: [0.5, 0.26], alt: 'Robert Lazau in the light of a projector, looking up' },
  about: { art: 'about', word: 'Robert Lazau', at: [0.5, 0.76], alt: 'Robert Lazau in the light of a projector' },
};

// The privacy page (/privacy). It has to match what the site really does: update it in the
// same PR as any new form field, tracker, embed or outside image host, and change `updated`.
export const privacy: {
  updated: string;
  intro: string;
  sections: Array<{ title: string; text: string[]; links?: Array<{ label: string; href: string }>; contact?: boolean }>;
} = {
  updated: 'December 27, 2026',
  intro: 'What robertlazau.com collects, who else sees it, and how to have it fixed or deleted.',
  sections: [
    {
      title: 'Messages',
      text: [
        'The contact form asks for your name, your email, the kind of project and your message. Robert uses them to answer you, and to plan the project if you hire him.',
        'Web3Forms delivers the form. It emails your message to Robert, may email you a short note to say it arrived, and keeps a copy in his account, along with your IP address, your browser type, the time and the page you sent it from. That helps it block spam.',
      ],
      links: [{ label: 'Web3Forms privacy policy', href: 'https://web3forms.com/privacy' }],
    },
    {
      title: 'Visits',
      text: [
        "Vercel hosts this site, so its servers see your IP address when they send you a page. Vercel also counts visits for Robert: the page, the site that sent you, your city, your device and your browser, plus how fast the page loaded. The count uses no cookies, and Vercel says it drops a visitor's session after 24 hours.",
        'Taps on the phone, text, email, review and social links are counted too, along with the kind of project picked when someone sends the form. Names, emails and messages stay out of those counts.',
        "Your browser remembers that the opening title has played so you don't see it twice. That stays on your device and clears when you close the tab.",
        "The business name you type on the homepage stays on your screen. If you press the button under it, the name is put in your message on the contact form, and it's only sent if you send that message. It's gone when you close the tab.",
      ],
      links: [{ label: 'How Vercel counts visits', href: 'https://vercel.com/docs/analytics/privacy-policy' }],
    },
    {
      title: 'Videos',
      text: [
        'Film pages load a player from YouTube or Google Drive. Google sees your IP address when that happens, and may set cookies and follow your activity on other sites. The YouTube players use its privacy-enhanced mode.',
      ],
      links: [{ label: 'Google privacy policy', href: 'https://policies.google.com/privacy' }],
    },
    {
      title: 'Ads and selling data',
      text: [
        "There are no ad trackers on this site. Robert doesn't sell or rent your information.",
        "Some browsers send a Do Not Track signal. The site works the same with or without it, because it doesn't follow you anywhere else.",
      ],
    },
    {
      title: 'Seeing, fixing or deleting your information',
      text: [
        "Email or call Robert and he'll tell you what he has, correct it or delete it. He keeps messages for as long as the conversation or the project needs them. Invoices and other tax records have to stay on file longer.",
      ],
      contact: true,
    },
    {
      title: 'Changes',
      text: ['When any of this changes, this page and the date at the top change with it.'],
    },
  ],
};
