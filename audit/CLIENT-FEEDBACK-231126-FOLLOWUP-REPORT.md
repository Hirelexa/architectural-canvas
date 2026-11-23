# Follow-up 24/11 — 8 SEO city pages (point 9) and open items — report

Branch `client-feedback-231126` in architectural-canvas (Tours website), A-T-T (Admin Portal), backend and artchitectours-grid-journey. **Nothing is deployed or committed yet.**

Two limits shaped this round:

- **No production access.** The development environment has no database, storage or admin credentials for the server.
  - Everything that writes production data is delivered as a script: city content, blog tags, the image migration, the text import and the destination fixes.
  - Each script runs as a dry run by default and backs up before it writes.
  - I ran all of them against a local copy of the Tours CMS and checked the result in the rendered site.
- **No physical devices.** Screenshots and interaction checks were made with browser emulation: iPhone 13 (Safari/WebKit), Pixel 7 (Chrome), iPad (WebKit) and a 1440 px desktop.

Screenshots and checks are in `D:\Projects\ATT\feedback-231126-screenshots\` (`admin\` for the Admin Portal, `reports\` for the CSV/JSON outputs).

---

## 1. Part A — city pages

### A9 check — sentence coverage and counts

Method: the checker removes the "do not publish" items (A2) from each document, splits the rest into sentences, and looks for each sentence in the server-rendered page. Collapsed sections count, because their text is in the HTML on load.

| City (language) | Sentences present | Features | "Which tour" | Pros / Cons | Tips | Resources | Reviews | Blog |
|---|---|---|---|---|---|---|---|---|
| Barcelona (ES) | **100 %** (59/59) | 6 | 3 | 4 / 3 | 4 | 3 | hidden (none supplied) | auto from tags (none tagged yet); 3 ideas stored |
| Sevilla (ES) | **100 %** (58/58) | 6 | 3 | 4 / 3 | 4 | 3 | hidden | same; 3 ideas stored |
| Madrid (ES) | **100 %** (58/58) | 6 | 3 | 4 / 3 | 4 | 3 | hidden | same; 3 ideas stored |
| Londres (ES) | **100 %** (59/59) | 6 | 3 | 4 / 3 | 4 | 3 | hidden | same; 3 ideas stored |
| Lisboa (ES) | **100 %** (59/59) | 6 | 3 | 4 / 3 | 4 | 3 | hidden | same; 3 ideas stored |
| Berlín (ES) | **100 %** (59/59) | 6 | 3 | 4 / 3 | 4 | 3 | hidden | same; 3 ideas stored (split from one line) |
| Milan (EN) | **100 %** (87/87) | 8 | 3 | 4 / 4 | 4 | 3 | none (hidden) | 3 existing articles |
| Helsinki (EN) | **100 %** (97/97) | 8 | 4 | 4 / 4 | 4 | 3 | 2 verbatim | 1 existing article |

Checks on all 8 pages:

- exactly one H1 (the document's H1; the large city name in the hero is not a heading);
- no editor material on the page: no "Propuesta…", URL or keyword blocks, notes, footnote numbers, sources, blog ideas, invented reviews or "Steam of Life";
- the document text does not appear on the page's other language version;
- canonical, hreflang (en/es/x-default), BreadcrumbList (Home › Destinations › Country › City), and Review markup only on Helsinki (its 2 real reviews);
- meta title ≤ 60 and description ≤ 155 characters.

### Page URLs per language

The pages are not live yet. These are the paths the site will publish:

- **Spanish city pages:** `/es/destinations/barcelona`, `/es/destinations/seville`, `/es/destinations/madrid`, `/es/destinations/london`, `/es/destinations/lisbon`, `/es/destinations/berlin`. On the Spanish domain, if the domain strategy is chosen, the same paths without `/es`.
- **English city pages:** `/destinations/milan`, `/destinations/helsinki`.
- **Other language versions:** use the same layout, with each language's own domain text where it was imported. Sections with no text in a language are hidden.

### Old URLs → new pages (301, one hop, language kept)

| City | ES | EN | FR | CA | PT |
|---|---|---|---|---|---|
| Barcelona | /tour/tours-en-barcelona | /tour/barcelona-tours | /tour/visiter-barcelone | /tour/tours-a-barcelona | /tour/tour-barcelona |
| Sevilla | /tour/tours-en-sevilla | /tour/tours-in-seville | /tour/visiter-seville | /tour/tours-a-sevilla | – |
| Madrid | /tour/tours-en-madrid | /tour/tours-in-madrid | /tour/visiter-madrid | /tour/tours-a-madrid | /tour/madrid-arquitetura |
| Londres | /tour/tours-en-londres | /tour/london-tours | /tour/visiter-londres | /tour/tours-a-londres | – |
| Lisboa | /tour/tours-en-lisboa | /tour/lisbon-tours | /tour/visiter-lisbonne | /tour/tours-a-lisboa | /tour/lisboa-arquitetura |
| Berlín | /tour/tours-en-berlin | /tour/tours-in-berlin | /tour/visiter-berlin | /tour/tours-a-berlin | /tour/tour-berlim |
| Milan | /tour/tours-en-milan | /tour/tours-in-milan | /tour/visiter-milan | /tour/tours-a-mila | – |
| Helsinki | /tour/tours-en-helsinki | /tour/helsinki-tours | /tour/visiter-helsinki | /tour/tours-a-helsinki | /tour/helsinki-arquitetura |

Each old URL goes to `/destinations/<city>` in its own language. A language that is not published yet falls back to English.

### Tours named in "Which tour is right for you?"

All named tours that exist are linked to their tour page. These have **no matching tour in the catalogue**, so they are left as plain text:

- Seville: "Tour del Regionalismo"
- London: "Tour del legado olímpico"
- Lisbon: "Tour de Arquitectura contemporánea"
- Helsinki: "Alvar Aalto and contemporary architecture"

These links are approximate, please confirm:

- Barcelona: "Tour de Urbanismo y Barcelona Moderna" → *21st Century Urbanism*
- London: "Tour de Brutalismo y regeneración" → *Battersea*
- Berlin: "Tour de la reunificación" → *City Center*
- Seville: "Tour de Arquitectura Contemporánea" → *Contemporary Architecture I*

### Design

The design builds on the reference: a hero photo with a dark title panel, and the intro beside a sticky "Features" panel. On top of that it adds:

- numbered feature tiles with icons;
- larger headings with section numbers;
- a reading width of about 70 characters;
- full-width tour photos between sections;
- collapsible sections with chevrons (first one open, all text in the HTML);
- pros and cons as two separate lists, so unequal lengths never leave empty boxes or ✗ marks;
- a review carousel and blog cards that swipe on mobile, without the orange tags;
- a coral closing call-to-action band with "Contact us" / "Contáctanos".

On mobile the features panel sits under the intro and tables become stacked cards. Screenshots: `desktop__city-*.png`, `desktop__city-*__full.png`, `iphone-safari__city-*.png` (and full-page versions), `android-chrome__…`, `ipad__…`.

### Meta titles/descriptions — Spanish pages: **proposed, client to approve**

| City | Title | Description |
|---|---|---|
| Barcelona | Tour Barcelona: arquitectura con arquitectos locales | Tour Barcelona con arquitectos locales: Modernismo, Gaudí, Plan Cerdà y arquitectura contemporánea. Tours privados y a medida. Pide tu propuesta. |
| Sevilla | Arquitectura Sevilla: tours con arquitectos locales | Arquitectura Sevilla con arquitectos locales: mudéjar, regionalismo, Expo 92 y Metropol Parasol. Tours privados y a medida. Pide tu propuesta. |
| Madrid | Arquitectura de Madrid: tours con arquitectos locales | La arquitectura de Madrid con arquitectos locales: Paseo del Arte, Castellana, brutalismo y Madrid Río. Tours privados y a medida. Pide propuesta. |
| Londres | Londres arquitectura: tours con arquitectos locales | Londres arquitectura con arquitectos locales: High-Tech en la City, brutalismo del Barbican y regeneración urbana. Tours privados a medida. |
| Lisboa | Tours en Lisboa con arquitectos locales \| Artchitectours | Tours en Lisboa con arquitectos locales: Baixa Pombalina, manuelino, Siza y Souto de Moura. Recorridos privados y a medida. Pide tu propuesta. |
| Berlín | Tour arquitectura Berlín con arquitectos locales | Tour arquitectura Berlín con arquitectos locales: Isla de los Museos, Reichstag, Potsdamer Platz y Hansaviertel. Tours privados a medida. |

Milan and Helsinki use the title and description from their documents, unchanged.

### Small editorial decisions to confirm

- **"Already published:"** before the Oodi link (Helsinki) was treated as an editor's label and not shown.
- **Milan and Helsinki article cards** show each post's own title. The description from the document appears under the card.
- **Pros cells** in the Barcelona/Lisboa tables were bold as a whole cell (table styling). They are shown as normal text with a ✓.

---

## 2. Part B

| Item | Status | Notes |
|---|---|---|
| **B1** Run the three data scripts | **Not done on the server** (no credentials) — run locally where possible | **Text import:** dry run on live data matched tours ES 183, FR 143, PT 28, CA 0; cities EN 101, ES 95, FR 92, CA 88, PT 47 (of 103). I ran its city part against the local CMS: 415 city texts written, and the French Barcelona page shows its artchitectours.fr text.<br>**Unmatched tours:** 52 (ES), 92 (FR) and 207 (PT) tours have no source page on that domain. All 235 for CA, because artchitectours.cat has no tour pages. The per-tour list with reasons is `reports/import-language-content-dryrun.csv`.<br>**City/language pairs from the new documents** (8 cities, ES or EN) are now skipped by the import, so it can never overwrite them. The rewritten 235-word Barcelona text is replaced in ES by the HUB text; EN and FR Barcelona get their original domain texts.<br>**Images and destination hierarchy scripts:** need the server database and Cloudinary; nothing changed there. |
| **B2** All images on the new storage | **Not done** (needs B1 image script on the server) | Baseline scan of the built site, image references to the old domains: home 7, /destinations 102, /tours-display 94, Barcelona page 23, Helsinki page 18, a tour page 20, /blog 12. After `migrate_legacy_images.py --apply` these become Cloudinary URLs. The optimiser stays on (Vercel builds, quality 85). |
| **B3** Blog content links | **Done (script), not applied** | `rewrite_blog_links.py` dry run on the 371 live articles: 420 links to the old Tours domains in 135 posts. **408 rewritten** to new URLs (posts → /blog/…, tours via WordPress id, city pages, 301 map). **12 have no new page** (Spanish-domain articles and one missing post) and stay as they are. 287 links to artchitectourstravel.com (Trips site) are left alone. The site also rewrites links when rendering, and any old `/{post}/` URL 301s to `/blog/{post}`. |
| **B4** Featured destinations | **Done (a, c); list for (b)** | (a) The homepage falls back to the 5 default cities when none is featured. The Destinations page never shows an empty section (featured first, then A–Z).<br>(b) Featured on the old .com site: **Barcelona, Bordeaux, Brasília, Glasgow, London, Marseille, Moscow, Nantes, New York, Paris, Tokyo**. The .es site adds Berlin, Liverpool and Manchester. New York and Marseille only get a Tours record once `fix_destination_hierarchy.py --create-missing` runs. Not pre-set: waiting for the client's confirmation.<br>(c) Featured is per record and each site reads only its own records. The Seville split into Tours and Trips records is in `fix_destination_hierarchy.py` (not run: no credentials). |
| **B5** Admin repo | **Done** | Dependencies installed and production build OK. The repo has **no lint or typecheck setup**, so I ran an ad-hoc ESLint pass (undefined names). It found **a real bug on main: the Create/Edit Tour page crashed on render** (undefined `s`) — fixed.<br>Pre-existing, not fixed (outside this brief): undefined `editingContact` / `setActiveCategory` in CRMPage.jsx, missing `useLanguage` import in TemplateGalleryModal.jsx.<br>**Flows tested** with the admin running against the local Tours CMS (production read-only):<br>– City Pages: Barcelona ES loads separate hero / H1 / intro fields; saving the ES tagline changes ES only.<br>– Hide switch: saves and clears.<br>– Feature rows (6) editable.<br>– Marquee phrases editable.<br>– Blog Posts: real articles listed, with the city tag picker.<br>– Destinations: one website per record.<br>– Create Tour: renders with City + Country.<br>– Locked/Unlocked: still in Catalogue → Tours.<br>Saving blog tags and Featured against production was not attempted. Screenshots in `admin\`. |
| **B6** Backend | **Partly done** | The service starts locally (SQLite dev mode added for previews). New column tests (`backend/tests_feedback`, 3 passed) confirm:<br>– Contact form → `trip.inquiries`: first_name, last_name, email, phone, **country (empty by default)**, **city**, destination, group_size, inquiry_type, language, subscribe_newsletter, preferred_date, package_type, duration, interests, source "Tours Website · contact".<br>– Booking → `we_travel.users` first_name, last_name, phone, country; existing customers keep their data.<br>The existing tours_service suite **cannot start**: `tests/conftest.py` imports `app.seed`, which has never existed in git history (pre-existing).<br>A real contact message and test booking against the live database was not possible without credentials.<br>**Bug found and fixed:** creating a CMS item in English lost its text whenever a machine-translation call failed (two marquee phrases were stored empty). |
| **B7** Real devices | **Emulated only** | No physical devices are available here. Emulated iPhone/Safari, Android/Chrome, iPad and desktop: **60 of 62 checks pass**. They cover one H1 on each city page, collapsible sections, the lightbox (7.2), the FAQ accordion (1.3), catalogue card links (7.1), the submenu under its tab and staying open (desktop hover, iPad tap), the contact form with no default country and 120 flag images, and the Barcelona→London search. The 2 failures are CORS refusals from the production API to my `localhost` preview (not the site). Real-device checks are still needed on the preview deployment. |
| **B8** Marquee | **Done** | Design text set as content: "Plan your year of architecture tours · Book your spot now · Start discovering", in both strips, as phrases. ES/FR/PT/CA translations are *proposed* (client to check). They are also the built-in fallback, so "DEFAULT_MARQUEE" appears nowhere (built output and pages scanned).<br>On/static/off is now stored language-independently. It used to be machine-translated ("animated" → "animado").<br>Production: `seed_city_hubs.py --shared-only`. |
| **B9** Client decisions | Listed in §4 | |

---

## 3. Where each city section is edited

Admin Portal → **Content** → Content Module **Tours Website** → **City Pages (hero, texts, SEO)** → choose the city → choose the language. Every field has a help text; list sections support add, delete and reorder.

| Page section | Admin section · field |
|---|---|
| Hero: country label, city name, tagline, image | 1 · Hero |
| H1 + introduction (bold, italic, links) | 2 · H1 title + introduction |
| Who are these tours for? | 3 (+ hide switch) |
| What makes them unique? | 4 (+ hide switch) |
| Features (any number of rows) + note | 5 · Features (rows) |
| Tours in the city | automatic (tours linked to the city, Content → Catalogue / Create Tour) |
| Which tour is right for you? (options, tour links) | 6 · Options |
| Pros / Cons | 7a Pros (heading + list), 7b Cons |
| Tips | 8 · Tips |
| Our guides | shared: City Pages → *Shared blocks* · Our guides (a city can override it in 9) |
| Recommended resources | 10 · Resources |
| Reviews (quote, name/country, tour, per-review hide) + Trustpilot/Google widgets | 11a Reviews, 11b Review widgets |
| Related blog posts | automatic from Content → **Blog Posts** → City tags; optional listed posts + descriptions in 12 |
| Closing call to action | 13 |
| Meta title / description, keywords | SEO (not shown on the page) |
| Editorial sources, blog ideas | internal notes sections (not shown) |
| Marquee | Content → Tours → **Home Page** → Top Header Marquee / Homepage Marquee |

---

## 4. Everything that still needs the client or the server

**Needs server credentials** (run in this order):

1. `fix_destination_hierarchy.py --create-missing`
2. `import_language_content.py`
3. `city_hubs/seed_city_hubs.py --cms-api <tours API> --we-travel-api <we_travel API> --token <admin token>` — loads the 8 pages, shared guides and marquee, and tags the 4 Milan/Helsinki posts.
4. `rewrite_blog_links.py`
5. `migrate_legacy_images.py --measure`, then `--apply`

Each one runs dry first. Then deploy the backend, admin and websites, test on real devices, and scan the live site for old-domain images.

**Needs a client decision:**

- **"More info" → "Contact us":** confirm the button under the Exclusive box (the footer toggle was left unchanged).
- **Catalan tour pages:** artchitectours.cat has no tour pages. Supply Catalan texts or hide Catalan for tour pages?
- **Spanish meta titles/descriptions:** approve the six proposals above.
- **Translations:** EN/FR/PT/CA versions of the 6 Spanish city pages, and ES/FR/PT/CA versions of Milan and Helsinki, to enter in the Admin Portal.
- **Reviews:** supply them, plus the Trustpilot Business Unit ID and Google widget URL, for the Spanish cities and Milan.
- **Tour links:** confirm the approximate links and the 4 unmatched tour names above.
- **Featured destinations:** confirm which to mark (list in B4), or mark them in Content → Destinations.
- **Marquee:** check the proposed ES/FR/PT/CA translations.
- **Editorial details:** "Already published:" label and article card titles (above).
