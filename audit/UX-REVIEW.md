# Usability review (SEO-29)

Method: journey walkthroughs on the local build (desktop 1440, mobile 390/320) with keyboard and a screen-reader lens (axe-core + manual checks), plus the evidence from the audit. Visual identity (paper/ink grid, coral accents, monospace typography) was preserved; changes are structural, not a redesign. User testing with representative users has **not** been done and is still required before conversion claims.

## Journey findings and changes

### 1. Find a city and choose a tour
| Issue found | Severity | Change |
|---|---|---|
| Homepage featured cities were clickable `div`s (no link, no keyboard access) and expanded in place; the city page was two clicks away via "Read more" | high | each featured cell is now a real link to the city page; a separate "+" button (with `aria-expanded`) previews the description |
| City pages showed itineraries only after client-side loading; 25 s stalls observed in the audit | high | itineraries server-rendered on the city page with "See all N tours in {city}" to the filtered catalogue |
| Catalogue listed every tour (235 cards) with client-only filters | medium | 48 per page, filters and pagination as URLs (back button, sharing and no-JS work) |
| Tour page breadcrumb went back to the catalogue filter, not the city | medium | Destinations › {City} › {Tour}; city link resolves the destination entity |
| Carousel loaded all gallery originals (18 MB page) | high | only the visible and next slide load; 24 px dot targets |

### 2. Understand booking vs. quotation
| Issue | Severity | Change |
|---|---|---|
| "BOOK YOUR SPOT", "Unlocked/Locked" filter labels and "Book your architecture tour" CTAs contradicted the FAQ ("all tours are private") | high | catalogue tabs *Bookable online* / *On request · quote*; tour CTA "Book this tour" only for bookable tours, otherwise "Request a quote"; page CTAs "Plan my architecture tour"; homepage copy "private tours" |
| No explanation of the quotation process | medium | city/catalogue empty states explain the on-request flow and link to the contact form prefilled with the city; **product matrix still needs business approval** |

### 3. Request a private tour (form)
| Issue | Severity | Change |
|---|---|---|
| Required Yes/No newsletter select; backend treated missing consent as opt-in | high | optional checkbox, unchecked; backend default false |
| Phone-prefix select had no accessible name; placeholder/legal-link contrast below AA | medium | labels + contrast tokens |
| Success/failure feedback | ok | kept: summary card, toast, retry, `role=alert/status`; analytics `form_error`/`generate_lead` added |
| Empty mailto link when CMS data is missing | low | published address fallback |

### 4. Read an article and reach a related destination
| Issue | Severity | Change |
|---|---|---|
| Blog showed 9 cards linking to the old WordPress site in a new tab | high | full journal on-site (371 articles), cards open the article, categories/pagination |
| No relation between articles and cities | medium | "Architecture tours in this destination" links on articles whose categories/tags name a city; city pages list "Articles about {city}" |
| Articles rendered raw page-builder markup | high | converted/sanitised bodies with headings, images, captions |

### 5. Change the website language
| Issue | Severity | Change |
|---|---|---|
| Switch changed text in place from localStorage; URL, title, `lang` unchanged | high | language options are links to the localized URL (`/es/...`) when locales are published; server renders the page in that language; `<html lang>` follows |
| Selector overlapped the mobile nav | medium | mobile utility bar (logo + language) above the marquee; desktop control unchanged |
| Options listed in English ("Spanish") | low | native names (Español, Français…) with `lang` attributes |

### 6. Recover from an incomplete form / failed submission
Kept the existing inline error, toast and "send another" flow; errors are announced (`role=alert`); consent and reCAPTCHA omissions show specific messages. Still to do on staging: verify delivery to a controlled recipient and duplicate-submission prevention end to end (button is disabled while submitting).

### 7. Recover from a loading / API failure
| Issue | Severity | Change |
|---|---|---|
| Empty "Loading…" states and hydration flicker | high | server-rendered content, cache hydration, stale-while-error cache on the server (last good catalogue is served if the backend fails) |
| Error states without a way forward | medium | error panels with *Try again* on catalogue/blog; destination/tour 404 pages with links back |

## Navigation, readability, hierarchy
- Mobile primary nav: 2×3 grid, all six sections visible at 320 px, current page marked; no horizontal scroll anywhere (verified at 320/390/768/1024/1440 on 9 pages).
- Sidebar (desktop): sub-menus open on hover **and** keyboard focus, close with Escape; collapse control is a real button with state.
- Skip link to main content; visible focus ring (3 px coral) everywhere; marquee read once by screen readers and static under reduced motion.
- Hero: posters render instantly (no black panel), real CTAs ("Destinations", "Plan my architecture tour").
- Contrast: all text meets WCAG AA (axe 0 violations); coral is kept as fill with ink text.
- FAQ answers are present without JavaScript (accordion still collapses for sighted users).

## Remaining recommendations (not implemented)
1. User testing of the seven journeys with 5–8 representative users on staging (mobile + desktop + keyboard), recording errors/times — required before any conversion claim.
2. Decide and apply the product/CTA matrix (SEO-18); consider a short "How booking works" block on the tour page.
3. Dedicated privacy and booking-conditions pages linked from forms and footer.
4. The expanded footer is a large fixed panel on mobile; consider moving the details to a static footer section.
5. Catalogue card title pills truncate long titles at 320 px — acceptable, but titles ≤60 characters would read better (editorial guideline).
6. Provide the themes/guides/FAQ CMS modules for the pilot city and review the city template with real content before rolling out.
