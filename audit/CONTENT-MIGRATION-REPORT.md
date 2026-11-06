# Content migration report

Scope: SEO-26 (entire blog), SEO-03/04/19 (destination catalogue content), SEO-10 (media), SEO-32 (priority pages). Data snapshot: 3–4 November 2026.

## 1. Sources

| Source | What it holds | Access on 3–4 Nov 2026 |
|---|---|---|
| WordPress **www.artchitectours.com** (Avada theme, Yoast) | The current production site: 355 posts, 34 pages, 417 `/tour/…` city/itinerary pages (Avada portfolio), 101 category archives, 8 WooCommerce products | **Database Error** on robots.txt, all sitemaps, `wp-json`, `/blog/`, `/contact/`, `/tour/…`. Only cached pages and static `wp-content/uploads` files responded. Inventory recovered from the Wayback Machine copy of the Yoast sitemaps (snapshot 2026-05-04). |
| PostgreSQL `we_travel.blog_posts` (via `GET /we-travel/api/v1/cms/posts`) | The migrated blog: **371 published posts** with `wp_post_id`, slug, full `body` (raw Avada/Fusion-Builder HTML), excerpt, cover image, categories, tags, author, original dates | OK |
| PostgreSQL `tours.blog_posts` (via `/tours/api/blog-posts`) | 9 legacy "cards" (title/image/tag/url) — what the proposed site showed until now | OK |
| PostgreSQL `we_travel.destinations` (via `/we-travel/api/v1/public/destinations`) | 140 destination rows (102 `tours`, 37 `trips`, 1 `both`) | OK |
| `backend/db_backups/blog_posts_migration_2026-08-18.sql`, `blog_posts_dump.sql` | Earlier exports of the same blog table (371 INSERT rows) | repo |

## 2. Blog inventory reconciliation (SEO-26)

| Set | Count | Notes |
|---|---|---|
| WordPress `post-sitemap.xml` (May 2026 snapshot) | 355 | URL form `/{slug}/` at the domain root |
| Migrated table `we_travel.blog_posts` | **371** | 355 = every sitemap post **plus 16 posts published after the sitemap snapshot** (e.g. `alvar-aalto-architecture-finland-legacy`, `architecture-journey-south-france-may-2026`, `architecture-trip-china-beyond-tourism`) |
| Sitemap posts missing from the table | **0** | |
| Posts rendered by the new site (`/blog`, `/blog/{slug}`, sitemap) | **371** | validated: `/sitemap.xml` lists 371 `/blog/` URLs; listing paginates 12/page (31 pages) |
| Old post URLs with a working 301 to the article | 355 of 355 | `audit/redirect-validation-report.json` |

Field-level preservation (per post, from the migrated table):

| Field | Preserved | How |
|---|---|---|
| Title | yes | ALL-CAPS titles normalised to title case for display (`normaliseTitle`), source kept in DB |
| Body / headings H2–H6 | yes | Fusion-Builder containers/rows/columns/text wrappers removed; `[caption]` → `<figure><figcaption>`; `[fusion_imageframe]`/`[fusion_image]` → `<img>`; `[fusion_title]` → heading; `[fusion_button]` → link; YouTube/Vimeo shortcodes → links (no iframes); then allow-list sanitised (`src/lib/content/shortcodes.ts`, `html-sanitize.ts`). A leading heading repeating the title is dropped (page has its own H1); `<h1>` inside bodies → `<h2>`. |
| Images, captions, alt text | yes | 134 posts have inline images (338 `<img>`); `alt` kept, lazy-loaded, mixed-content `http://` legacy URLs upgraded to `https://` |
| Author | yes | `author_name` shown in the byline and `BlogPosting.author` |
| Original publication / update dates | yes | `published_at` / `updated_at` → visible dates, `article:published_time/modified_time`, JSON-LD |
| Categories / tags | yes | 100 categories, filter chips and `?category=` listing pages; tags rendered and used as `keywords` |
| Languages | n/a | the `.com` blog is English; `.es/.fr/.cat` are separate WordPress installs (out of scope, see pending decisions) |
| SEO metadata | partial | Yoast titles/descriptions were **not** in the export (table has no SEO columns); new titles = post title, descriptions = excerpt or first 220 characters |
| Internal links | yes | links to `www.artchitectours.com/...` inside bodies are rewritten through the 301 map at render time (0 legacy links remained in the validated article) |
| Drafts / private posts | **not migrated** | the export contains published posts only; drafts remain in WordPress (decision: export them before cutover or accept loss) |
| Comments | not present in the export | none found; WordPress comments (if any) are not migrated |

Known artefacts handled: 281 posts contained `[fusion_*]` shortcodes (0 remain in rendered pages); 14 `[caption]`; 2 `[calc]`, 1 `[arena]`, 1 `[data]` literals left as text (not shortcodes); 0 `[fusion_code]`/iframes/scripts in bodies.

Blocked: a final count against the **live** WordPress (new posts since the migration date, drafts, comments, Yoast metadata) requires the WordPress database to be reachable — it was returning *Database Error*. The `backend/migrate_blog_posts.py` importer (MySQL dump based) is the tool for the delta/synchronisation run "up to cutover".

## 3. Destination catalogue content (SEO-03 / SEO-04 / SEO-19)

Full per-row flags: `DESTINATION-INVENTORY-REVIEW.csv` (140 rows).

| Finding | Count | Treatment |
|---|---|---|
| Base64-encoded Avada `[fusion_code]` payloads (FareHarbor "BOOK NOW" widgets) inside `description` | 17 (bilbao-2, bordeaux, bras-lia, casablanca, chandigarh, chicago-2, helsinki, india, lisbon, lyon, madrid-2, new-york-2, paris-2, porto, singapore, tokyo-2, valencia-2) | decoded on the server, reduced to typed data blocks (booking link / links / images / text). Rendered pages contain 0 encoded runs. Booking links are kept as data, hidden until the FareHarbor decision (`VITE_ENABLE_LEGACY_BOOKING_LINKS`). |
| Raw HTML descriptions | 2 | allow-list sanitised |
| Duplicate "Barcelona in India" (`barcelona-2`) | already deleted server-side (API 404) | `/destinations/barcelona-2` → 301 `/destinations/barcelona-4` |
| Amsterdam copy mentioning "architecture in Barcelona" | 1 | corrected in the content layer (`corrections.ts`) and in the DB clean-up script; flagged for owner confirmation |
| Copenhagen "World Capital of Architecture 2023- UIA- UNESCO" presented as current | 1 | rewritten as a past milestone ("was UNESCO–UIA World Capital of Architecture in 2023") |
| Country imported as a city (`hungary`, tours type) | 1 | **not changed** — owner decision required (flagged) |
| `name == country` rows | 39 (5 of type tours/both: bahrain, china, hungary, india, singapore, seville) | flagged for review (city-states are legitimate) |
| Non-standard continent values (trips import: "European Architecture", "Basque Country", …) | 42 | hidden from region filters; flagged |
| No description | 36 (mostly `trips` type; `seville` (both) and the trips-type duplicates `barcelona`, `milan`, `tokyo`) | flagged |
| Images hot-linked from the legacy WordPress host | **102** | see §4 |
| Image URL pointing to `localhost:8000` | 1 | falls back to the destination fallback image; flagged |

DB clean-up: `backend/we_travel_service/scripts/clean_destination_content.py` (dry-run by default; `--apply` writes a JSON backup first). Dry-run against the live API: **140 scanned · 27 would change · 17 booking links extracted**. Not applied — requires database credentials and approval.

## 4. Media validation (SEO-10 / SEO-11 / SEO-12)

| Item | Result |
|---|---|
| `/src/assets/blog/*.jpg` 404s reported by the audit | no longer reproducible on the live preview (files were copied to `/public`); the blog now uses cover images from the migrated posts |
| Destination images | 102 of 140 are `https://www.artchitectours.com/wp-content/uploads/...` — **they will break when WordPress is switched off** unless `wp-content/uploads` is mirrored (matrix row `/wp-content/uploads/*` = *keep serving*, decision required). 11 rows have no image (fallback image used), 1 points to localhost. |
| Blog images | 288 `https://www.artchitectours.com` + 19 `http://` (upgraded to https) + 36 on `.es/.fr` installs + 1 third-party; same mirroring dependency |
| Homepage videos | originals (14.0 MB, one QuickTime `.MOV`) replaced by 720p H.264 MP4s (0.4 / 2.0 / 3.0 MB) with real poster frames (JPG+WebP, 33–211 KB); videos load only on desktop, only where the browser can play them, never under reduced-motion/Data Saver; mobile gets posters only. Originals kept in `src/assets` (unused). |
| Oversized bundled photos | 9 event photos (1.0–2.8 MB, up to 4160 px) downsized to ≤1600 px (86–214 KB); originals backed up outside the repo |
| Admin-uploaded catalogue photos (backend `/uploads`) | served as multi-MB originals (a tour page loaded 18 MB before the carousel fix). Backend variant endpoint added (`/we-travel/api/v1/public/images`, Pillow, disk cache) + frontend `srcset`/`sizes` wiring behind `VITE_IMAGE_OPTIMIZER=true` — **needs backend deployment** before enabling. |

## 5. Migration status summary

| Area | Status |
|---|---|
| Blog listing + article pages (371) | implemented & validated locally |
| Old post URLs → articles (355) | 301 map implemented & validated |
| Old tour/city URLs (417) | 179 high-confidence + 137 medium + 14 low mappings active; **86 without equivalent** (pending decision) |
| Old pages (34) | mapped; 4 legal/utility pages need dedicated pages or a decision |
| Category archives (101) | mapped to filtered blog listings or destination pages |
| Products / cart / account (14) | 410 proposed, pending |
| Destination content clean-up | page-level: done; database: script ready, not applied |
| Priority pages (Analytics) | template delivered; data pending (no access) |
| Delta sync up to cutover | pending (WordPress DB outage) |
