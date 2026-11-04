# Shared design, editorial and component guidelines (SEO-27)

Versioned with the code (`architectural-canvas/audit/DESIGN-GUIDELINES.md`). Rules marked **[code]** are enforced by the implementation; rules marked **[CMS]** must be enforced by editors/admin validation. The visual identity (editorial grid, paper `#f2f2f2`, ink `#000`, graphite `#3f3f3f`, coral `#ff6b5f`, monospace type) is unchanged.

## 1. Tokens (`src/styles.css`)
| Token | Value | Use |
|---|---|---|
| `--paper` | #f2f2f2 | page background |
| `--ink` | #000000 | text, borders, dark panels |
| `--graphite` | #3f3f3f | secondary text, dark cards |
| `--coral` | #ff6b5f | **fills only** (badges, CTAs). Text on coral must be `--coral-foreground` (#000, 7.5:1). White on coral (2.79:1) is not allowed. |
| `--coral-ink` | #c0392b | coral **text/links on light backgrounds** (4.85:1 on paper) |
| `--slate` | #6b6b6b | neutral tab fills with paper text (4.7:1) |
Minimum contrast: 4.5:1 normal text, 3:1 large text and UI boundaries. Check every state (default, hover, focus, active, disabled). **[code]** via tokens; new colours need a contrast check.

## 2. Typography and headings
- Family: JetBrains Mono (Google Fonts, `display=swap`). Sizes: body 14–16 px; H1 30–60 px responsive; H2 section bars 14–16 px uppercase; reading width ≤ 72 ch for long copy (`max-w-3xl`).
- Exactly one `<h1>` per page = the page topic (city, tour, article). SEO `<title>` may differ from the H1. H2 for sections, H3 inside sections — never choose a level for its size. **[code]** templates; **[CMS]** editors use H2/H3 inside bodies (an `<h1>` in content is demoted to H2 automatically).
- Paragraphs ≤ 120 words; lists for inclusions/logistics; no ALL-CAPS copy (CSS uppercases labels where the design needs it).

## 3. Images and media
- Filenames: descriptive, lowercase, hyphens (`barcelona-eixample-facade.webp`); do not rename existing media without updating references (102 destination images still point at the legacy host).
- Sizes per component: cards 4:3 ≥ 800 px; hero 16:9 ≥ 1280 px; article images ≤ 1600 px wide; posters 1280×720; OG 1200×630. Use JPEG/WebP; the backend variant endpoint produces WebP ladders (480/768/1200) when enabled.
- Every content image needs contextual `alt` (what is shown, which building/city); decorative images use `alt=""`. Captions via `<figure><figcaption>`.
- Videos: MP4 H.264 ≤ 3 MB (720p), no audio, with a poster; never `.MOV`; autoplay only on desktop and without reduced motion. **[code]** hero component.
- Reserve aspect ratios (`width/height` or `aspect-*`) to avoid CLS; lazy-load below the fold; never lazy-load the LCP image. **[code]**

## 4. Navigation, links, breadcrumbs, CTAs
- Links are `<a href>` (TanStack `Link`) — never `div onClick`. External links: `rel="noopener noreferrer"`, new tab only for other sites, and say so for screen readers.
- Breadcrumbs: Home › Destinations › City › Itinerary, mirrored in BreadcrumbList JSON-LD. **[code]**
- Accessible names: icon-only controls need `aria-label`; when visible text exists, the accessible name must contain it (no `aria-label` that contradicts the label). Focus visible (3 px coral ring). Keyboard: Tab/Shift+Tab, Enter/Space, Escape closes menus and dialogs. **[code]**
- CTA wording (SEO-18): *Book this tour* only for bookable products with confirmed price/date; otherwise *Request a quote* / *Plan my architecture tour*; never promise a "spot" that is only an enquiry. **[CMS]** for CMS-managed labels.
- Touch targets ≥ 24×24 CSS px (WCAG 2.2 AA), 44×44 preferred for primary actions.

## 5. Footer
Sections: destinations/tours · services & planning · contact (address, phone, email, hours) · legal links · social. No keyword lists; only claims with a source (ratings/licence/partnerships come from the CMS with date and source, otherwise omitted). **[code]** rating block is CMS-gated.

## 6. URLs
Canonical origin from configuration; lowercase, hyphenated slugs from the CMS; no trailing slashes (301 enforced); no parameters on indexable URLs except pagination; slug changes go through the 301 map; locale prefixes only when the locale is published. **[code]**

## 7. Components and states
| Component | Required states |
|---|---|
| Buttons / CTAs | default, hover, focus-visible, active, disabled (`aria-busy` while submitting) |
| Filters / selects | labelled (visible or `sr-only`), current selection announced (`aria-current`/`aria-pressed`), work without JS (GET forms) |
| Forms | labels on every field, inline errors with `role=alert`, success summary, retry; consent unchecked by default; marketing opt-in separate from the enquiry |
| Accordions | Radix with answers in the HTML (`forceMount`), reduced-motion safe |
| Cards | one link per card (image + title inside), image with reserved ratio, category badge, date, no nested interactive elements |
| Media | poster fallback, error fallback image, no autoplay on mobile |
| Loading / empty / error | explicit copy and a next action (retry, contact, browse) |

## 8. CMS content fields and validation (admin portal)
- Destination: `name` (city, never a country), `country`, `region` (one of Europe, Asia, Middle East, Africa, North & Central America, South America, Oceania), `description` (plain text or clean HTML, 400–1200 words, no page-builder markup), `cover_image` (≥1200 px), `destination_type` (tours/trips/both), `latitude/longitude`.
- Trip/tour: unique `slug`, `title` ≤ 70 chars, `destination` = an existing destination name, `description` without the "Languages available / Duration" preamble (use the structured fields), gallery ≤ 6 images, `is_bookable` with price/dates only when confirmed, `seo_title/seo_description`.
- Blog post: title, slug, clean body, cover image, categories (city names where applicable), tags, author, dates; no shortcodes.
- City page modules (`destination-{slug}`): see `CITY-TEMPLATE.md`.
Validation to add in the admin portal (recommended): reject descriptions containing `[fusion_`, base64 runs, `<script>`/`<iframe>`; require alt text on uploads; enforce the region list.

## 9. Editorial rules
No invented facts (ratings, awards, partnerships, availability). Past events are dated as past. Each city/tour text is unique (no cloning). Testimonials carry source, date and language. Contracted copy is never truncated to fit a layout — the layout adapts.
