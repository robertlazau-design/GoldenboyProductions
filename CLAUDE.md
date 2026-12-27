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
| `src/App.tsx` | App shell, header, routes, Contact page and custom cursor |
| `src/gold.tsx` | The homepage, "Everyone turns gold" (see its section) |
| `src/home.tsx` | The poster-wall homepage (not shown while the gold one is), plus the shared `Poster` and `PhoneTabs` |
| `src/pages.tsx` | Work, project, service, trades, about and privacy pages |
| `src/data.ts` | All content |
| `src/seo.ts` | Routes and meta tags |
| `src/effects.tsx` | The sun mark, and the effects from the last design |
| `src/index.css` | Brand tokens, and the look of every page (`.wall`) |
| `scripts/posters/` | Prints the posters into `public/home/wall/`. Not part of the build |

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

- **Where it applies:** since Dec 22, 2026 every page has the look of "The wall" below. The brand book still covers the footer, the header lettering, the sun, sluglines and anything outside this site. Overcast shows nowhere on the site now; `.theme-dark` is the default for text on the boards, and `.paper` for text on paper.
- **Type:** Golden Boy Gothic, our renamed cut of Special Gothic (SIL OFL), self-hosted in `public/fonts/`. `font-display` = Expanded Bold for headings; `font-sans` = Regular/Medium for text; `font-label` = Condensed Bold for uppercase labels, nav and buttons, tracking `tracking-label` (0.03em). `font-slug` = Courier Prime for sluglines and screenplay-style quotes. No italics, no wide tracking.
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
- **Intro card:** `index.html` shows it once per browser session; after that `html.intro-seen` is set. The same head script sets `html.js`, which the homepage header needs before first paint.

## "Everyone turns gold" (Dec 26, 2026, a direction Robert is looking at)

A second look for the homepage only. Robert found the shadows version "blotchy" and asked for "a more autopilot version of the website" (launch.joinautopilot.com, by OFF+BRAND). What came over is the idea: one dark screen you scroll through, one plain line at a time. What's ours: Robert under the projector with his own films turning around him, and at every cut whoever is on screen turns solid October Gold. Every other page still has the wall.

- **To go back to the wall:** render `HomePage` instead of `GoldHome` in `src/App.tsx`. Nothing in `src/home.tsx` changed.
- **Order:** Robert, Films (Hayes Hustle), Photos (Royal Brand), Websites (four client sites on phones), then a light page: about, the work as a list, Coming in 2027, website prices, the FAQ, and the phone number on black.
- **Keep it clean.** No paint, paper, grain or texture on this page. The dots only show while the gold is arriving or leaving; while it's solid the edge comes from the cutout.
- **Words** are plain HTML in `goldAbout` and `goldScenes` (`data.ts`). The canvas is decoration (one WebGL2 shader, no library). Prices come from `packages`, the list from `wallWork`.
- **Scroll:** `HOLD` is how long each scene stays and `CUT` how long a cut takes, in screens.
- **Fallback:** reduce motion, no WebGL2 or no JavaScript shows the same scenes stacked, with stills. Save-Data: stills in the canvas, no clips.
- **Added the same night** (Robert: "throw in any other relevant pieces of creativity"), each from the reference wall or his notes:
  - **The word in the cut.** Films, Photos and Websites run the full width while the screen is gold, and swap the two colors: dark on the gold, gold on the dark (`word()` in the shader; the word is `step` in `goldScenes`).
  - **The lamp.** A warm light on the wall behind Robert follows the mouse, and wanders by itself on a phone. Keep it low: it lifts the noise in the photo.
  - **The sweeper** (`Sweeper`). The figure from the People Who Run Portland poster, drawn first, then his hi-vis vest arrives in dots. Hi-vis shows nowhere else on this page.
  - **Your turn** (`YourTurn`). Type a business name and it turns gold. It stays in the field, nothing sends or saves it, and the privacy page says so. Keep that true.
  - **The last scene** (`Close`, `lastScene`). A scene heading with Portland's real day and light, and Robert's one-business-day promise turned into the day itself ("you'll hear back by Monday"). It skips weekends and six holidays (`HOLIDAY`). Without JavaScript it's `replyPromise`, word for word. The lamp comes on when you get there.
- **Pictures:** `scripts/gold/build.py` writes `public/home/gold/`. Each file is the picture on top and its cutout underneath, so they can't drift apart. The clips are cut from the 720p to 900p files on the site; the camera originals would be sharper full screen.
- **Phone screenshots** in `phones.webp` were taken Dec 26, 2026. Take new ones when a client's homepage changes.

## "The wall" (Dec 22, 2026)

Robert picked this design ("4A") from three rounds of mockups, replacing "Through the O" (Nov 18). It's a green plywood fence with a wheat-pasted film poster for every job. The wall has its own colors and one typeface per film. The same day he asked for every other page in the same theme ("redesign all the other pages on this site as well? same theme?"), so it's the whole site now. The homepage comes first below, the other pages after.

- **Order:** three posters and the H1 strip → "Your name above the title" (about) → five more films → Coming soon → "Now put yours up" (type a name onto a poster) → Photos → Websites (prices as tear-off flyers) → the credits → FAQ (kept for the FAQ structured data) → the phone number.
- **What the page says:** the client is the star. The credits are about them, never about Robert's gear or crew.
- **Don't lean on trucking** (Robert, Dec 2026: "It's just a client that i worked with"). Matman is off the homepage; it has its own page and the trades page.
- **H1:** "Robert Lazau makes films, photos and websites for the people who run Portland.", visible on load.
- **Header:** a strip of paper. It slides away as you scroll down and comes back as soon as you scroll up, anywhere on the page (`.site-header`, `data-state` set in `App.tsx`). Robert asked for that on Nov 18.
- **Lifting a poster:** `Poster` and `Roll` in `src/home.tsx`. The sheet is 12 strips hinged with `rotateX`, in the page only while it's up. The film under it starts downloading when the poster lifts, not before.
  - Mouse: hover lifts it, a click opens the project. Touch: the first tap lifts it, the second opens. Keyboard: focus lifts it, Enter opens.
  - The middle poster lifts once by itself after load, unless someone has already touched a poster or scrolled.
  - Reduce motion: a still photo, no roll, no video. Save-Data: no video.
  - Posters are plain links in the prerendered HTML, so they work without JavaScript.
- **Content:** the `wall…` objects in `data.ts`. Flyer prices come from `packages`, so they can't drift from the Websites page. Valentines Model Mash and Hive Recovery stay on the wall, and the people in the client footage are cleared for the posters (Robert, Dec 22).
- **Coming soon:** `wallSoon` in `data.ts`, one entry per project, each with a poster and a short note. Only add a project Robert says can be announced. The first is The People Who Run Portland, set for 2027. It has no `under`, so it stays pasted down and is just a link. Robert, Dec 22: only the hi-vis sweeper poster for this film, not the grid of workers.
- **"Now put yours up":** Robert, Dec 22: these don't reuse posters from finished jobs. Each genre has its own art: a public-domain museum picture with one modern thing from running a business printed on it (pencil, coffee, traffic cone, "back in 5 minutes" sign, wet floor sign). Sources and rights are in `scripts/posters/src/museum/SOURCES.md`; the slip credits the three collections. The name stays in the browser (the privacy page says so; keep that true). It also goes into the credits. The five looks are in `GENRES` in `home.tsx`, and `front: true` means part of the picture stands in front of the name. A name has to stay readable, so check a short, a normal and a long one after moving anything. `MEASURED` holds the letter sizes of "Your Name", so the first paint is right before the fonts load.
- **Credits:** every line fills the sheet. `--fit` comes from League Gothic's letter widths (`ADVANCE`), so there's nothing to measure. Lines are in `wallCredits`: one set for wide screens, one for phones. Keep each phone line short.
- **Painted headings:** `.painted` clips a chipped-paint picture to the letters, over a pale fill in case the picture fails. They have `pointer-events: none` because tall letters overlap the buttons below.
- **`.paper`** turns the text tokens to ink on cream for anything printed on paper (header, slips, flyers, credits, FAQ).

### The other pages

All in `src/pages.tsx`, except Contact (`src/App.tsx`, because it holds the form). Shared pieces: `Slips` (torn notices), `Steps` (painted numbers, only for things that happen in order), `Prints` (photos with torn edges), `PosterRow`, `SitePosters`, `OpenSpot` and `Close` (heading, phone number, reply promise, button).

| Page | What hangs there |
| --- | --- |
| `/work` | Every job as a poster, edge to edge, with filters, then "The full list" on paper: every job in words. Order and links are in `wallWork` (`data.ts`). `BIG` in `pages.tsx` says which sheets are double size for each filter, so the wall comes out as a full rectangle: check all four filters after adding a poster |
| `/work/<slug>` | The fence is painted in the film's color (`data-paint`, one block per poster in `index.css`), and the title is set in the film's typeface (`face` and `em` in `wallWork`; `em` is the title's width in ems, whole and by its longest word). Then the poster, the player, a slip of facts, photos, more films |
| `/services/web-design` | A poster per client site with the real homepage underneath, then the packages as full flyers with phone tabs |
| `/services/video-production` | What Robert makes on slips, then six posters |
| `/services/nonprofit-video` | The "Your Cause" poster, then three films with what they're about, kinds of films on slips, and a sheet of questions |
| `/services/media-consulting` | A script page marked up in red pencil |
| `/trucking-towing-trades` | Five client posters, needs on slips, two stories with prints |
| `/about` | Robert's portrait as a pasted print, his quote painted across the boards, the sun painted big |
| `/contact` | The form as a flyer with phone tabs to tear off |
| `/privacy`, hidden Recaps and Movies | One plain sheet of paper |
| `public/404.html` | Its own static copy of the look: update it by hand |

- **Boards:** inner pages use `boards-green-1440.webp`, which shows less bare wood than the homepage's `boards-1440.webp` because there's more text on it. Film colors are in `PAINT` in `build.py`; keep them dark enough for cream text (4.5:1).
- **Headings:** `.painted.flat` for headings that can run past one line. Plain `.painted` is taller than its box, so it's only for short ones.
- **Client-site posters** (Tow Guys, FX4, Pasture & Paw, Kyree Films, Maple Classic Guide) are Robert's own posters for his clients, not the clients' branding: a museum picture and one thing from the client's day. If a client objects, take `art` out of `wallWork`. No MapleStory artwork on the Maple one.
- **The real homepage underneath** (`under-<name>.webp`, 640x966) is a picture taken Dec 22, 2026. Take a new one when a client's homepage changes. Nothing loads from WordPress.com any more.

### Adding or swapping a poster

1. Put the picture in `scripts/posters/src/` (museum pictures in `src/museum/`, with a line in `SOURCES.md`), plus a matte if someone is cut out. Real films and real facts only.
2. Write a `p_<name>()` in `scripts/posters/press.py` (films) or `sites.py` (Matman, Refined Kollective, client websites and Your Cause) and add it to `WALL` in `build.py` with a new seed (the seed sets the creases and tears).
3. Run `python3 scripts/posters/build.py <name>` (needs Pillow, numpy and opencv-python). It writes the two sizes to `public/home/wall/`.
4. Cut the clip for underneath: single clean shots, no burned-in titles, no audio, 2 to 9 s, `film-<name>.mp4` plus a first-frame `.webp`. For a photo, `under-<name>.webp`.
5. Add the job to `wallWork` in `data.ts`. For the homepage, add it to `wallFilms` too and place it with a `.film-<name>` rule in `index.css`.

To change a genre poster, edit its `g_<name>()` in `scripts/posters/genres.py` and run `python3 scripts/posters/build.py <genre>`. All five share one crease pattern (`SEED`), because the creases are laid over the live name.

### Fonts on the wall (all SIL OFL, licenses in `public/fonts/OFL.txt`)

| Font | Where |
| --- | --- |
| Sprat Condensed Black | Headings, Golden Boy, prices, "Drama" |
| Savate | Hayes Hustle, "Western" |
| Matemasie | Cousin Jerry, the sticker, "Monster movie" |
| Exile | Strain, "Dark comedy" |
| Barrio | Disaster Preparedness, "Disaster" |
| League Gothic | Credits and small print |
| Danfo, Bodoni Moda, Interlope, Cantique, Climate Crisis | Film titles on their own pages: Matman, Refined Kollective, Valentines, Hive Recovery, EMOPI. Each loads only there |

The lettering on every poster is part of the picture. Fonts used only there (Trickster, Blaka, Gajraj One, Fruktur, Risque, Jacquard 12, Gasoek One, Playwrite US Trad) are in `scripts/posters/fonts/`. Font files are the original, unmodified releases, because at least one has a reserved font name.

## Effects in `src/effects.tsx`

Only `SunMark` (header and footer), `reducedMotion` and `saveData` are used now. `Letterbox`, `HoverPreview`, `Theater`, `useCardGlow` and the `.glow-card` and `.focus-grid` styles belong to the design before the wall. They stay in the repo because Robert's "cinema pass" copies them to client sites; nothing on this site calls them. Same for the clips in `public/work/clips/`.

`data-cursor` still works: the custom cursor shows a word (`Watch` opens a film page, `View` opens a website).

## What the pages say (SEO pass, Dec 22, 2026)

Robert asked for an SEO pass with the redesign: "make sure all the right things are being said, also fix the wording". Before it, Google showed the site almost only for "golden boy" searches (121 impressions, 1 click in 28 days).

| Page | Search it answers (Semrush, US, monthly) |
| --- | --- |
| `/` | golden boy productions, Portland video and web design |
| `/services/video-production` | portland video production (170), video production portland (140), video production company portland (90) |
| `/services/nonprofit-video` | nonprofit video production (590, difficulty 14), nonprofit video production company (320), video production for nonprofits (140), fundraising video production (140) |
| `/services/web-design` | portland web design (1,000), web design portland (880), web design gresham oregon (40, the easiest) |
| `/trucking-towing-trades` | trucking website design (140), towing website design (110) |

- Keep the city and the service in the H1 and title of the service pages. Titles stay at 60 characters or less, descriptions at 155.
- Say "film" or "video", never "visual". Say "Robert", not "we", for what he does himself.
- No em dashes, no small label above every heading, no "showcasing" or "capturing the feel of".
- Homepage questions (`faqs`) are what a customer asks first: cost, what happens next, where. Prices in them have to match `packages`.
- The nonprofit page (`nonprofit-video` in `services`) names only Hayes Hustle as a nonprofit. EMOPI is "the EMOPI program in Gresham" and Fairview is a city. No discounts, prices or results on that page unless Robert gives them. Its `faqs` also print as FAQPage JSON-LD, and `films` picks which jobs get a poster with a description.
- `WebSite` in `index.html` is named "Golden Boy Productions" so Google can show that above the results instead of "robertlazau.com".

## Known to-dos

- ProfessionalService (a LocalBusiness type) has the profile's phone, `hasMap` and `sameAs`; no street address, since it's a service-area business.
- Armadas Exterior has no project page yet (no full film on YouTube); its homepage poster goes to Contact. Add a project once Robert sends the film and its year.
- The Disaster Preparedness ad's storm, rescue and grocery shots look like stock footage, so the posters use only its siren, exit-bar and map shots. Ask Robert before using the others.
- The old homepage's videos and photos in `public/home/` (everything outside `wall/`), `InstrumentSerif-Italic.woff2`, `public/work/clips/` and `public/work/site-maple-classic-guide.webp` and `site-tow-guys.webp` aren't used any more. Robert decides if they get deleted.

## Packages, the client page and the trades page (Nov 24, 2026)

- **Website packages** are `packages` on the web design service in `src/data.ts`: Starter $950, Standard $1,500 ("Most clients start here"), Signature $3,800 (adds a half-day shoot; $4,300 booked separately). Robert set these prices. They show at `/services/web-design#packages` and as priced `Offer`s in that page's Service JSON-LD. Change a price only when Robert does.
- **"You'll always know where your project stands"** (`hub` on the same service) shows a phone screenshot of the made-up sample client page, `https://clients.robertlazau.com/sample-8r83` ("Example Roofing Co.", in the Golden-Boy-Clients repo). Never show a real client's hub. Re-shoot `public/work/hub-sample.webp` (540 px wide) if the hub's look changes.
- **`/trucking-towing-trades`** (`TradesPage` in `src/pages.tsx`, content in `trades` in `src/data.ts`): the niche page for "the people who run Portland". It names only clients in `clientNames` and links from the footer, the web design packages and every service page.
- **Project stories** (`trades.stories`): Matman Trucking and Royal Brand Woodworking, with real behind-the-scenes photos in `public/work/stories/` (1200 px webp from Robert's Desktop folder "Golden Boy BTS and Port", shot by Grant Pauli). The slug lines use the photos' own capture times. A story with a `project` slug also shows on that project page as "Behind the scenes". Add a story only from real photos and facts Robert has confirmed.

## Contact form and the reply promise

- The contact form sends through Robert's paid Web3Forms account (form "Golden Boy Productions contact form", to robertlazau@gmail.com, created Nov 24, 2026). The access key is the `VITE_WEB3FORMS_ACCESS_KEY` setting in the Vercel project (Config type, set by Robert); it never goes in the code. Vite bakes it in at build time, so a new key needs a redeploy. Without it the form shows the call/email message instead of pretending to send.
- Success and failure show on the page (`contactStatus` in `src/App.tsx`), never in a pop-up. A hidden `botcheck` box stops simple bots. Never send a test message yourself; Robert sends the test.
- `replyPromise` and `nextSteps` in `src/data.ts` are Robert's own words (Nov 24, 2026): he replies within one business day, then a 15-minute call, then a written plan and price. They show on Contact, at the bottom of every page and in the thank-you; the numbered steps (`NextSteps`) are on Contact and the trades page. Change them only when Robert changes how he works.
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
