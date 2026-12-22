import robertPortrait from '../assets/robert_portrait.webp';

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
  phoneHref: 'tel:+15038638966',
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
  text: "Robert started Golden Boy Productions to tell the stories happening in his own backyard. From a disaster-preparedness campaign for the City of Fairview to a profile of the EMOPI program in Gresham and a spotlight on Hayes Hustle's work with kids and animals, his films center real people and the communities they serve.\n\nHe directs, produces, and shoots, so the person you meet on day one is the same person behind the camera and in the edit. That keeps every project personal, nimble, and true to the people in it.",
  quote: "The best stories are the ones happening right around us.",
  image: robertPortrait
};

export const clientApproach = {
  title: "How Robert Works",
  subtitle: "Working Together",
  text: "Every project starts with a conversation: who you are, who you need to reach, and what they should feel. Then Robert plans the shoot around that. A city PSA, a nonprofit spotlight, a website loop for a shop or a fashion visual, the goal is the same: a film that sounds like you and shows the people who do the work.",
  points: [
    {
      title: "Listen first",
      desc: "A real conversation about your goals, your audience, and your story before any gear comes out."
    },
    {
      title: "Plan the shoot",
      desc: "Concept, shot list, locations, and schedule mapped out so the shoot runs smoothly and stays on budget."
    },
    {
      title: "Shoot and finish",
      desc: "Robert directs, runs camera and edits, so the person you planned with is the one who finishes it."
    }
  ]
};

export const consultingServices = [
  {
    title: "Story & Script",
    desc: "Turning your idea into a story with a clear beginning, middle and end before anything is shot."
  },
  {
    title: "Look & Visual Direction",
    desc: "Building a visual plan of references, color, lighting, and framing that fits your brand."
  },
  {
    title: "Production Planning",
    desc: "Practical advice on crew, gear, locations, and scheduling for the scope and budget you have."
  },
  {
    title: "Post-Production Guidance",
    desc: "Feedback on edit, pacing, sound, and color to get your piece across the finish line."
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
  /** Short silent loop (public/work/clips) that plays on hover / when centered on phones. */
  preview?: string;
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
    preview: "/work/clips/matman-trucking.mp4",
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
    preview: "/work/clips/strain.mp4",
    type: "Short Film · 48 Hour Film Project",
    year: "2026",
    role: "Director / Producer",
    image: "/work/strain-1.webp",
    description: "A 4/20 dark comedy about a man who tries to end his life every April 20 and fails every time because he gets way too high. Made in 48 hours.",
    video: strainVideo
  },
  {
    id: 1,
    title: "Valentines Model Mash",
    slug: "valentines-model-mash",
    preview: "/work/clips/valentines-model-mash.mp4",
    type: "Commercial Event Visual",
    year: "2026",
    role: "Production House / Director",
    image: "/projects/valentines-model-mash.webp",
    description: "A Valentine's collaborative shoot that brought models, videographers, and photographers together to create fresh content for brand partners.",
    video: projVideo6
  },
  {
    id: 2,
    title: "Disaster Preparedness",
    slug: "disaster-preparedness",
    client: "City of Fairview",
    location: "Fairview, OR",
    type: "PSA / Commercial Ad",
    year: "2025",
    role: "Producer / Director",
    image: "/projects/disaster-preparedness.webp",
    description: "A public service campaign made with the City of Fairview to promote its disaster preparedness course and help residents get ready before an emergency.",
    video: projVideo1
  },
  {
    id: 3,
    title: "Hive Recovery Website Visual",
    slug: "hive-recovery",
    client: "Hive Recovery Collective",
    location: "Gresham, OR",
    type: "Website Visual / Promo",
    year: "2025",
    role: "Visual Director",
    image: "/projects/hive-recovery.webp",
    description: "A website visual and promo loop for Hive Recovery Collective in Gresham, capturing the calm, hands-on feel of their space.",
    video: projVideo4
  },
  {
    id: 4,
    title: "EMOPI Video",
    slug: "emopi",
    client: "EMOPI",
    location: "Gresham, OR",
    type: "Community Spotlight Video",
    year: "2025",
    role: "Co-Director / Video Producer",
    image: "/projects/emopi.webp",
    description: "A community profile of the people behind the EMOPI program in Gresham and the impact of their work.",
    video: projVideo2
  },
  {
    id: 5,
    title: "Refined Kollective",
    slug: "refined-kollective",
    client: "Refined Kollective",
    type: "Fashion Visual",
    year: "2025",
    role: "Director / Cinematographer",
    image: "/projects/refined-kollective.webp",
    description: "A stylized fashion visual showcasing Refined Kollective's latest collection.",
    video: projVideo5
  },
  {
    id: 6,
    title: "Hayes Hustle",
    slug: "hayes-hustle",
    preview: "/work/clips/hayes-hustle.mp4",
    client: "Hayes Hustle",
    type: "Nonprofit Spotlight Video",
    year: "2025",
    role: "Production House / Director",
    image: "/projects/hayes-hustle.webp",
    description: "A spotlight on Hayes Hustle, a nonprofit that connects kids with nature, horses, and wildlife while teaching hands-on skills like podcasting and sewing.",
    video: projVideo3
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
  photo?: string;
  photoAlt?: string;
  phone: string;
  wide?: boolean;
};

export const recentWork: RecentWork[] = [
  {
    title: "Royal Brand Woodworking",
    kinds: ['photo', 'website'],
    label: "Photo shoot + website",
    date: "Oct 2026",
    role: "Photo shoot / Website build",
    description: "We photographed every step of a cabinet door in Robert Burlacu's Portland shop, then designed and built his new site around those photos.",
    url: "https://www.royalbrandwoodworking.com",
    photo: "/work/royal-brand-shoot.webp",
    photoAlt: "Sanding a cabinet door in the Royal Brand Woodworking shop",
    phone: "/work/site-royal-brand.webp",
    wide: true,
  },
  {
    title: "Maple Classic Guide",
    kinds: ['website'],
    label: "Website · Our own",
    date: "Oct 2026",
    role: "Creator / Developer",
    description: "A free, ad-free fan guide for MapleStory Classic World, built for players' phones. 1,309 visitors in the week of Oct 27.",
    url: "https://mapleclassicguide.com",
    phone: "/work/site-maple-classic-guide.webp",
  },
  {
    title: "Kyree Films",
    kinds: ['website'],
    label: "Website update",
    date: "Nov 2026",
    role: "Web design & management",
    description: "The portfolio site for Portland videographer Kyree Films. This month the sports and events pages got real film names.",
    url: "https://kyreefilms.com",
    phone: "/work/site-kyree-films.webp",
  },
  {
    title: "Pasture & Paw",
    kinds: ['website'],
    label: "Website update",
    date: "Oct 2026",
    role: "Web design & management",
    description: "A working farm and dog-training site in Enumclaw, WA. New this fall: a booking form that takes boarding dates.",
    url: "https://www.pasturepaw.com",
    phone: "/work/site-pasture-and-paw.webp",
  },
  {
    title: "Tow Guys",
    kinds: ['website'],
    label: "Website update",
    date: "Oct 2026",
    role: "Web design & management",
    description: "The 24/7 towing site for Gresham, with call and text buttons up top. In October it got faster loading and cleaner search titles.",
    url: "https://www.towguysgresham.com",
    phone: "/work/site-tow-guys.webp",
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
    question: "What cameras and lenses do you prefer for shooting?",
    answer: "We pick cameras, lenses, and lighting to fit each project's look, budget, and schedule, from compact cinema setups to full rental packages."
  },
  {
    question: "What does a typical project look like?",
    answer: "It starts with a conversation about your goals. From there we put together a simple plan and quote, schedule the shoot, film, and then refine the edit with you until it's ready to share."
  },
  {
    question: "Where are you based?",
    answer: "Golden Boy Productions is based in the Portland area and works throughout Gresham, Fairview, and the wider Pacific Northwest. Reach out about projects outside the area, too."
  },
  {
    question: "Do you work with emerging filmmakers?",
    answer: "Yes. We're always glad to connect with editors, camera operators, and production assistants who are building their craft. Reach out through the contact page with a link to your work."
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
  // "You'll always know where your project stands": the client hub, shown with
  // a screenshot of the made-up sample page (never a real client's page).
  hub?: { heading: string; text: string[]; image: string; alt: string; url: string; label: string };
};

export const services: Service[] = [
  {
    slug: "video-production",
    name: "Video Production",
    title: "Video Production in Portland, OR | Golden Boy Productions",
    description:
      "Commercials, PSAs, nonprofit spotlights and fashion films by Robert Lazau for businesses, nonprofits and cities in Portland, Gresham and Fairview.",
    heading: "Video production for Portland-area brands, nonprofits and cities",
    intro: [
      "Golden Boy Productions makes commercials, public service announcements, nonprofit and community spotlights, website visuals and fashion films. Robert Lazau directs and produces every project himself, from the first conversation to the final edit.",
      "Recent work includes a disaster-preparedness campaign with the City of Fairview, a profile of the EMOPI program in Gresham, a website visual for Hive Recovery Collective and a spotlight on the Hayes Hustle nonprofit.",
    ],
    offerings: [
      { title: "Commercials & brand films", desc: "Short films that show what your business does and why it matters, cut for your website, social media and ads." },
      { title: "PSAs & city campaigns", desc: "Clear, watchable public service videos for cities and public agencies, like the City of Fairview's disaster-preparedness campaign." },
      { title: "Nonprofit & community spotlights", desc: "Stories about the people behind an organization and the difference their work makes." },
      { title: "Website visuals & promo loops", desc: "Short, atmospheric loops and promos that set the tone the moment someone lands on your site." },
      { title: "Fashion visuals", desc: "Stylized films for collections, lookbooks and brand campaigns." },
    ],
    projectSlugs: ["disaster-preparedness", "emopi", "hayes-hustle", "hive-recovery", "refined-kollective", "valentines-model-mash"],
  },
  {
    slug: "media-consulting",
    name: "Media Consulting",
    title: "Media Consulting for Filmmakers & Brands | Robert Lazau",
    description:
      "One-on-one media consulting from director Robert Lazau: story, visual direction, production planning and post-production feedback for filmmakers.",
    heading: "Media consulting, from first idea to final cut",
    intro: [
      "Have a project and want a second set of eyes? Robert offers one-on-one guidance for filmmakers, creators, and organizations at any stage, from first idea to final cut.",
      "The advice comes from hands-on production experience. Robert directs, produces and shoots his own projects, so his guidance is practical and built around the budget, crew and schedule you actually have.",
    ],
    offerings: consultingServices,
    projectSlugs: [],
  },
  {
    slug: "web-design",
    name: "Website Design",
    title: "Website Design in Gresham & Portland, OR | Robert Lazau",
    description:
      "Mobile-first websites built and managed by Robert Lazau for Gresham and Portland small businesses: custom design, local SEO, booking forms and site care.",
    heading: "Websites that bring in calls, bookings and clients",
    intro: [
      "Golden Boy Productions builds and manages websites for small businesses in Gresham, Portland and across East Multnomah County. Robert designs each site, writes it around the way your customers actually search, and keeps it fast, secure and up to date after launch.",
      "Because the same studio shoots video and photos, your site can launch with real footage of your work instead of stock images. Current clients include a towing company in Gresham, a flatbed and dry van carrier in Wood Village, a working farm and dog-training academy in Enumclaw and a Portland videographer.",
    ],
    offerings: [
      { title: "Custom design & build", desc: "A fast, mobile-first site designed around your business, with clear buttons to call, book or request a quote on every page." },
      { title: "Local SEO", desc: "A page for each service and each town you serve, structured data, a sitemap and Google Search Console set up, so you show up when people nearby search." },
      { title: "Booking & lead forms", desc: "Booking requests, quote forms and tap-to-call buttons that send new leads straight to your inbox or phone." },
      { title: "Real video & photos", desc: "Launch films, short website loops and photos shot by Golden Boy Productions, so your site looks like your business." },
      { title: "Monthly site care", desc: "Updates, new pages, speed and security checks, and a regular look at your traffic and Google rankings." },
      { title: "Fixes & redesigns", desc: "Already have a site? Robert finds what is holding it back on Google, fixes it and modernizes the design." },
    ],
    projectSlugs: [],
    sites: [
      { name: "Tow Guys", type: "Towing & roadside assistance", location: "Gresham, OR", url: "https://www.towguysgresham.com", desc: "A call-first site for a 24/7 towing company, with its own page for every service and every town they cover, plus a regularly updated blog.", result: "Shows up on Google for its name and for local towing searches around Gresham, and brings in visitors from search every week." },
      { name: "FX4 Logistics", type: "Trucking & warehousing", location: "Wood Village, OR", url: "https://www.fx4logistics.com", desc: "A site for a locally owned flatbed, step deck and dry van carrier with warehouse storage off I-84, with its own pages for trucking, warehousing, the service area and driver jobs.", result: "Live since November 2026." },
      { name: "Pasture & Paw", type: "Farm, dog boarding & training", location: "Enumclaw, WA", url: "https://www.pasturepaw.com", desc: "A working farm and canine academy site with an online booking form for boarding and training, a dedicated dog boarding page and answers to common questions.", result: "Boarding requests started coming in through the site soon after launch." },
      { name: "Kyree Films", type: "Videographer", location: "Portland, OR", url: "https://kyreefilms.com", desc: "A portfolio site for a Portland videographer, with separate pages for weddings, events and sports so each one can be found on Google.", result: "Every service page is indexed by Google." },
    ],
    steps: [
      { title: "Listen First", desc: "A real conversation about your business, your customers and what the site needs to do: bring in calls, bookings or quote requests." },
      { title: "Design & Build", desc: "Pages, copy, photos and SEO planned around how your customers search, then built fast and mobile-first." },
      { title: "Launch & Manage", desc: "Search Console, analytics and forms set up at launch, then ongoing updates and a regular check on how the site is performing." },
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
  heading: "Films, photos and websites for trucking, towing and trade businesses",
  intro: [
    "Golden Boy Productions works with the businesses that keep Portland and Gresham moving: haulers, tow operators, builders and remodelers. Their customers usually find them on a phone, in a hurry, so the site has to do the selling: the number up top, real photos of real trucks and crews, and a page for every service and town they cover.",
    "The same small crew shoots and builds, so the photos and film on your site come from your own yard, shop or job site, not a stock library.",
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
    { name: "Royal Brand Woodworking", what: "Photo shoot + website", where: "Portland, OR", desc: "Custom cabinets and kitchen and bathroom remodels, with photos shot in the client's own shop.", to: "https://www.royalbrandwoodworking.com", label: "Visit the site" },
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
      link: { label: "Visit royalbrandwoodworking.com", to: "https://www.royalbrandwoodworking.com" },
    },
  ] as Story[],
};

// About page: the story behind the Golden Boy Productions mark.
export const sunStar = {
  title: "The sun star",
  text: [
    "The Golden Boy Productions mark is a six-petal rosette, a sun symbol found throughout Romanian folk art. It is carved into the wooden gates of Maramureș, painted on household objects and stitched into traditional embroidery, where it has long stood for light and protection.",
    "For Robert, it is a nod to his Romanian roots and to craft passed down by hand: the same care he tries to bring to every frame.",
  ],
};

// ── The homepage, "Through the O" (src/home.tsx) ───────────────────────────
// Each film plays inside its own name, and scrolling flies the camera through
// one letter: `target` is the index in `word` of a letter with a hole in it
// (A, D, O, P). `fit` is the word's width at a 1px font size in Golden Boy
// Gothic Expanded, measured once, so CSS can size it to the screen with no
// JavaScript; re-measure it if the word changes. Loops and posters live in
// public/home. Lines come from the project text or from Robert, nothing made up.
export type HomeFilm = {
  word: string;
  target: number;
  fit: number;
  loop: string;
  poster: string;
  kicker: string;
  lede: string;
  who: string;
  title: string;
  text: string;
  cta: string;
  to: string;
  cursor?: string;
};

export const homeHero = {
  word: ['GOLDEN', 'BOY'],
  target: 1,
  fit: 4.96,
  loop: '/home/hero.mp4',
  loopPortrait: '/home/hero-portrait.mp4',
  poster: '/home/hero.webp',
  // The reel is cut from these films; the caption names the one on screen.
  // [first frame at 24 fps, film]
  cuts: [
    [0, 'Matman Trucking'], [28, 'Hayes Hustle'], [62, 'Armadas Exterior'], [77, 'EMOPI'],
    [106, 'Matman Trucking'], [117, 'Strain'], [144, 'Hayes Hustle'], [174, 'Matman Trucking'],
    [201, 'Armadas Exterior'], [223, 'City of Fairview'], [234, 'EMOPI'], [262, 'Matman Trucking'],
    [284, 'Strain'], [307, 'Armadas Exterior'], [341, 'Hayes Hustle'], [366, 'EMOPI'],
    [396, 'Matman Trucking'], [421, 'Armadas Exterior'], [449, 'EMOPI'], [479, 'Matman Trucking'],
    [496, 'Strain'],
  ] as Array<[number, string]>,
  films: ['Matman Trucking', 'EMOPI', 'Armadas Exterior', 'Hayes Hustle', 'Strain', 'City of Fairview'],
};

// Two films to fly through: Matman and Armadas (Robert, Nov 18: more makes the
// scroll too long, so Hayes Hustle moved down to More work). The rest is in homeMore.
export const homeFilms: HomeFilm[] = [
  {
    word: 'MATMAN', target: 1, fit: 5.61,
    loop: '/home/matman.mp4', poster: '/home/matman.webp',
    kicker: '01 / Commercial film + photo / Gresham, OR / 2026',
    lede: "Oregon's first natural gas garbage transfer trucks, on film.",
    who: 'A Golden Boy production.',
    title: 'Matman Trucking, Gresham, 2026.',
    text: "A website film and photo set for Matman Trucking, which runs Oregon's first natural gas garbage transfer trucks. Photo and video shot together in Gresham.",
    cta: 'Watch the film', to: '/work/matman-trucking', cursor: 'Watch',
  },
  {
    word: 'ARMADAS', target: 4, fit: 6.23,
    loop: '/home/armadas.mp4', poster: '/home/armadas.webp',
    kicker: '02 / Commercial / Armadas Exterior',
    lede: 'Cousin Jerry versus the gutter.',
    who: 'A Golden Boy production.',
    title: 'Armadas Exterior.',
    text: 'A short commercial for Armadas Exterior. Cousin Jerry fumbles the tools, and the gutter wins.',
    cta: 'Start a project', to: '/contact',
  },
];

// "More work": a row each, with a clip or photo that follows the mouse.
export const homeMore = [
  { title: 'Hayes Hustle', meta: 'Nonprofit spotlight / 2025', to: '/work/hayes-hustle', peek: '/work/clips/hayes-hustle.mp4', cursor: 'Watch' },
  { title: 'Strain', meta: 'Short film / 48 Hour Film Project / 2026', to: '/work/strain', peek: '/work/clips/strain.mp4', cursor: 'Watch' },
  { title: 'EMOPI', meta: 'Community profile / Gresham, OR / 2025', to: '/work/emopi', peek: '/home/emopi-peek.mp4', cursor: 'Watch' },
  { title: 'City of Fairview', meta: 'Disaster preparedness PSA / Fairview, OR / 2025', to: '/work/disaster-preparedness', peek: '/home/fairview.mp4', cursor: 'Watch' },
  { title: 'Royal Brand Woodworking', meta: 'Photo shoot + website / Portland, OR / 2026', to: 'https://www.royalbrandwoodworking.com', peek: '/work/royal-brand-shoot.webp', cursor: 'View' },
  { title: 'Refined Kollective', meta: 'Fashion visual / 2025', to: '/work/refined-kollective', peek: '/projects/refined-kollective.webp', cursor: 'Watch' },
];

// "What I make": three words with the work inside them.
export const homeMake = {
  films: { fit: 3.69, loop: '/home/films.mp4', poster: '/home/films.webp', note: 'Commercials, short films and community spotlights.', to: '/services/video-production' },
  photos: {
    fit: 4.94,
    note: 'Photo sets on film days, and shoots of their own.',
    to: '/work',
    images: [
      { src: '/home/photos/matman-175.webp', alt: 'A Matman crew member in hi-vis working on a trailer, looking up', pos: '50% 38%' },
      { src: '/home/photos/royal-26.webp', alt: 'Red-gloved hands feeding a board into a machine at Royal Brand Woodworking', pos: '50% 55%' },
      { src: '/work/matman-147.webp', alt: 'The Matman Trucking logo on a truck door, framed by fall leaves', pos: '50% 50%' },
      { src: '/home/photos/royal-38.webp', alt: 'A hand guiding a board past a saw blade at Royal Brand Woodworking', pos: '50% 50%' },
      { src: '/home/photos/matman-153.webp', alt: 'A Matman crew member in a hi-vis hoodie walking to a truck', pos: '50% 45%' },
    ],
  },
  websites: {
    fit: 6.29,
    note: 'Built to show the work, and to get the call.',
    to: '/services/web-design',
    images: [
      { src: '/work/site-royal-brand.webp', alt: 'The Royal Brand Woodworking website' },
      { src: '/work/site-tow-guys.webp', alt: 'The Tow Guys website' },
      { src: '/work/site-pasture-and-paw.webp', alt: 'The Pasture & Paw website' },
      { src: '/work/site-kyree-films.webp', alt: 'The Kyree Films website' },
    ],
  },
  // LET'S MAKE / FILM. The second line cycles through what Robert makes, one word a
  // second. fit is the wider of "LET'S MAKE" and the longest word, so nothing moves.
  // Before adding a word, measure it: COMMERCIALS. (9.5) would shrink the whole line.
  close: {
    fit: 7.1,
    words: ['FILM.', 'ART.', 'ADS.', 'PHOTOS.', 'REELS.', 'WEBSITES.', 'STORIES.'],
    loop: '/home/close.mp4',
    poster: '/home/close.webp',
  },
};

export const homeAbout =
  'Robert started Golden Boy Productions to tell the stories happening in his own backyard. He directs, produces, and shoots, so the person you meet on day one is the same person behind the camera and in the edit.';


// The privacy page (/privacy). It has to match what the site really does: update it in the
// same PR as any new form field, tracker, embed or outside image host, and change `updated`.
export const privacy: {
  updated: string;
  intro: string;
  sections: Array<{ title: string; text: string[]; links?: Array<{ label: string; href: string }>; contact?: boolean }>;
} = {
  updated: 'December 21, 2026',
  intro: 'What robertlazau.com collects, who else sees it, and how to have it fixed or deleted.',
  sections: [
    {
      title: 'Messages',
      text: [
        'The contact form asks for your name, your email, the kind of project and your message. Robert uses them to answer you, and to plan the project if you hire him.',
        'Web3Forms delivers the form. It emails your message to Robert and keeps a copy in his account, along with your IP address, your browser type, the time and the page you sent it from. That helps it block spam.',
      ],
      links: [{ label: 'Web3Forms privacy policy', href: 'https://web3forms.com/privacy' }],
    },
    {
      title: 'Visits',
      text: [
        "Vercel hosts this site, so its servers see your IP address when they send you a page. Vercel also counts visits for Robert: the page, the site that sent you, your city, your device and your browser, plus how fast the page loaded. The count uses no cookies, and Vercel says it drops a visitor's session after 24 hours.",
        'Taps on the phone, email, review and social links are counted too, along with the kind of project picked when someone sends the form. Names, emails and messages stay out of those counts.',
        "Your browser remembers that the opening title has played so you don't see it twice. That stays on your device and clears when you close the tab.",
      ],
      links: [{ label: 'How Vercel counts visits', href: 'https://vercel.com/docs/analytics/privacy-policy' }],
    },
    {
      title: 'Videos and screenshots',
      text: [
        'Film pages load a player from YouTube or Google Drive. Google sees your IP address when that happens, and may set cookies and follow your activity on other sites. The YouTube players use its privacy-enhanced mode.',
        'The website design page shows screenshots of client sites that load from WordPress.com, which sees your IP address too.',
      ],
      links: [
        { label: 'Google privacy policy', href: 'https://policies.google.com/privacy' },
        { label: 'WordPress.com privacy policy', href: 'https://automattic.com/privacy/' },
      ],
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
