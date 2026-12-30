# RobertLazau.com: notes for Claude

The portfolio site for Robert Lazau, director and producer, and his company Golden Boy Productions. Read this before changing anything.

## How Robert works

- **Never commit to `main`.** Use a feature branch and open a pull request; Robert merges.
- **Keep commits few.** Vercel has a daily build cap, so bundle related changes into one PR.
- **Show the change first.** Before opening a PR, send a side-by-side video (now vs. new) and the gzip size difference.
- **Don't invent facts.** No made-up numbers, client details, awards or quotes. If something is unknown, ask.
- **Client names:** only real clients that already appear on the site and that Robert has confirmed (`clientNames` in `src/data.ts`).

## Business details (match the Google Business Profile)

These match Golden Boy Productions' verified Google Business Profile. Use them exactly, and change them only when the profile changes. They live in `business` in `src/data.ts` (header, footer, Contact page) and in the Organization and ProfessionalService JSON-LD in `index.html`.

| Field | Value |
| --- | --- |
| Name | Golden Boy Productions |
| Address | None. It's a service-area business, so never add a street address. |
| Phone (shown) | (503) 863-8966 |
| Phone (link) | `tel:+15038638966` |
| Phone (JSON-LD) | `"+1-503-863-8966"` |
| Google profile | https://maps.google.com/?cid=2653123704889832847 (`hasMap` and `sameAs`) |
| Google review link | https://g.page/r/CY91IOfzydEkECE/review |
| LinkedIn | https://www.linkedin.com/company/golden-boy-productions/ |
| Golden Boy Instagram | https://www.instagram.com/goldenboyproductionss/ |
| Robert's Instagram | https://www.instagram.com/robertrgb/ (Person `sameAs`, with IMDb) |
| Service area on the profile | Oregon, Tigard, Gresham, Portland |

- The review link is for everyone who worked with us. No screening and no "happy clients only" wording.
- Label the two Instagrams clearly: "Golden Boy on Instagram" and "Robert on Instagram".
- `areaServed` keeps its older entries (Fairview, Pacific Northwest) and adds the profile's (Tigard, Oregon). Change it in both `index.html` and `AREA` in `src/seo.ts`.

## Stack

- Vite, React 19 and Tailwind CSS 4, hosted on Vercel.
- Every route is prerendered to static HTML by `scripts/prerender.mjs`.
- `npm run build` builds and prerenders. `npm run lint` type-checks.
- **IndexNow:** `.github/workflows/indexnow.yml` runs `scripts/indexnow.py`. After a merge to main that changes the site, it waits for Vercel's deploy of that commit, checks the key file is live and sends every page in the live sitemap to IndexNow (Bing and the others that use it). Run it by hand from the Actions tab. The key is `public/e765a3b30fe8455f3db351a8d43031c2.txt` and is public by design: it only proves the site owns the submissions. Google doesn't use IndexNow; it reads the sitemap.
- **Old pages keep their redirects** (`redirects` in `vercel.json`). Google remembers old addresses for months, so never drop one while editing that file:

  | Old address | Goes to | Why |
  | --- | --- | --- |
  | `/behind-the-scenes` | `/work` (permanent) | Page replaced by Project Recaps on Oct 18, 2026. Its redirect was lost on Oct 29 and Google logged a 404 on Dec 10. When Recaps come back, point it at `/recaps`. |
  | `/favorite-movies` | `/` | Hidden for now (Nov 2026). |
  | `/recaps`, `/recaps/*` | `/work` | Hidden until there's more recap content. |

| File | What's in it |
| --- | --- |
| `src/App.tsx` | App shell, header, footer, routes, Contact page and custom cursor |
| `src/gold.tsx` | The homepage |
| `src/spool.tsx` | The film reel on the homepage ("The work") |
| `src/town.tsx` | Portland as a model at night, with jobs lit up in their towns (homepage) |
| `src/cut.tsx` | The opening shot of every inner page, and the "next film" link |
| `src/door.tsx` | The cabinet door that opens on Royal Brand's page |
| `src/carry.ts` | The frame you click grows into that film's page |
| `src/scene.tsx` | The last scene, at the bottom of every page but Contact and Privacy |
| `src/pages.tsx` | Work, project, service, trades, Gresham, Royal Brand, about and privacy pages |
| `src/data.ts` | All content |
| `src/seo.ts` | Routes and meta tags |
| `src/effects.tsx` | The sun mark, and the effects from the last design |
| `src/index.css` | Brand tokens, and the look of every page (`.gold`) |
| `scripts/gold/` | Makes the pictures, clips and cutouts (`build.py` for the homepage, `photos.py` for its photos, `sites.py` for its phone screenshots, `cuts.py` for inner pages, `town.py` for the model of Portland (Blender), `door.py` for Royal Brand's door (Blender), `share.py` for the share pictures). Not part of the build |
| `scripts/posters/` | Prints the film posters from the last design. Not used on the site now |

## Brand (the one place for the look)

Brand v2, "Work Light" (Nov 2026). Full brand book: the Golden Boy Productions design system (https://claude.ai/artifact/RPwLHPjmLXq4EngjVhq98X). The tokens live in `src/index.css`. Use the token classes, never hex:

| Token | Overcast (default) | `.theme-dark` | Use |
| --- | --- | --- | --- |
| `ground` | `#ecebe6` | `#191a17` | Page background (`bg-ground`) |
| `ground-raised` | `#f6f5f1` | `#24251f` | Cards and form fields |
| `ink` | `#191a17` | `#ecebe6` | Text (`text-ink`), 14.6:1 |
| `ink-muted` | `#4a4b46` | `#b9b8b1` | Secondary text. Never lighter, never `ink/40`-style opacity for text |
| `line` | asphalt 18% | overcast 20% | Rules and card borders (`border-line`) |
| `accent` | `#6b5000` brass | `#ebb517` gold | Gold when it has to be text: links, hovers, icons |
| `sun` | `#ebb517` | same | October Gold. Fills only: buttons, slugline tape, the sun. Never text on Overcast (1.6:1) |
| `on-sun` | `#191a17` | same | Text on a `sun` fill |

Also `overcast`, `asphalt`, `aluminum`, `slate`, `hi-vis` as fixed palette colors.

- **Where it applies:** the site has its own quieter version, "Everyone turns gold" below: near-black (`--dark`), a slightly lifted black for cards (`--lift`), warm white type (`--word`) and October Gold. The brand book still covers the sun, sluglines and anything outside this site.
- **Type:** Golden Boy Gothic, our renamed cut of Special Gothic (SIL OFL), self-hosted in `public/fonts/`. On this site everything is `font-sans`: Regular, big and tight, for headings, and Regular/Medium for text. Off the site, `font-display` = Expanded Bold for headings; `font-label` = Condensed Bold for uppercase labels, nav and buttons, tracking `tracking-label` (0.03em). `font-slug` = Courier Prime for sluglines and screenplay-style quotes. No italics, no wide tracking.
- **The sun:** `SunMark` (static, `currentColor`) in `effects.tsx`; files in `public/brand/`. In the font, ☀ (U+2600) is the outline sun and ☼ (U+263C) the solid one.
- **Slugline tape:** `.slug` in `index.css`. Real places and times only: `EXT. TRUCK YARD - GRESHAM, OR - MORNING`.
- **Never:** gold italic accent words, tiny caps tracked wide, corner crop marks, gradients or glows as decoration, fake film grain, metallic gold. (A scrim over a photo is fine.)
- **Feel:** daylight, crew not agency. It should feel like a call sheet and a truck door, not a luxury title sequence.

## Motion rules

- **Easing:** `--ease-cinematic` (`cubic-bezier(0.16, 1, 0.3, 1)`, or `[0.16, 1, 0.3, 1]` in motion/react) for reveals and entrances. `--ease-cut` (`cubic-bezier(0.76, 0, 0.24, 1)`) for things that open or close.
- **What to animate:** only `transform` and `opacity`, plus SVG stroke offsets. Never animate layout.
- **Reduce motion:** every effect needs a `prefers-reduced-motion` fallback that shows the finished state.
- **Mouse-only effects:** put them behind `(hover: hover) and (pointer: fine)`.
- **Text:** keep all of it in the prerendered HTML. Never hide content until JavaScript runs.
- **Libraries:** don't add animation libraries. `motion` is already in the bundle.
- **Phones:** check that nothing makes the page scroll sideways (`scrollWidth` must equal the viewport width).
- **The opening** plays once per browser session; after that `html.intro-seen` is set. On the homepage it's the sun charging up and going off (below); on any other page it's the title card in `index.html`. Add `?intro` to the address to see it again. The same head script sets `html.js`, which the homepage header needs before first paint.

## "Everyone turns gold" (Dec 26, 2026)

The look of the whole site. Robert asked for "a more autopilot version of the website" (launch.joinautopilot.com, by OFF+BRAND) after finding a painted version "blotchy", then said "i love this direction". It replaces "The wall" (Dec 22), whose code is in git history before this branch.

What came over from Autopilot is the idea: one dark screen, one plain line at a time. What's ours: Robert's own films, and at every cut whoever is on screen turns solid October Gold with a word running through them, swapping the two colors where they cross.

- **Keep it clean.** No paint, paper, grain or texture. Dots only show while the gold is arriving or leaving; while it's solid the edge comes from the cutout. One accent: gold. (The photos and films keep their own colors.)
- **Every page is dark, top to bottom** (Robert, Dec 27: "there is a lot of white"). Opening shot, black page carried by the clients' pictures, one solid gold stretch (`.gold-block`; the homepage has none), last scene. No white sections. Don't fill space with plain lists: put the job's own picture beside its name (`thumbOf`).
- **What the page says:** the client is the star. Never lean on Robert's gear or crew.
- **Don't lean on trucking** (Robert, Dec 2026: "It's just a client that i worked with").
- **Reduce motion, no WebGL2 or no JavaScript:** stills, no canvas. All words are plain HTML; the canvases are decoration.

### The homepage (`src/gold.tsx`)

- **H1:** "Robert Lazau makes films, photos and websites for the people who run Portland.", visible on load.
- **The opening** (Robert, Dec 27: "i want it to charge up and explode leading into the revolving videos around me"). The sun starts small and turning, on black. It swells into a halo behind Robert's head while light runs in from the edges, trembles, draws in for a tenth of a second and goes off: one flash, a ring of solid gold in dots, and the films fly out past the camera and settle into orbit. Robert is solid gold, then the gold leaves him.
  - It's `opening()` in `gold.tsx`, once in the shader (what it looks like) and once in `run()` (when, and where the films are). `CHARGE` is how long it charges, 1.55 seconds; it also waits for the pictures, 5 seconds at most. Any key, tap or scroll sets it off early.
  - The first paint is an SVG sun in `index.html`, so something moves before the script is in. The words are painted under it from the start (Google measures that), and rise when it goes off.
  - If the script never comes, the cover lets go by itself after 6 seconds. No opening with reduced motion, data saver or no WebGL2.
  - Keep it to one flash. No sound.
- **Order:** Robert under the projector, Films (Hayes Hustle), Photos (Royal Brand and Matman, to flick through), Websites (six, on phones that turn as you scroll), then: about, the work on a film reel, Portland at night, website prices, the FAQ (kept for its structured data), Your turn, the last scene.
- **Words** are `goldAbout` and `goldScenes` in `data.ts`. Prices come from `packages`, the list from `wallWork`.
- **Scroll:** `HOLD` is how long each scene stays and `CUT` how long a cut takes, in screens. If a screen can't keep up, `tune()` draws fewer pixels, and only switches in the middle of a cut.
- **No jitter when a scene takes over** (Robert hit this Dec 27). Two rules: anything that moves with the scroll needs its own clock per scene (`push()`), because one shared clock restarts at the takeover and the picture snaps. And nothing big is copied to the graphics chip mid-scroll: pictures and words are made ahead (`whenStill`). To check, step the scroll evenly across each `START` and compare neighboring frames: the change should stay flat.
- **Photos you flick through** (Robert, Dec 27: "flick through all the photos and put matman trucking photos in there as well"). Twelve, the two jobs taking turns (`goldPhotos`). Drag, swipe, tap, swipe sideways on a trackpad, or use the arrows; a fast flick smears like a whip pan. Up and down still scrolls the page.
  - A small copy of all twelve loads first (`photos/small.webp`), so a fast flick never shows a hole. The full ones load as you get near, and only six stay in memory.
  - Each photo has its own cutout in `photos/shapes.webp`, so whichever one is up turns gold at the cut to Websites.
  - To add one: put the 1800 x 1200 file in `<models folder>/photos`, add it to `PHOTOS` in `scripts/gold/photos.py`, run it (`--look` shows the cutouts), and add the same line to `goldPhotos`. The grid is 4 x 3: more than twelve needs `cell()` in the shader changed too. No behind-the-scenes photos with crew or gear.
- **Websites turn sideways as you scroll, then the page moves on** (same message). `STAY` and `FLIP` are how long each one faces you and how long the turn takes, in screens. The page inside each phone scrolls along. The names between the arrows link to the real sites (`goldSites`).
  - The screenshots are two phone screens tall, taken from each site's own build (`sites.py`, then `build.py phones`). Retake them when a client's homepage changes. All six are from Dec 27, 2026.
- **The work is one reel of film** (`src/spool.tsx`, Dec 27). Robert found the list of names "a bit messy" and asked for Kyree's logo case, but as "a film reel where you can unspool the film for more of my work". One real object with every job on it, and a label for the one in the light.
  - The reel is the sun star: its six petals are the spokes. It's drawn in a shader, so it turns under real light. The roll gets smaller as film comes off and is nearly bare at the end.
  - Pull the film, swipe, scroll sideways, click the reel or the loop, use the arrows, or tab through the frames. The frame in the light opens its job; any other frame comes to the light first.
  - It opens on a 3, 2, 1 leader, once, when it's on screen. The last frame is always "Yours next."
  - The links are real HTML on top of the canvas, frame for frame. With reduce motion or no WebGL2 they're a strip that scrolls sideways, with the names under it.
  - It only draws when something moves. While a clip plays, only that frame is redrawn.
- **On a gold block the custom cursor is dark** (`isOnGold` in `App.tsx`). Blended with gold it came out blue.
- **The lamp** on the wall behind Robert follows the mouse. Keep it low: it lifts the noise in the photo.
- **Portland at night, between the reel and the prices** (`src/town.tsx`, Robert picked it on Dec 30, 2026: "Go with the city"). A black model of the city with the rivers in gold, and eight jobs standing in their towns like drive-in screens. They switch on one by one as the model scrolls up and stay on. Each screen opens its job.
  - Only jobs with a town on this site are on it. A screen marks a town, never an address. Don't guess a town: ask Robert.
  - The dark city is one picture and each screen's light is another, laid over it with `mix-blend-mode: screen`. With reduce motion, data saver or no JavaScript it's one picture with every screen on.
  - `scripts/gold/town.py` makes all of it in Blender (`wide`, `phone`; add `draft` for a quick look, `keep` to redo the pictures without rendering). Rivers, bridges, islands and hills are at their real places, checked against USGS map tiles on Dec 30, 2026. The rivers are drawn a little wide, the hills and downtown tall, and the blocks are made up.
  - To add or change a job: put it in `JOBS` in `town.py` (both views), run both, and copy the `spots` lines it prints into `goldTown` in `data.ts`. The words there count the jobs: change them too. A new picture for a job (`r-<name>.webp`) means running it again.
  - This spot was open for three days. Before that it had the gold "Coming in 2027" block for the documentary The People Who Run Portland, with a street sweeper, then an animated road flagger (Robert, Dec 27: "omit the flagger and the people whor un portland from the website"). Don't bring the project or the flagger back. Only a project he says can be announced.
- **Your turn** (the button is from Dec 27, 2026): type a business name and "Start a project for <name>" appears under it. It opens the contact form with "This is for <name>." in the message, and the name runs through the gold as the page opens. It never writes over a message someone has started. The name is only in the page's memory: nothing is stored, it's not in the address or in an event, and it's only sent if they send the form. The privacy page says exactly that. Keep it true.

### Inner pages (`src/pages.tsx`, `src/cut.tsx`; Contact is in `src/App.tsx`)

- **The opening** (`Opening`) is a full-screen shot from `shots` in `data.ts`. Coming from another page it starts solid gold and resolves into the shot, so a click reads as a cut (unless you clicked a film's own frame, below). It doesn't play on the first page someone lands on. The picture stays put while the page slides up over it, and turns gold on the way.
- **The frame you click goes with you** (`src/carry.ts`, Robert said yes to it on Dec 27; the idea is Exo Ape's page carry, on the workbench). Click a film (or Royal Brand) on the homepage's reel, on a Work tile or on a "Next film" that has let go of its gold: the page around it goes dark and the frame grows into the film's opening shot. Everything else (menu, buttons, websites, tiles without a film page) still cuts through gold.
  - On the reel and "Next film" it's the same clip as the opening, so the clip itself is handed over and never stops. That's why a film's reel picture (`r-<slug>.webp`) and its opening have to come from the same shot. A Work tile is another shot from the film, so the frame cuts to the opening's shot as it starts to grow.
  - It's one layer over both pages, moved with `transform` and `opacity` only. The page changes when the dark is complete, and the layer leaves when the new page is showing the same picture in the same place. `lands()` has to match `on()` in the shader in `cut.tsx`: change them together.
  - `DARK` and `GROW` are how long it takes. A picture that isn't there in 0.45 seconds: the page arrives through gold. No carry with reduced motion.
  - Back from a film's page, the reel is still on the frame you left (`left` in `spool.tsx`).
- **Phones:** the shot takes the top two thirds and the words sit on black under it. `at` in `shots` is where to look, on wide screens and on phones: check both.
- **A film's page** ends on the next film, already gold. Pointing at it lets go of the gold; clicking opens on the same frame.
- **Royal Brand's page** (`/work/royal-brand`, Dec 30, 2026; `RoyalBrandPage` in `pages.tsx`, words in `royalBrand` in `data.ts`): the first job page that isn't a film's. One cabinet door goes through the shop in six full-screen photos, each sliding over the last, then the finished door swings open (`src/door.tsx`), you go through it into solid gold, and the shop's website is behind it.
  - **The times on the photos are real**, read from Grant Pauli's files (his numbers 50, 38, 24, 12, 7 and 4; the lower the number, the later the photo). Numbers 27 to 30 show other parts, not this door. Never make up a time or a step.
  - Two Roberts: always write "Robert Burlacu" or "Burlacu" for the client and "Robert Lazau" here.
  - What the site does (the order form, booking, the pages) was read off royalbrandwoodworking.com. Check it there when that site changes.
  - The door is two pictures turned with CSS, front and edge, from `scripts/gold/door.py`. Its corner joints stay closed: gold showing through them made the real joints look bad. With reduce motion or no JavaScript there's no door, just the words and the phone on gold.
  - The photos are in `public/work/royal-brand/`: 1800 x 1200, and `-tall` (900 x 1350) for phones. The opening's cutout is the first one in `photos/shapes.webp`.
- **A job page that isn't a film's:** give the job `page` in `wallWork` (and `site` if it has a website), with its opening in `shots[page]`. The reel, the city and the Work tiles then grow into it like a film (`shotOf`). `slug` is only for films: "More films" and "Next film" use it.
- **Work:** the filter is the headline. Tiles are the client's own footage, or their homepage on a phone. With a mouse the clip plays while you point at it; on a phone, while it's mid-screen. Nothing downloads before that. "Yours next" is always last.
- **Contact:** opens on Robert (`shots.contact`), looking at the form. The light comes up on him as the form fills in (`data-lit`, 0 to 3). When a message is sent he turns gold with "Thanks, <first name>" running through him (`say` on `Opening`); with reduce motion the card turns gold instead. The page scrolls to the thank-you, because the form is gone and the page gets shorter. The name is only drawn on the visitor's screen.
- **The last scene** (`src/scene.tsx`): a scene heading with Portland's real day and light, and the one-business-day promise turned into the day itself ("you'll hear back by Monday"). It skips weekends and six holidays (`HOLIDAY`). Without JavaScript it's `replyPromise`, word for word.
- `public/404.html` is its own static copy of the look: update it by hand.

### Share pictures and the video label (Dec 27, 2026)

- **The picture people see when a link is shared** is `public/share/<name>.jpg` (1200 x 630, under 200 KB): one for the site, one per film, and one each for video production, nonprofit video, web design, the trades page, Gresham and Royal Brand. `shareOf` in `src/seo.ts` picks it, and the build stops if one is missing. `public/og-image.jpg` is a copy of the site's, for old links.
- **Real people, all their detail** (Robert, Dec 27, about a first version with everyone turned solid gold: "the pictures have the yellow silhouette instead of detail, don't really like that"). A real frame, the name in white under the people, and gold only on the logo's sun. Pick a frame with a face or a clear action, eyes open, and keep the name off faces.
- `python3 scripts/gold/share.py` makes them from the films and pictures on the site; `--look` writes them all to one sheet, `/tmp/share.png`. A picture from a different shot than the page's opening needs its own words in `SHARED_ALT` in `src/seo.ts`.
- Apps keep an old picture for a while. To refresh one, paste the page's address into Facebook's Sharing Debugger or LinkedIn's Post Inspector.
- **`VideoObject` on film pages** tells Google the page is for watching that film. It needs the real date the video went up (`uploaded` in `data.ts`, from Google Drive or YouTube) and is left off without one. Matman Trucking has none yet: ask Robert for its YouTube date. Never guess. When a film moves to YouTube, change its date with its link.

### Adding a job

1. **A film:** pick a clean shot with a clear shape in it (a person, a horse, an exit bar). Real footage only, no burned-in titles. Add it to `SHOTS` in `scripts/gold/cuts.py` and run `python3 scripts/gold/cuts.py <models folder> <slug>`. It writes the first frame, its cutout and the clip to `public/cuts/`. Check that the shot doesn't run into the next one, and look at the shape before using it.
2. Add its line to `shots` in `data.ts` (word, where to look, alt text).
3. For its tile: `film-<name>.mp4` and a first-frame `.webp` in `public/home/wall/` (2:3, no audio), or `under-<name>.webp` for a photo. Then a line in `wallWork`.
4. Every job also needs its small picture for the Work page (`thumbOf`) and its frame for the homepage reel (`frameOf`, 800 x 500): add it to `THUMBS` in `scripts/gold/cuts.py` (a website goes in `reel()` too, with a 1440 x 900 screenshot of its homepage), then `python3 scripts/gold/cuts.py <models folder> thumbs reel`.
5. A film also needs its share picture (a line in `PICS` in `scripts/gold/share.py`, then run it) and its `uploaded` date.
6. **A website:** a phone screenshot, 480 wide, as `public/cuts/site-<name>.webp`, the name in `SITE_ART` in `pages.tsx`, and a line in `wallWork`. Take new screenshots when a client's homepage changes (FX4 is from Dec 27, 2026, Royal Brand, Tow Guys, Kyree Films and Pasture & Paw from Dec 26, Maple from Dec 22). `web-design.webp` shows four of them too. For the homepage, add it to `SITES` in `sites.py`, to the `phones` line in `build.py` and to `goldSites`; the shader draws six.

The clips are cut from the 720p to 900p files on the site; the camera originals would be sharper full screen.

## Effects in `src/effects.tsx`

Only `SunMark` (header and footer), `reducedMotion` and `saveData` are used now. `Letterbox`, `HoverPreview`, `Theater`, `useCardGlow` and the `.glow-card` and `.focus-grid` styles belong to an older design. They stay in the repo because Robert's "cinema pass" copies them to client sites; nothing on this site calls them. Same for the clips in `public/work/clips/`.

`data-cursor` still works: the custom cursor shows a word (`Watch` opens a film page, `View` opens a website). `finePointer` is used too.

## What the pages say (SEO pass, Dec 22, 2026)

Robert asked for an SEO pass with the redesign: "make sure all the right things are being said, also fix the wording". Before it, Google showed the site almost only for "golden boy" searches (121 impressions, 1 click in 28 days).

| Page | Search it answers (Semrush, US, monthly) |
| --- | --- |
| `/` | golden boy productions, Portland video and web design |
| `/services/video-production` | portland video production (170), video production portland (140), video production company portland (90) |
| `/services/nonprofit-video` | nonprofit video production (590, difficulty 14), nonprofit video production company (320), video production for nonprofits (140), fundraising video production (140) |
| `/services/web-design` | portland web design (1,000), web design portland (880), web design gresham oregon (40, the easiest) |
| `/trucking-towing-trades` | trucking website design (140), towing website design (110) |
| `/gresham` | video production in Gresham (volume not checked). It leads with film on purpose: `/services/web-design` already answers "web design gresham", and this page links to it |

- Keep the city and the service in the H1 and title of the service pages. Titles stay at 60 characters or less, descriptions at 155.
- Say "film" or "video", never "visual". Say "Robert", not "we", for what he does himself.
- No em dashes, no small label above every heading, no "showcasing" or "capturing the feel of".
- Homepage questions (`faqs`) are what a customer asks first: cost, what happens next, where. Prices in them have to match `packages`.
- The nonprofit page (`nonprofit-video` in `services`) names only Hayes Hustle as a nonprofit. EMOPI is "the EMOPI program in Gresham" and Fairview is a city. The price is the same as any other video (below). No discounts or results on that page unless Robert gives them. Its `faqs` also print as FAQPage JSON-LD, and `films` picks which jobs are shown with a description.
- `WebSite` in `index.html` is named "Golden Boy Productions" so Google can show that above the results instead of "robertlazau.com".

## Known to-dos

- ProfessionalService (a LocalBusiness type) has the profile's phone, `hasMap` and `sameAs`; no street address, since it's a service-area business.
- Armadas Exterior has no project page yet (no full film on YouTube); its tile goes to Contact. Add a project once Robert sends the film and its year.
- The Disaster Preparedness ad's storm, rescue and grocery shots look like stock footage, so the site uses only its siren, exit-bar and map shots. Ask Robert before using the others.
- Not loaded by any page now: the posters (`public/home/wall/<name>-<width>.webp`, boards, paint and paper), the wall's fonts in `public/fonts/`, the older videos and photos in `public/home/` (everything outside `wall/` and `gold/`), `InstrumentSerif-Italic.woff2`, `public/work/clips/` and `public/work/site-maple-classic-guide.webp` and `site-tow-guys.webp` Robert decides if they get deleted. `scripts/gold/` cuts from those older videos, so keep `hero.mp4`, `films.mp4`, `hayes.mp4` and `fairview.mp4`.

## Packages, the client page and the trades page (Nov 24, 2026)

- **Website packages** are `packages` on the web design service in `src/data.ts`: Starter $950, Standard $1,500 ("Most clients start here"), Signature $3,800 (adds a half-day shoot; $4,300 booked separately). Robert set these prices. They show at `/services/web-design#packages` and as priced `Offer`s in that page's Service JSON-LD. Change a price only when Robert does.
- **Video starts at $2,800** (Robert, Dec 27, 2026: "work out the numbers for the video work based on my prices from the price jump on my website delivery"). It's `start` on the video production service: a half-day shoot with a short film and photos. The sum: site and shoot are $4,300 separately, a Standard site is $1,500, so the shoot is $2,800. It shows on `/services/video-production#packages`, under the website prices on the homepage, in the homepage `faqs` and as a minimum price in the Service JSON-LD. The nonprofit page shows the same price, because Robert charges everyone the same (Dec 27, 2026: "I don't charge people different even non profits"). If a package price changes, do the sum again, in both services.
- **"You'll always know where your project stands"** (`hub` on the same service) shows a phone screenshot of the made-up sample client page, `https://clients.robertlazau.com/sample-8r83` ("Example Roofing Co.", in the Golden-Boy-Clients repo). Never show a real client's hub. Re-shoot `public/work/hub-sample.webp` (540 px wide) if the hub's look changes.
- **`/trucking-towing-trades`** (`TradesPage` in `src/pages.tsx`, content in `trades` in `src/data.ts`): the niche page for "the people who run Portland". It names only clients in `clientNames` and links from the footer, the web design packages and every service page.
- **`/gresham`** (Dec 30, 2026; `GreshamPage` in `src/pages.tsx`, content in `gresham` in `src/data.ts`): the jobs made in Gresham, then the two next door in Fairview and Wood Village. Names, words and prices come from the jobs and packages, so there's nothing to keep in step but the count in `lede`. It opens on the model of the city up close (`town.py gresham` in Blender). It links from the footer, every service page and the "Gresham" tag on the homepage's city. Another town gets a page only when there are enough real jobs there to fill one.
- **Project stories** (`trades.stories`): Matman Trucking and Royal Brand Woodworking, with real behind-the-scenes photos in `public/work/stories/` (1200 px webp from Robert's Desktop folder "Golden Boy BTS and Port", shot by Grant Pauli). The slug lines use the photos' own capture times. A story with a `project` slug also shows on that project page as "Behind the scenes". Add a story only from real photos and facts Robert has confirmed.

## Contact form and the reply promise

- The contact form sends through Robert's paid Web3Forms account (form "Golden Boy Productions contact form", to robertlazau@gmail.com, created Nov 24, 2026). The access key is the `VITE_WEB3FORMS_ACCESS_KEY` setting in the Vercel project (Config type, set by Robert); it never goes in the code. Vite bakes it in at build time, so a new key needs a redeploy. Without it the form shows the call/email message instead of pretending to send.
- Success and failure show on the page (`contactStatus` in `src/App.tsx`), never in a pop-up. A hidden `botcheck` box stops simple bots. Never send a test message yourself; Robert sends the test.
- `replyPromise` and `nextSteps` in `src/data.ts` are Robert's own words (Nov 24, 2026): he replies within one business day, then a 15-minute call, then a written plan and price. They show on Contact, at the bottom of every page and in the thank-you; the numbered steps (`NextSteps`) are on Contact and the trades page. Change them only when Robert changes how he works.
- **Texts** (Dec 27, 2026: "yes my number can get texts"): "Text Robert" (`business.textHref`, class `is-text`) opens a text to the business number that starts "Hi Robert,". It shows only on touch screens, on Contact and at the bottom of every page, plus "Text" in the footer; a computer may have nothing to open it with, so there it says "Call or text". Don't promise a text reply time.
- **Automatic "got it" email:** a Web3Forms setting (Autoresponder, on Robert's paid plan), not in the code. Only Robert can turn it on. The privacy page already says it may happen.
- The movie recommendation form still uses EmailJS; the contact form doesn't.

## Lead events

- `src/leadEvents.ts` counts taps as Vercel Web Analytics custom events (Pro plan): `Call Click`, `Text Click`, `Email Click`, `Review Click`, `Google Profile Click`, `Directions Click` and `Instagram Click`, from one click listener started in `src/main.tsx`. Properties: `page` and `spot` (nearest `data-spot`, else footer, header/nav, the section id, or page).
- The Google profile link (`maps.google.com/?cid=…`) counts as `Google Profile Click`, not `Directions Click`. Both Instagram links count as `Instagram Click`.
- The contact form (`handleContactSubmit` in `src/App.tsx`) sends `Form Sent` (page + project type) when Web3Forms accepts it, and `Form Error` (page) when it doesn't or the access key is missing.
- Two properties per event at most (Pro's limit). Never put names, emails or messages in an event.

## Privacy page (`/privacy`)

- Content is `privacy` in `src/data.ts`; the page is `PrivacyPage` in `src/pages.tsx`. It's linked in the footer and under the contact form's button.
- It describes what the site really does: the contact form (Web3Forms), Vercel Web Analytics and Speed Insights, lead events, YouTube and Google Drive players, and the `gb-intro` note in session storage.
- **Any PR that adds a form field, a tracker, an embed or an outside image host updates this page and its `updated` date too.** Same when one is removed.
- It makes promises for Robert (what he does with messages, that he doesn't sell data, that he'll delete on request). Change those only when he says so.

## Google Ads tracking (removed Dec 21, 2026)

Robert stopped the campaign in December 2026, and the Google tag was still sending every visitor to Google's remarketing. The tag, `trackAdsConversion` and both conversion calls came out in the PR that added the privacy page. No page should load `googletagmanager.com` or `doubleclick.net` now.

If he runs ads again, revert that part of the PR and use the same values:

| What | Value |
| --- | --- |
| Google tag (in `index.html`, right after `<head>`) | `GTM-NVZ26P6K` |
| Google Ads account | `AW-18579845176` |
| Contact form conversion label (fired once, after Web3Forms accepts the message) | `AW-18579845176/6tqtCK2U9rkdELjgx5tF` |
| Phone tap conversion label (fired on every `tel:` tap) | `AW-18579845176/hNhLCLCU9rkdELjgx5tF` |

- Update the privacy page in the same PR: it says the site has no ad trackers.
- Turn remarketing off in Google Ads unless Robert wants it.
- No GA4, enhanced conversions or other Google add-ons unless Robert asks.
