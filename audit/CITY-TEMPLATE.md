# City landing-page template (SEO-28)

Implemented as the destination route `src/routes/destinations_.$slug.tsx` and the server function `fetchDestinationFn` (`src/lib/api/catalogue-functions.ts`). The 12 contracted city briefs have **not** been received; nothing was invented. The template renders what exists today for every destination and switches optional modules on when the CMS provides them — no gaps, no placeholders.

## Page anatomy (destination → city → itinerary, SEO-16)

| # | Module | Source | Rendered when | SEO role |
|---|---|---|---|---|
| 1 | Breadcrumb `Home › Destinations › {City}` + BreadcrumbList JSON-LD | route | always | hierarchy |
| 2 | Hero: photo (lightbox), country · continent eyebrow, **H1** `Architecture tours in {City} with local architects` (localised), tagline from the editorial copy, CTA *Plan my architecture tour in {City}* → `/contact?city=` | destination entity | always | one H1 per page, unique |
| 3 | `H2 Architecture in {City}` — original introduction as content blocks (paragraphs / sanitised HTML / images / links) | `description` (cleaned) | always (fallback copy if empty) | intent-bearing copy |
| 4 | `H2 Private tours and itineraries in {City}` — up to 6 tour cards with real links, "See all N tours" to the filtered catalogue; empty state offers a quote | tours whose city matches | always | city → itinerary links in HTML |
| 5 | `H2 Architecture themes in {City}` — cards (title, text, image) | CMS page `destination-{slug}` › section `themes` › items | items present | thematic H2/H3 |
| 6 | `H2 Your local architect-guides` — intro + guide list (name, role, bio, photo) | CMS `guides` section (body + items) | present | verifiable expertise |
| 7 | `H2 Frequently asked questions about {City}` — accessible accordion, answers in the HTML | CMS `faq` section items (`title` = question, `body` = answer) | items present | city-specific FAQ |
| 8 | `H2 Articles about {City}` — 3 journal cards + "All articles about {City}" | blog posts whose category/tag equals the city name | ≥1 match | contextual links |
| 9 | `H2 Other destinations` — 8 destination cards | catalogue | always | discovery |
| 10 | Closing CTA badge | route | always | consistent CTA |

Metadata (title, description, canonical, OG image, hreflang, JSON-LD) comes from the **same destination entity** (`buildHead` in the route). Title pattern: `{City} Architecture Tours with Local Architects · Artchitectours`; description: cleaned excerpt (≤160 chars).

## CMS contract for a contracted city

Create a CMS page with slug `destination-{destination.slug}` (e.g. `destination-barcelona-4`) in the admin portal:

| Section key | Fields used | Rules |
|---|---|---|
| `themes` | `title` (optional H2 override); items: `title` (H3), `body`, `image_url`, `subtitle` (image alt) | 3–6 items; images ≥1200 px, landscape; no placeholder items |
| `guides` | `body` (intro); items: `title` (name), `subtitle` (role / credentials), `body` (bio), `image_url` (portrait) | real people with permission; no stock photos |
| `faq` | items: `title` (question), `body` (answer) | 4–8 city-specific questions; answers ≤120 words; no FAQ rich-result expectations (Google dropped them in May 2026) |

The editorial introduction stays in the destination record (`description`) and must be plain text or clean HTML — never pasted page builders (the importer/clean-up script strips them, but the rule is "author clean content").

## Rules for the 12 cities (from the audit §8.6)

- One template, 12 unique content sets: no cloned text; unique H1/title/description per city.
- Do not truncate contracted copy to fit the design; long introductions are split into paragraphs by the content pipeline.
- Links: every city must link to real itineraries (module 4) and be linked from them (tour page breadcrumb resolves the city entity).
- Pilot first: integrate **one** city end-to-end with real approved content, review mobile + desktop, then roll out.
- Acceptance per city (checklist): H1 + metadata unique · intro present · ≥1 tour link · optional modules complete or absent (never empty) · images valid (200, natural size >0) · no overflow at 320/390 · no internal keys · canonical/hreflang correct · breadcrumb JSON-LD valid.

## Status

Template: **implemented** (all 102 tours-type destinations render through it). Contracted content: **blocked** — city list and briefs pending from the client/agency; CMS sections for themes/guides/FAQ are empty for every city today, so those modules are not displayed.
