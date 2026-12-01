/**
 * City page template (client feedback 23/11 §9/§12/§8.1/§5.3/§7.2 and the
 * follow-up brief of 24/11, Part A).
 *
 * One reusable template for every Tours city. Content comes from:
 *  - the destination record (name, country, cover image, English description)
 *    — Admin Portal → Content → Destinations
 *  - the city's CMS page `destination-<slug>` — Admin Portal → Content →
 *    Tours → City Pages — one section per block below, edited per language
 *  - the shared CMS page `city-pages-shared` (the "Our guides" block)
 *
 * Rules: a section without content in the visitor's language is not rendered
 * (never an empty box and never another language's text); a section can also
 * be hidden with its "Hide this section" switch. Collapsible sections keep all
 * their text in the server-rendered HTML (native <details>), the first one is
 * open on load.
 *
 * Order (brief A3): hero → H1 + introduction (+ sticky features panel) → who
 * for → what makes them unique → tours in the city → which tour is right for
 * you → pros/cons → tips → our guides → resources → (optional legacy modules)
 * → reviews → related blog posts → closing call to action → other destinations.
 */
import { Link } from "@tanstack/react-router";
import { useMemo, type ReactNode } from "react";
import {
  Accessibility,
  Bus,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Footprints,
  Languages,
  Lock,
  Microscope,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { CmsPageOut, CmsSectionItemOut, CmsSectionOut, TourListItem } from "@/lib/api/types";
import type { DestinationDetail } from "@/lib/destinations/content";
import type { BlogPostCard } from "@/lib/blog/content";
import { getCmsSection } from "@/hooks/use-api";
import { richTextToHtml } from "@/lib/content/rich-text";
import { optimizedSrc, originalImageUrl, srcSetFor, SIZES } from "@/lib/images";
import { useLanguage } from "@/lib/i18n";
import { COUNTRIES, localizedCountryName } from "@/lib/country-data";
import { getCurrentLocale, localizePath } from "@/lib/locale";
import { LightboxTrigger } from "./Lightbox";
import { TourCard } from "./TourCard";
import { BlogCard } from "./BlogCard";
import { DestinationCard, getDestinationImageUrl } from "./DestinationCard";
import { FaqAccordion } from "./FaqAccordion";
import { ExclusiveToursInfo } from "./ExclusiveToursInfo";
import { Reveal } from "./Reveal";

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => String(values[key] ?? ""));
}

const filled = (s?: string | null): s is string => Boolean(s && s.trim());

export function isHidden(sec?: CmsSectionOut | null): boolean {
  if (!sec?.media_json) return false;
  try {
    return Boolean((JSON.parse(sec.media_json) as { hidden?: boolean }).hidden);
  } catch {
    return false;
  }
}

/** Items with content in this language, in admin order. */
function itemsOf(sec?: CmsSectionOut | null, need: Array<keyof CmsSectionItemOut> = ["title"]) {
  if (!sec || isHidden(sec)) return [];
  return sec.items
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .filter((i) => need.some((k) => filled(i[k] as string | null)));
}

const SECTION_KEYS = [
  "hero",
  "intro",
  "audience",
  "unique",
  "features",
  "which_tour",
  "pros",
  "cons",
  "tips",
  "guides",
  "resources",
  "reviews",
  "review_widgets",
  "related_posts",
  "cta",
  "seo",
  // optional long-form modules (first template version)
  "key_facts",
  "chapters",
  "landmarks",
  "gallery",
  "faq",
] as const;
type SectionKey = (typeof SECTION_KEYS)[number];

export interface CityContent {
  countryLabel: string;
  cityName: string;
  h1: string;
  tagline: string | null;
  heroImage: string;
  introHtml: string;
  seoTitle: string | null;
  seoDescription: string | null;
  sections: Partial<Record<SectionKey, CmsSectionOut>>;
}

/** Hero/H1/intro resolution: CMS field (this language) first, destination record second. */
export function resolveCityContent(
  dest: DestinationDetail,
  page: CmsPageOut | null | undefined,
  t: (k: string, d?: string) => string,
  language: string,
): CityContent {
  const sections: CityContent["sections"] = {};
  for (const k of SECTION_KEYS) {
    const sec = getCmsSection(page, k);
    if (sec && !isHidden(sec)) sections[k] = sec;
  }
  const { hero, intro, seo } = sections;
  const country = COUNTRIES.find((c) => c.name.toLowerCase() === dest.country.toLowerCase());
  const isEnglish = language === "ENG";
  return {
    countryLabel: filled(hero?.body)
      ? hero.body.trim()
      : country
        ? localizedCountryName(country, language)
        : dest.country,
    cityName: filled(hero?.title) ? hero.title.trim() : dest.name,
    h1: filled(intro?.title)
      ? intro.title.trim()
      : fill(t("destinations.h1_template", "Architecture tours in {city} with local architects"), {
          city: dest.name,
        }),
    // The legacy tagline is derived from the English description — English only.
    tagline: filled(hero?.subtitle)
      ? hero.subtitle.trim()
      : isEnglish
        ? dest.content.tagline
        : null,
    heroImage: filled(hero?.image_url)
      ? originalImageUrl(hero.image_url)
      : getDestinationImageUrl(dest),
    introHtml: richTextToHtml(intro?.body),
    seoTitle: filled(seo?.title) ? seo.title.trim() : null,
    seoDescription: filled(seo?.subtitle) ? seo.subtitle.trim() : null,
    sections,
  };
}

/** Internal links follow the visitor's language; external links open in a new tab. */
function useHtml() {
  const { locale } = getCurrentLocale();
  return (value: string | null | undefined) =>
    richTextToHtml(value)
      .replace(/href="(\/[^"]*)"/g, (_m, path: string) => `href="${localizePath(path, locale)}"`)
      .replace(
        /<a href="(https?:\/\/[^"]+)"(?![^>]*target=)/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer"',
      );
}

function Rich({ html, className = "" }: { html: string; className?: string }) {
  // Safe: richTextToHtml() always returns sanitised, allow-listed HTML.
  return (
    <div
      className={`article-body city-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const FEATURE_ICONS: Array<[RegExp, LucideIcon]> = [
  [/gu[ií]a|guide/i, Users],
  [/privac|format/i, Lock],
  [/flexib|duraci|duration/i, CalendarClock],
  [/idioma|language|langue/i, Languages],
  [/transport|movement|movimiento/i, Bus],
  [/enfoque|focus/i, Microscope],
  [/group|grupo/i, Users],
  [/access/i, Accessibility],
  [/admission|entrada|ticket/i, Ticket],
  [/walk|pie/i, Footprints],
];
function featureIcon(title: string): LucideIcon {
  return FEATURE_ICONS.find(([re]) => re.test(title))?.[1] ?? Clock;
}

function SectionTitle({
  id,
  index,
  children,
}: {
  id: string;
  index?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="flex items-baseline gap-4 uppercase font-extrabold tracking-tight text-2xl md:text-3xl leading-tight"
    >
      {index && <span className="font-mono text-sm text-coral-ink shrink-0">{index}</span>}
      <span>{children}</span>
    </h2>
  );
}

/** Collapsible text section — content always in the HTML (crawlable), first one open. */
function Collapsible({
  id,
  index,
  title,
  open,
  children,
}: {
  id: string;
  index: string;
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={open}
      className="group border-t-2 border-ink py-2 [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral">
        <SectionTitle id={id} index={index}>
          {title}
        </SectionTitle>
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink transition-transform duration-300 group-open:rotate-180"
        >
          <ChevronDown className="h-5 w-5" />
        </span>
      </summary>
      <div className="pb-10 pt-2">{children}</div>
    </details>
  );
}

function ImageBand({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="relative m-0 border-y-2 border-ink overflow-hidden bg-ink aspect-[16/9] md:aspect-[21/7]">
      <LightboxTrigger src={src} alt={alt} caption={caption} className="cursor-zoom-in">
        <img
          src={optimizedSrc(src, 1600)}
          srcSet={srcSetFor(src, [768, 1200, 1600])}
          sizes={SIZES.full}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </LightboxTrigger>
      {caption && (
        <figcaption className="pointer-events-none absolute bottom-0 left-0 bg-ink/80 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-paper">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function TrustpilotWidget({
  businessUnitId,
  templateId,
  locale,
}: {
  businessUnitId: string;
  templateId?: string;
  locale: string;
}) {
  // Official TrustBox markup; Trustpilot's bootstrap script renders the widget.
  return (
    <div className="py-6">
      <div
        className="trustpilot-widget"
        data-locale={locale}
        data-template-id={templateId || "53aa8912dec7e10d38f59f36"}
        data-businessunit-id={businessUnitId}
        data-style-height="140px"
        data-style-width="100%"
      >
        <a href="https://www.trustpilot.com/" target="_blank" rel="noopener noreferrer">
          Trustpilot
        </a>
      </div>
      <script async src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js" />
    </div>
  );
}

type OtherDestination = Parameters<typeof DestinationCard>[0]["destination"];

interface CityPageProps {
  dest: DestinationDetail;
  page: CmsPageOut | null | undefined;
  shared: CmsPageOut | null | undefined;
  tours: TourListItem[];
  totalTours: number;
  toursError: boolean;
  articles: BlogPostCard[];
  others: OtherDestination[];
  legacyBlocks: ReactNode;
}

export function CityPage({
  dest,
  page,
  shared,
  tours,
  totalTours,
  toursError,
  articles,
  others,
  legacyBlocks,
}: CityPageProps) {
  const { t, language } = useLanguage();
  const html = useHtml();
  const { locale } = getCurrentLocale();
  const c = useMemo(() => resolveCityContent(dest, page, t, language), [dest, page, t, language]);
  const s = c.sections;
  const vars = { city: dest.name, count: totalTours };
  const contactSearch = { city: dest.name };

  const sharedGuides = getCmsSection(shared, "guides");
  const guides =
    s.guides && filled(s.guides.body)
      ? s.guides
      : sharedGuides && !isHidden(sharedGuides)
        ? sharedGuides
        : undefined;

  const features = itemsOf(s.features).filter((i) => filled(i.body));
  const options = itemsOf(s.which_tour, ["title", "body"]);
  const pros = itemsOf(s.pros);
  const cons = itemsOf(s.cons);
  const tips = itemsOf(s.tips, ["title", "body"]);
  const resources = itemsOf(s.resources, ["title", "body"]);
  // Per-review show/hide: "hide" in the review's last admin field (brief A6).
  const reviews = itemsOf(s.reviews).filter(
    (r) => filled(r.subtitle) && (r.link_url ?? "").trim().toLowerCase() !== "hide",
  );
  const widgets = s.review_widgets;
  const hasTrustpilot = filled(widgets?.title);
  const googleUrl =
    filled(widgets?.body) && /^https:\/\//.test(widgets.body.trim()) ? widgets.body.trim() : null;
  const relatedNotes = new Map(
    itemsOf(s.related_posts, ["link_url"]).map((i) => [
      safeDecode((i.link_url ?? "").replace(/^\/blog\//, "").replace(/\/$/, "")).toLowerCase(),
      i,
    ]),
  );
  const keyFacts = itemsOf(s.key_facts).filter((i) => filled(i.body));
  const chapters = itemsOf(s.chapters, ["title", "body"]);
  const landmarks = itemsOf(s.landmarks);
  const gallery = itemsOf(s.gallery, ["image_url"]);
  const faq = itemsOf(s.faq).filter((i) => filled(i.body));

  // Photos between sections: the city's tours (full-resolution originals).
  const bandTours = tours.filter(
    (tour, i, arr) =>
      tour.heroImage &&
      tour.heroImage !== c.heroImage &&
      arr.findIndex((x) => x.heroImage === tour.heroImage) === i,
  );

  let n = 0;
  const no = () => String(++n).padStart(2, "0");
  let collapsibleCount = 0;
  const firstOpen = () => collapsibleCount++ === 0;

  const textSection = (key: "audience" | "unique") => {
    const sec = s[key];
    if (!sec || !filled(sec.title) || !filled(sec.body)) return null;
    return (
      <Collapsible key={key} id={`city-${key}`} index={no()} title={sec.title} open={firstOpen()}>
        <Rich
          html={html(sec.body)}
          className="max-w-[70ch] text-base md:text-[17px] leading-relaxed text-graphite"
        />
      </Collapsible>
    );
  };
  const bold = (lead: string | null | undefined, rest: string | null | undefined) =>
    html(filled(lead) ? `**${lead.trim()}** ${rest ?? ""}` : rest);

  return (
    <>
      {/* HERO — §12: country label, city name and tagline are separate fields. The H1 is below. */}
      <header className="relative border-b-2 border-ink bg-ink text-paper overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:min-h-[60vh]">
          <div className="relative aspect-[4/3] lg:aspect-auto border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
            <LightboxTrigger
              src={c.heroImage}
              alt={c.h1}
              caption={`${c.cityName}, ${c.countryLabel}`}
              className="cursor-zoom-in"
            >
              <img
                src={optimizedSrc(c.heroImage, 1600)}
                srcSet={srcSetFor(c.heroImage, [768, 1200, 1600])}
                sizes={SIZES.hero}
                alt={c.h1}
                width={1600}
                height={1200}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </LightboxTrigger>
          </div>
          <div className="relative flex flex-col justify-end gap-5 p-8 md:p-12 lg:p-14 bg-graphite">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 right-4 select-none font-extrabold uppercase text-[24vw] lg:text-[10vw] leading-none text-paper/[0.05]"
            >
              {c.cityName.slice(0, 3)}
            </span>
            <p className="relative text-xs uppercase tracking-[0.25em] text-paper/85">
              · {c.countryLabel}
            </p>
            {/* Display name only — the page's single H1 is the document title below (brief A3.2). */}
            <p
              className={`relative uppercase font-extrabold tracking-tight leading-[0.95] [overflow-wrap:normal] [word-break:normal] ${
                c.cityName.length > 9
                  ? "text-3xl sm:text-4xl xl:text-5xl"
                  : "text-4xl sm:text-5xl xl:text-6xl"
              }`}
            >
              {c.cityName}
            </p>
            {c.tagline && (
              <p className="relative max-w-md border-t border-paper/25 pt-4 text-sm md:text-base text-paper/95">
                {c.tagline}
              </p>
            )}
            <div className="relative flex flex-wrap gap-3 pt-2">
              <Link
                to="/contact"
                search={contactSearch}
                className="inline-flex items-center gap-2 bg-coral text-ink border-2 border-ink px-5 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:brightness-95 active:scale-95 transition-all"
              >
                {t("common.contact_us", "Contact us")} →
              </Link>
              {tours.length > 0 && (
                <a
                  href="#city-tours-heading"
                  className="inline-flex items-center gap-2 border-2 border-paper px-5 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-paper hover:text-ink transition-colors"
                >
                  {fill(t("city.see_tours", "See the {count} tours"), vars)} ↓
                </a>
              )}
            </div>
          </div>
        </div>
        {keyFacts.length > 0 && (
          <dl className="grid grid-cols-2 md:grid-cols-4 border-t-2 border-ink bg-paper text-ink m-0">
            {keyFacts.slice(0, 4).map((f) => (
              <div
                key={f.id}
                className="border-r-2 last:border-r-0 border-ink px-5 py-4 md:px-8 md:py-6"
              >
                <dt className="text-[10px] uppercase tracking-[0.2em] text-graphite">{f.title}</dt>
                <dd className="m-0 mt-1 font-bold uppercase text-sm md:text-base leading-tight">
                  {f.body}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {/* H1 + INTRODUCTION beside the sticky FEATURES panel (stacked on mobile) */}
      <section aria-labelledby="city-h1" className="border-b-2 border-ink bg-paper">
        <div
          className={`grid grid-cols-1 ${features.length ? "lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]" : ""}`}
        >
          <div
            className={`px-6 py-12 md:px-12 md:py-16 ${features.length ? "lg:border-r-2" : ""} border-ink`}
          >
            <h1
              id="city-h1"
              className="max-w-[24ch] uppercase font-extrabold tracking-tight text-3xl md:text-5xl leading-[1.02]"
            >
              {c.h1}
            </h1>
            <div className="mt-8 max-w-[70ch] text-base md:text-[17px] leading-relaxed text-graphite">
              {c.introHtml ? (
                <Rich html={html(s.intro?.body)} className="city-intro" />
              ) : language === "ENG" ? (
                legacyBlocks
              ) : (
                <p>
                  {fill(
                    t(
                      "destinations.no_tours",
                      "We design private architecture itineraries in {city} on request.",
                    ),
                    vars,
                  )}
                </p>
              )}
            </div>
          </div>
          {features.length > 0 && (
            <aside
              aria-labelledby="city-features"
              className="border-t-2 lg:border-t-0 border-ink bg-neutral-100"
            >
              <div className="lg:sticky lg:top-0 px-6 py-10 md:px-10 md:py-12">
                <h2
                  id="city-features"
                  className="uppercase font-extrabold tracking-tight text-xl md:text-2xl"
                >
                  {filled(s.features?.title)
                    ? s.features.title
                    : t("city.features_title", "Features of our tours")}
                </h2>
                <ol className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 list-none p-0 m-0">
                  {features.map((f, i) => {
                    const Icon = featureIcon(f.title ?? "");
                    return (
                      <li key={f.id} className="flex gap-4 border-2 border-ink bg-paper p-4">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-paper"
                          aria-hidden="true"
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 flex items-baseline gap-2 font-bold uppercase text-xs tracking-widest">
                            <span className="font-mono text-coral-ink">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            {f.title}
                          </p>
                          <Rich
                            html={html(f.body)}
                            className="mt-1 text-[13px] leading-relaxed text-graphite"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ol>
                {filled(s.features?.body) && (
                  <Rich
                    html={html(s.features.body)}
                    className="mt-3 text-xs italic text-graphite"
                  />
                )}
                <Link
                  to="/contact"
                  search={contactSearch}
                  className="mt-6 flex justify-center items-center gap-2 bg-ink text-paper border-2 border-ink px-5 py-3 text-xs font-bold uppercase tracking-wider hover:bg-coral hover:text-ink transition-colors"
                >
                  {t("common.contact_us", "Contact us")} →
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* WHO FOR / WHAT MAKES THEM UNIQUE */}
      {(s.audience || s.unique) && (
        <section className="bg-paper px-6 md:px-12">
          <div className="mx-auto max-w-5xl">
            {textSection("audience")}
            {textSection("unique")}
          </div>
        </section>
      )}

      {bandTours[0] && (
        <ImageBand
          src={bandTours[0].heroImage}
          alt={`${c.h1} — ${bandTours[0].title}`}
          caption={bandTours[0].title}
        />
      )}

      {/* TOURS IN THIS CITY — Country → City → Tour (§8.3), whole card is a link (§7.1) */}
      <section aria-labelledby="city-tours-heading" className="bg-paper">
        <div className="px-6 md:px-12 pt-12 pb-6 flex flex-wrap items-end justify-between gap-4">
          <SectionTitle id="city-tours-heading" index={no()}>
            {fill(
              t("destinations.itineraries_title", "Private tours and itineraries in {city}"),
              vars,
            )}
          </SectionTitle>
          {totalTours > tours.length && (
            <Link
              to="/tours-display"
              search={{ city: dest.name }}
              className="text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:text-coral"
            >
              {fill(t("destinations.see_all_tours", "See all {count} tours in {city}"), vars)} →
            </Link>
          )}
        </div>
        {tours.length === 0 ? (
          <p className="px-6 md:px-12 pb-12 text-sm text-graphite max-w-3xl">
            {toursError
              ? t("errors.generic", "Something went wrong. Please try again.")
              : fill(
                  t(
                    "destinations.no_tours",
                    "We design private architecture itineraries in {city} on request.",
                  ),
                  vars,
                )}
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-y-2 border-ink list-none m-0 p-0">
            {tours.map((tour, i) => (
              <li key={tour.slug}>
                <Reveal delay={(i % 3) * 80}>
                  <TourCard tour={tour} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* WHICH TOUR / PROS & CONS / TIPS / GUIDES / RESOURCES / FAQ */}
      <section className="bg-paper px-6 md:px-12 pt-6 pb-12">
        <div className="mx-auto max-w-5xl">
          {options.length > 0 && filled(s.which_tour?.title) && (
            <Collapsible id="city-which" index={no()} title={s.which_tour.title} open={firstOpen()}>
              <ol className="grid gap-4 list-none p-0 m-0">
                {options.map((o, i) => (
                  <li
                    key={o.id}
                    className="grid grid-cols-[auto_1fr] gap-5 border-2 border-ink bg-paper p-5 md:p-6"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center bg-coral text-ink font-mono font-bold"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    <Rich
                      html={bold(o.title, o.body)}
                      className="max-w-[70ch] text-base leading-relaxed text-graphite"
                    />
                  </li>
                ))}
              </ol>
            </Collapsible>
          )}

          {(pros.length > 0 || cons.length > 0) && filled(s.pros?.title) && (
            <Collapsible id="city-proscons" index={no()} title={s.pros.title} open={firstOpen()}>
              {/* Two independent lists — unequal lengths never leave an empty box (brief A3.8). */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {[
                  {
                    label: s.pros?.subtitle || "Pros",
                    list: pros,
                    Mark: Check,
                    tone: "bg-emerald-50",
                  },
                  {
                    label: s.cons?.subtitle || "Cons",
                    list: cons,
                    Mark: X,
                    tone: "bg-neutral-100",
                  },
                ]
                  .filter((col) => col.list.length > 0)
                  .map((col) => (
                    <div key={col.label} className="border-2 border-ink">
                      <p className="m-0 border-b-2 border-ink bg-ink px-5 py-3 text-paper font-bold uppercase tracking-widest text-sm">
                        {col.label}
                      </p>
                      <ul className="list-none m-0 p-0">
                        {col.list.map((item) => (
                          <li
                            key={item.id}
                            className={`flex gap-3 border-b-2 border-ink last:border-b-0 px-5 py-4 text-[15px] leading-relaxed ${col.tone}`}
                          >
                            <col.Mark
                              aria-hidden="true"
                              className="mt-1 h-4 w-4 shrink-0"
                              strokeWidth={3}
                            />
                            <Rich html={html(item.title)} className="text-graphite" />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </Collapsible>
          )}

          {tips.length > 0 && filled(s.tips?.title) && (
            <Collapsible id="city-tips" index={no()} title={s.tips.title} open={firstOpen()}>
              <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0 m-0">
                {tips.map((tip, i) => (
                  <li key={tip.id} className="border-2 border-ink p-5 bg-paper">
                    <p className="m-0 font-mono text-3xl font-extrabold text-coral-ink leading-none">
                      {i + 1}.
                    </p>
                    <Rich
                      html={bold(tip.title, tip.body)}
                      className="mt-3 text-[15px] leading-relaxed text-graphite"
                    />
                  </li>
                ))}
              </ol>
            </Collapsible>
          )}

          {guides && filled(guides.body) && (
            <Collapsible
              id="city-guides"
              index={no()}
              title={filled(guides.title) ? guides.title : t("city.guides_title", "Our guides")}
              open={firstOpen()}
            >
              <Rich
                html={html(guides.body)}
                className="max-w-[70ch] text-base md:text-[17px] leading-relaxed text-graphite"
              />
            </Collapsible>
          )}

          {resources.length > 0 && filled(s.resources?.title) && (
            <Collapsible
              id="city-resources"
              index={no()}
              title={s.resources.title}
              open={firstOpen()}
            >
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0 m-0">
                {resources.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col border-2 border-ink border-t-[6px] border-t-coral p-5 bg-paper"
                  >
                    {/* "Label: text" exactly as written in the editorial document. */}
                    <Rich
                      html={bold(
                        filled(r.title) ? `${r.title.trim().replace(/:$/, "")}:` : "",
                        r.body,
                      )}
                      className="text-[14px] leading-relaxed text-graphite break-words [&_strong]:block [&_strong]:mb-2 [&_strong]:uppercase [&_strong]:tracking-widest [&_strong]:text-xs [&_strong]:text-coral-ink"
                    />
                  </li>
                ))}
              </ul>
            </Collapsible>
          )}

          {faq.length > 0 && (
            <Collapsible
              id="city-faq-heading"
              index={no()}
              title={
                filled(s.faq?.title)
                  ? s.faq.title
                  : fill(
                      t("destinations.faq_title", "Frequently asked questions about {city}"),
                      vars,
                    )
              }
              open={firstOpen()}
            >
              <FaqAccordion
                questionClassName="text-sm md:text-base"
                items={faq.map((item) => ({
                  id: item.id,
                  question: item.title ?? "",
                  answer: item.body ?? "",
                }))}
              />
            </Collapsible>
          )}
          {collapsibleCount > 0 && <div className="border-t-2 border-ink" />}
        </div>
      </section>

      {/* OPTIONAL LONG-FORM MODULES (first template version) */}
      {chapters.map((ch, i) => (
        <article
          key={ch.id}
          className={`grid grid-cols-1 ${filled(ch.image_url) ? "lg:grid-cols-2" : ""} border-t-2 border-ink bg-paper`}
        >
          {filled(ch.image_url) && (
            <div
              className={`relative aspect-[4/3] lg:aspect-auto lg:min-h-[420px] overflow-hidden border-b-2 lg:border-b-0 border-ink ${i % 2 ? "lg:order-2 lg:border-l-2" : "lg:border-r-2"}`}
            >
              <LightboxTrigger
                src={originalImageUrl(ch.image_url)}
                alt={ch.title ?? c.h1}
                className="cursor-zoom-in"
              >
                <img
                  src={optimizedSrc(originalImageUrl(ch.image_url), 1200)}
                  srcSet={srcSetFor(originalImageUrl(ch.image_url), [640, 960, 1200, 1600])}
                  sizes={SIZES.half}
                  alt={ch.title ?? c.h1}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </LightboxTrigger>
            </div>
          )}
          <div className="p-8 md:p-12">
            {filled(ch.subtitle) && (
              <p className="m-0 text-[11px] uppercase tracking-[0.25em] text-graphite">
                {ch.subtitle}
              </p>
            )}
            {filled(ch.title) && (
              <h3 className="mt-2 uppercase font-extrabold text-xl md:text-2xl">{ch.title}</h3>
            )}
            {filled(ch.body) && (
              <Rich html={html(ch.body)} className="mt-4 max-w-[70ch] text-graphite" />
            )}
          </div>
        </article>
      ))}
      {landmarks.length > 0 && (
        <section aria-labelledby="city-landmarks" className="border-t-2 border-ink bg-paper">
          <div className="px-6 md:px-12 pt-12 pb-6">
            <SectionTitle id="city-landmarks" index={no()}>
              {filled(s.landmarks?.title)
                ? s.landmarks.title
                : fill(t("city.landmarks_title", "Must-see architecture in {city}"), vars)}
            </SectionTitle>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t-2 border-ink list-none m-0 p-0">
            {landmarks.map((l) => (
              <li key={l.id} className="border-2 border-ink -m-[1px] bg-paper">
                {filled(l.image_url) && (
                  <div className="relative aspect-[4/3] border-b-2 border-ink overflow-hidden">
                    <LightboxTrigger
                      src={originalImageUrl(l.image_url)}
                      alt={l.title ?? ""}
                      className="cursor-zoom-in"
                    >
                      <img
                        src={optimizedSrc(originalImageUrl(l.image_url), 800)}
                        srcSet={srcSetFor(originalImageUrl(l.image_url))}
                        sizes={SIZES.cardThird}
                        alt={l.title ?? ""}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </LightboxTrigger>
                  </div>
                )}
                <div className="p-5">
                  <h3 className="uppercase font-bold text-sm tracking-wider">{l.title}</h3>
                  {filled(l.body) && (
                    <Rich html={html(l.body)} className="mt-2 text-sm text-graphite" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {gallery.length > 0 && (
        <ul className="grid grid-cols-2 md:grid-cols-4 border-t-2 border-ink list-none m-0 p-0">
          {gallery.map((g) => (
            <li
              key={g.id}
              className="relative aspect-square border-2 border-ink -m-[1px] overflow-hidden"
            >
              <LightboxTrigger
                src={originalImageUrl(g.image_url ?? "")}
                alt={g.title || c.h1}
                caption={g.title ?? undefined}
                className="cursor-zoom-in"
              >
                <img
                  src={optimizedSrc(originalImageUrl(g.image_url ?? ""), 800)}
                  srcSet={srcSetFor(originalImageUrl(g.image_url ?? ""))}
                  sizes={SIZES.card}
                  alt={g.title || c.h1}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </LightboxTrigger>
            </li>
          ))}
        </ul>
      )}

      {bandTours[1] && (
        <ImageBand
          src={bandTours[1].heroImage}
          alt={`${c.h1} — ${bandTours[1].title}`}
          caption={bandTours[1].title}
        />
      )}

      {/* REVIEWS — real reviews only; hidden until there are some (brief A6) */}
      {(reviews.length > 0 || hasTrustpilot || googleUrl) && (
        <section
          aria-labelledby="city-reviews"
          className="border-t-2 border-ink bg-graphite text-paper"
        >
          <div className="px-6 md:px-12 pt-12">
            <h2
              id="city-reviews"
              className="flex items-baseline gap-4 uppercase font-extrabold tracking-tight text-2xl md:text-3xl"
            >
              <span className="font-mono text-sm text-coral">{no()}</span>
              <span>
                {filled(s.reviews?.title)
                  ? s.reviews.title
                  : t("city.reviews_title", "Client reviews")}
              </span>
            </h2>
          </div>
          {reviews.length > 0 && (
            <ul className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-6 md:px-12 py-8 list-none m-0">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  className="snap-start shrink-0 w-[85%] sm:w-[60%] lg:w-[calc(33.333%-0.7rem)] border-2 border-paper/70 p-6 flex flex-col justify-between gap-6 bg-ink"
                >
                  <blockquote className="m-0 text-base md:text-lg leading-relaxed">
                    “{r.title}”
                  </blockquote>
                  <p className="m-0 text-xs font-bold uppercase tracking-widest text-coral">
                    — {r.subtitle}
                    {filled(r.body) && (
                      <span className="block mt-1 normal-case font-normal tracking-normal text-paper/70">
                        {r.body}
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {(hasTrustpilot || googleUrl) && (
            <div className="px-6 md:px-12 pb-10 bg-paper text-ink">
              {hasTrustpilot && (
                <TrustpilotWidget
                  businessUnitId={widgets!.title!.trim()}
                  templateId={widgets?.subtitle?.trim()}
                  locale={locale}
                />
              )}
              {googleUrl && (
                <iframe
                  title="Google reviews"
                  src={googleUrl}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-popups"
                  className="w-full h-[420px] border-2 border-ink"
                />
              )}
            </div>
          )}
        </section>
      )}

      {/* RELATED BLOG POSTS — listed + tagged with this city; hidden when none (brief A7) */}
      {articles.length > 0 && (
        <section aria-labelledby="city-articles-heading" className="border-t-2 border-ink bg-paper">
          <div className="px-6 md:px-12 pt-12 pb-6 flex flex-wrap items-end justify-between gap-4">
            <SectionTitle id="city-articles-heading" index={no()}>
              {filled(s.related_posts?.title)
                ? s.related_posts.title
                : fill(t("destinations.related_articles", "Articles about {city}"), vars)}
            </SectionTitle>
            <Link
              to="/blog"
              className="text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:text-coral"
            >
              {t("blog.all_articles", "All articles")} →
            </Link>
          </div>
          <ul className="flex md:grid md:grid-cols-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide border-t-2 border-ink list-none m-0 p-0">
            {articles.map((post) => {
              const note = relatedNotes.get(safeDecode(post.slug).toLowerCase());
              return (
                <li
                  key={post.slug}
                  className="snap-start shrink-0 w-[85%] sm:w-[55%] md:w-auto flex flex-col"
                >
                  <BlogCard post={post} />
                  {note && filled(note.body) && (
                    <p className="m-0 border-2 border-t-0 border-ink -mx-[1px] px-4 py-3 text-[13px] leading-relaxed text-graphite bg-neutral-100 flex-1">
                      {note.body}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* CLOSING CALL TO ACTION + exclusive-tours box, "Contact us" directly
          under the box at every breakpoint, as on tour pages (§8.1) */}
      <section className="border-t-2 border-ink bg-coral text-ink">
        <div className="grid gap-8 px-6 md:px-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
          <div>
            <p className="m-0 uppercase font-extrabold text-2xl md:text-4xl leading-tight tracking-tight max-w-[24ch]">
              {filled(s.cta?.title)
                ? s.cta.title
                : fill(t("destinations.plan_cta", "Plan my architecture tour in {city}"), vars)}
            </p>
            {filled(s.cta?.body) && (
              <Rich
                html={html(s.cta.body)}
                className="mt-4 max-w-[70ch] text-base md:text-lg [&_a]:underline [&_a]:font-bold"
              />
            )}
          </div>
          <div className="flex flex-col gap-4">
            <ExclusiveToursInfo />
            {/* Same button as on tour pages (size, placement); ink fill because this band is coral. */}
            <Link
              to="/contact"
              search={contactSearch}
              className="self-center inline-flex items-center gap-2 bg-ink text-paper border-2 border-ink px-6 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-paper hover:text-ink active:scale-95 transition-all"
            >
              {filled(s.cta?.subtitle) ? s.cta.subtitle : t("common.contact_us", "Contact us")} →
            </Link>
          </div>
        </div>
      </section>

      {/* OTHER DESTINATIONS */}
      {others.length > 0 && (
        <section aria-labelledby="other-destinations-heading" className="border-t-2 border-ink">
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 flex items-center justify-between">
            <h2
              id="other-destinations-heading"
              className="uppercase font-bold text-sm tracking-wider"
            >
              · {t("destinations.other_destinations", "Other destinations")}
            </h2>
            <Link
              to="/destinations"
              className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs"
            >
              {t("destinations.view_all_cities", "View all cities")} →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4">
            {others.map((d, i) => (
              <Reveal key={d.slug} delay={(i % 4) * 60}>
                <DestinationCard destination={d} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
