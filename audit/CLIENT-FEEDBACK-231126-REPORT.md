# Client feedback "Comments Tours Website – 23/11" — implementation report

Branch `client-feedback-231126` in four repositories: **architectural-canvas** (Tours website), **A-T-T** (Admin Portal), **backend** (tours_service, we_travel_service, trip-service) and **artchitectours-grid-journey** (Trips website, one filter). Nothing is deployed yet.

Some fixes change **data** (images, texts, destination links). There are no database credentials in the development environment, so these are delivered as scripts that run on the server. Each script does a dry run first and writes a backup before it changes anything (see §7).

---

## 1. Checklist

| # | Item | Status | What changed |
|---|------|--------|--------------|
| 1.1 | Homepage videos too dark | Done | Removed the 20 % opacity on the videos and the extra dark layer per panel; the full-screen dark overlay became a soft vignette behind the headline only (text keeps its shadow for contrast). |
| 1.2 | Marquee shows "DEFAULT_MARQUEE" | Done | Both strips (top of every page + under the homepage videos) now read their phrases from the Admin Portal, one phrase per row, per language, with On/Static/Off and an optional link. Seamless loop (two identical groups, constant speed), pauses on hover, never shows a translation key. |
| 1.3 | FAQ answers open by default | Done | New accordion: only questions on load, +/− toggles, click again to close; answers stay in the page HTML for SEO. Used on the homepage and every city FAQ, all languages. |
| 2.1 | Images on the old websites | Done (script to run) | Answer in §2. Script `migrate_legacy_images.py` copies every image to the new storage (Cloudinary) and rewrites all references. |
| 2.2 | Blurry images | Done | Cause and fix in §2. |
| 3.1 | City/tour texts per language from each domain | Done (script to run) | Machine translation switched off on the website. Import script brings each domain's original text (com / es / fr / cat / com.br) into its language. City pages are never machine translated in the Admin Portal either. |
| 3.2 | Barcelona page review, `barcelona-4` slug | Done | The Barcelona text on the site was not the original (a rewritten 235-word text, ~4 % overlap with the 1,335-word original); the import restores the original text in each language. Clean slugs everywhere (`/destinations/barcelona`, `/london`, `/madrid`, `/paris`, `/malaga` …) with a 301 from the old ones. |
| 4.1 | Country selector | Done | Starts empty ("Select country"), searchable, real flag images (no emoji letters), country names in the visitor's language; saves the English country name as before. Same picker for the phone prefix. |
| 4.2 | New "City" field | Done | Field "City" with suggestions from the Tours cities, pre-filled from city/tour pages; new database column, shown in Admin → Inquiries and included in the confirmation email. |
| 4.3 | Section title | Done | "2. Your Tour Details & Preferences" in all five languages. |
| 4.4 | "PUERTO" / "GATO" | Done | Language names are fixed values (stored in English, displayed as Español / Inglés / Portugués / Catalán …); never translated — on the website and in the backend form definition. |
| 5.1 | Orange tag on blog cards | Done | Removed from the blog card everywhere (blog, city pages, tour pages) and from the cards on the Tours hub page. |
| 5.2 | Blog links to the old website | Done | Answer in §2. |
| 5.3 | City tags + recommended posts | Done | Admin → Blog Posts: multi-select of Tours cities per post. Tagged posts appear first on the city page and on every tour page of that city; category matches fill the rest; the section is hidden when there is nothing. |
| 6.1 | Submenu alignment | Done | Each submenu is anchored to its own tab (it used to be drawn at one fixed position for all tabs). |
| 6.2 | Submenu position / hover gap | Done | Directly under the label, no gap (hover area padding), 250 ms close delay, keyboard focus and Escape, first tap opens on touch screens. |
| 7.1 | Catalogue clicks | Done | Destination and tour cards are one link (image + title), pointer cursor, no lightbox. |
| 7.2 | Lightbox on detail pages | Done | Kept on the tour carousel and city hero; added to city-page landmark, chapter and gallery photos. |
| 8.1 | "More info" → "Contact us" | Done | "Contact us" button directly under the "Exclusive and private architecture tours" box on city and tour pages; opens the contact form with city (and tour) pre-filled. See note in §6. |
| 8.2 | Featured destinations missing (Seville) | Done (script to run) | Cause and separation in §5. |
| 8.3 | Country → City → Tour | Done (script to run) | City + Country required on every tour in the Admin Portal and saved as a real link; server links legacy saves automatically; breadcrumbs Destinations › Country › City › Tour; list of tours in §4. |
| 9 | New SEO city-page design | Template done — **content blocked** | Reusable city template with hero, key facts, sticky in-page menu, intro + contact box, tours, long-form chapters, landmarks, quote band, neighbourhoods, practical info, gallery, FAQ (+ FAQ schema), related posts, closing call-to-action; one H1, H2/H3 structure, meta title/description, alt texts, internal links. Every section is editable per language in Admin → City Pages. **The Word documents and the design reference were not attached**, so the six texts are not on the pages yet (see §6). |
| 10.1 | Booking customer fields | Done | First name / Last name (separate), email, phone with flag prefix, Country (required, no default, flags), comments — each saved to its own database column. Mapping in §3. |
| 11.1 | Hide Locked/Unlocked tabs | Done | Tabs removed from the public catalogue (the total is in the results line, so no "All tours" tab). Admin status and the on-request booking flow are unchanged. |
| 11.2 | City search relevance | Done | City matches first (grouped), then country/title, looser matches only when nothing better exists. Local names work: "London" and "Londres" both return exactly the four London tours; "Sevilla" returns the five Seville tours. |
| 12 | Where to edit city hero texts | Done | Answer in §2. |

---

## 2. Answers to the client's questions

**1.2 — Where to edit the marquee.** Admin Portal → Content → choose **Tours Website** in "Content Module" → **Home Page**:

- **Top Header Marquee (strip at the top of every page)** and **Homepage Marquee (strip under the hero videos)**.
- In each section, "Marquee phrases" has one row per phrase (+ Add item, ↑/↓ to reorder). Choose the language at the top of the page to enter the phrases for that language.
- "Display": *On — animated*, *On — static*, *Off (hidden)*.
- Optional "Link URL" makes the strip clickable.
- If no phrase is entered, the built-in default text is shown — never a placeholder.

**2.1 — Images on the current websites at launch.** Today almost every image on the new site is still loaded from the old WordPress servers:

- 1,219 tour images from www.artchitectours.com and 60 from artchitectourstravel.com
- 128 destination covers
- all 370 blog covers, plus 337 images inside blog articles (on .com, .es and .fr)

If the old hosting is switched off, these images disappear. They will **not** stay online by themselves. The script `migrate_legacy_images.py` downloads the original file of every one of them, stores it on the new platform's storage (Cloudinary) and replaces every reference in the database (tours, galleries, destinations, blog covers and article bodies, CMS sections). Its report lists each image with its old and new address. After it has run, no page depends on the old servers. Until then the website already requests the original files (see 2.2).

**2.2 — Why the images were blurry, and the fix.**

Causes:

1. The original import saved many tour gallery photos as WordPress *thumbnails* instead of the originals: 387 gallery images were 300×200 or 1024×683 copies, stretched into large frames.
2. The image optimiser was switched off, so there were no sharp, correctly sized versions per screen.
3. Its quality setting would have been 75, which softens architectural detail.

Fix:

- The site now always requests the original upload (originals exist for all sampled thumbnails, 25/25).
- The optimiser is on for Vercel builds and serves responsive versions (srcset) of the originals at quality 85. It never enlarges an image beyond its original size.
- The migration script stores originals only, without re-compressing them.

Some originals are themselves small. For example, several Madrid tour covers uploaded in January–February 2026 are only 600×400 (Markets, Temples, Industrial spaces, River, Social housing). These cannot get sharper without new photos. The script's `--measure` report lists every original narrower than 1,200 px.

**5.2 — Blog links and redirects.**

- Every blog card and every link inside an article now points to the new site: `/blog/<slug>`. Links to old .com articles are rewritten when the page is built.
- New posts get their address automatically from their slug (Admin → Blog Posts shows it).
- Redirect plan:
  - The fixed 301 list covers the old WordPress URLs known at audit time.
  - In addition, any old `/{post-slug}/` address that matches a post now answers with a 301 to `/blog/{post-slug}`. This also covers future posts and the 16 posts missing from the fixed list.
  - Old destination slugs (`/destinations/barcelona-4`) answer with a 301 to the clean slug.
- Links to artchitectourstravel.com (the Trips site) and to the .es/.fr articles are left as external links until those sites move.

**12 — Where each city text is edited.** Admin Portal → Content → Tours Website → **City Pages (hero, texts, SEO)** → choose the city. Then choose the language at the top.

- **Hero**:
  - *Country label* — the small line, e.g. "France"
  - *City title / H1* — e.g. "Paris"; leave blank for "Architecture tours in Paris with local architects"
  - *Tagline / subtitle* — e.g. "The architecture that never ends"
  - optional hero image
- **Main description**: the city's body text, separate from the hero titles.
- **SEO**: meta title and meta description.
- The long-form sections: key facts, chapters, landmarks, quote, neighbourhoods, practical information, gallery, FAQ, closing call-to-action.

Cover image, country and Featured status stay in Content → Destinations.

---

## 3. Contact form and booking fields → database

**Contact forms** (contact, tailor-made, tour packages, workshops, talks) → table `trip.inquiries`:

| Form field | Column | Type | Required |
|---|---|---|---|
| First name | `first_name` | text | yes |
| Last name | `last_name` | text | yes |
| Email | `email` | text (validated) | yes |
| Phone (flag prefix + number) | `phone` | text, "+34 612…" | no |
| Country | `country` | text, English country name | yes |
| City *(new)* | `city` *(new)* (+ `destination` for compatibility) | text | no |
| Preferred date | `preferred_date` *(new)* | date, ≥ 20 days ahead | no |
| Group size | `group_size` | integer | yes |
| Inquiry type | `inquiry_type` | text | per form |
| Package / Duration (tour packages) | `package_type`, `duration` *(new)* | text | per form |
| Interests | `interests` | text | per form |
| Preferred language | `language` | English / Spanish / French / Portuguese / Catalan | yes |
| Message | `message` (details summary + client note) | text | per form |
| Newsletter | `subscribe_newsletter` | boolean | no |
| *(automatic)* website + form | `source`, e.g. "Tours Website · contact" | text | — |

Before this change, country was also written into `destination`; date, package and duration existed only inside the message text; every enquiry was labelled "Trips Portal Inquiry".

**Booking (tour pages)** → `we_travel.users` (customer) and `we_travel.bookings`:

| Booking field | Column |
|---|---|
| First name / Last name *(now two fields)* | `users.first_name`, `users.last_name` (+ `users.full_name`) |
| Email | `users.email` |
| Phone (flag prefix) | `users.phone` (+ booking notes) |
| Country *(new, required, no default, flags)* | `users.country` |
| Comments for the guide | `bookings.notes` ("Customer comments") |
| Date / duration / people / payment | `tours.departure_date`, pricing fields, `bookings.notes`, `payments` (unchanged) |

Locked-tour quote requests use the same fields and go to `trip.inquiries` with source "Tours Website · tour-quote".

---

## 4. Tours without a correct country/city link (§8.3)

41 of the 235 tours could not be reached through Country → City.

**19 had no city link:**

- Paris – Olympic Village
- Copenhagen ×2
- Sydney ×2
- New Delhi
- Brasília ×3
- Guanajuato ×2
- Zacatecas–Guanajuato combo
- Utrecht
- Recife
- Tacubaya
- Tlatelolco
- Zacatecas
- Cancún
- Granada
- Benidorm

**22 were linked to a Trips-site destination:**

- Hong Kong ×2
- Dubai ×2
- Buenos Aires ×2
- Marseille ×4
- New York ×5
- Venice ×2
- Seville ×5 (shared record)

`fix_destination_hierarchy.py` fixes them:

- Links Paris, Copenhagen, New Delhi, Brasília and Mexico City (Tacubaya, Tlatelolco) to their existing Tours cities.
- Gives Seville its own Tours record.
- With `--create-missing`, creates the 14 Tours cities that do not exist yet: Hong Kong, Dubai, Sydney, Buenos Aires, Marseille, New York, Venice, Guanajuato, Zacatecas, Cancún, Utrecht, Recife, Granada, Benidorm. Their text is copied from the Trips record where one exists, for the client to review.
- Corrects countries stored as the city name (Seville → Spain).

From now on the admin form only accepts a tour with a Tours city (country shown automatically) and saves the link.

---

## 5. Featured destinations and Tours/Trips separation (§8.2)

**Why Seville did not appear:**

- Seville was a single record shared by both websites ("Both") with country "Seville".
- The Tours Destinations page kept only Tours records, so searching returned "0 cities".
- The Tours homepage ignored the Featured flag completely (five cities were fixed in code).
- The Trips website loaded every destination, Tours ones included.
- No destination currently has Featured switched on in the database, so the client should mark the featured cities again after deployment.

**Now:**

- Each website shows only its own destinations.
- The admin form offers "Tours website" or "Trips website" (no new shared records). Featured is per record, so per website.
- The Tours homepage grid and the top of the Destinations page use the Tours Featured flag.
- The script splits the existing shared record (Seville) into a Tours record and a Trips record.
- The Destinations search also finds local names (Sevilla, Londres) and countries.

---

## 6. What could not be done (and why)

1. **§9 content** — the six Word documents and the design reference were not attached to the request. The template is built and every field is ready in Admin → City Pages. As soon as the documents arrive, the texts can be entered there (or imported) for Barcelona, Seville, Madrid, London, Lisbon and Berlin.
2. **Data scripts not yet run** — images (§2.1/2.2), per-language texts (§3.1), destination links and Seville split (§8.2/8.3). They need the server's database and storage credentials. Dry-run results on a copy of the live data:
   - Language import — tours: Spanish 183, French 143, Portuguese 28; cities: English 101, Spanish 95, French 92, Catalan 88, Portuguese 47 (out of 103).
   - artchitectours.cat has no individual tour pages, so Catalan tours keep the English original.
   - Where a language has no original page, the English original is shown (not a machine translation).
3. **"More info" button (§8.1)** — on the current site the only "More info" button below that box is the footer's expand toggle; the destination pages had no button there. A "Contact us" button was added directly under the box on city and tour pages, and the footer toggle was left unchanged. If the client meant the footer button, tell us and it will be changed too.
4. **Low-resolution originals (§2.2)** — images whose original upload is small cannot be made sharper; the image report lists them for replacement.
5. **Checks done** — production build, type check and server-side rendering checks on the main pages (desktop markup, Spanish locale, redirects). A visual pass on real tablet and phone devices should still be done on the preview deployment.

---

## 7. Deployment order

1. Backend (adds columns automatically at start-up: `trip.inquiries.city/preferred_date/package_type/duration`, `we_travel.blog_posts.cities`).
2. Run, from the backend repository root (dry run first, then `--apply`):
   1. `python -m backend.we_travel_service.scripts.fix_destination_hierarchy --create-missing`
   2. `python -m backend.we_travel_service.scripts.import_language_content`
   3. `python -m backend.we_travel_service.scripts.migrate_legacy_images --measure`
3. Admin Portal and Tours website; Trips website (destination filter).
4. In the Admin Portal: mark Featured Tours cities, enter marquee phrases, review the 14 new Tours cities, tag blog posts with cities.
