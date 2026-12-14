import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { TourCard } from "@/components/site/TourCard";
import { richTextToHtml } from "@/lib/content/rich-text";
import { useLanguage } from "@/lib/i18n";
import { TRIPS_SITE_URL } from "@/lib/site";
import { videoEmbedUrl, type LandingBlock, type LandingPage } from "@/lib/landing";
import type { TourListItem } from "@/lib/api/types";

/**
 * Landing page blocks of the Tours site (SEO Management Phase 3) that are not
 * a part of the city page template: own texts (text, landmarks, experts,
 * gallery, video, FAQ, call to action) and data (upcoming Trips departures,
 * nearby landing pages, verified reviews, tours of a country page).
 */
const SECTION = "border-t-2 border-ink bg-paper px-6 md:px-12 py-10 md:py-14";
const H2 = "text-2xl md:text-4xl font-extrabold uppercase tracking-tight leading-[0.95]";
const H3 = "text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-tight";
const PROSE =
  "article-body city-prose mt-4 max-w-[80ch] text-base md:text-[17px] leading-relaxed text-graphite";

function Heading({ block, children }: { block: LandingBlock; children: ReactNode }) {
  return block.headingLevel === 3 ? (
    <h3 className={H3}>{children}</h3>
  ) : (
    <h2 className={H2}>{children}</h2>
  );
}

function ItemTitle({ block, children }: { block: LandingBlock; children: ReactNode }) {
  const cls = "text-lg font-bold uppercase leading-tight";
  return block.headingLevel === 3 ? (
    <h4 className={cls}>{children}</h4>
  ) : (
    <h3 className={cls}>{children}</h3>
  );
}

function Rich({ html, className = PROSE }: { html?: string; className?: string }) {
  const clean = richTextToHtml(html ?? "");
  // Safe: richTextToHtml() returns sanitised, allow-listed HTML.
  return clean ? <div className={className} dangerouslySetInnerHTML={{ __html: clean }} /> : null;
}

function Img({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt?: string | null;
  className: string;
}) {
  return src ? (
    <img src={src} alt={alt ?? ""} className={className} loading="lazy" decoding="async" />
  ) : null;
}

function dmy(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

export function LandingBlockView({
  block,
  page,
  tours = [],
}: {
  block: LandingBlock;
  page: LandingPage;
  /** Country page: the tours of the featured block (in order). */
  tours?: TourListItem[];
}) {
  const { t } = useLanguage();
  switch (block.type) {
    case "hero":
      return page.heroImage ? (
        <div className="border-b-2 border-ink">
          <img
            src={page.heroImage}
            alt={page.heroAlt ?? ""}
            className="w-full max-h-[60vh] object-cover"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          {block.subtitle && (
            <p className="px-8 md:px-12 py-3 text-xs uppercase tracking-[0.25em]">
              {block.subtitle}
            </p>
          )}
        </div>
      ) : null;
    case "intro":
      return (
        <section className="bg-paper px-6 md:px-12 py-10 md:py-14">
          <h1 className="text-3xl md:text-5xl font-extrabold uppercase tracking-tight leading-[0.95]">
            {page.h1}
          </h1>
          <Rich html={page.intro} />
        </section>
      );
    case "rich_text":
      return (
        <section className={SECTION}>
          <div
            className={
              block.layout === "split" && block.image
                ? "grid md:grid-cols-2 gap-10 items-start"
                : ""
            }
          >
            <div>
              {block.title && <Heading block={block}>{block.title}</Heading>}
              <Rich html={block.body} />
            </div>
            <Img
              src={block.image}
              alt={block.imageAlt}
              className={`w-full object-cover border-2 border-ink ${block.layout === "split" ? "" : "mt-8 max-h-[460px]"}`}
            />
          </div>
        </section>
      );
    case "landmarks":
    case "experts":
      return (
        <section className={SECTION}>
          {block.title && <Heading block={block}>{block.title}</Heading>}
          <Rich html={block.body} />
          <ul
            className={`mt-8 grid gap-6 ${block.layout === "wide" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}
          >
            {block.items.map((it, i) => (
              <li key={i} className="border-2 border-ink flex flex-col">
                <Img
                  src={it.image}
                  alt={it.imageAlt}
                  className={`w-full object-cover ${block.type === "experts" ? "aspect-square" : "aspect-[4/3]"}`}
                />
                <div className="p-5 flex flex-col gap-2">
                  {it.title && <ItemTitle block={block}>{it.title}</ItemTitle>}
                  {it.subtitle && (
                    <p className="text-xs uppercase tracking-[0.2em] text-graphite">
                      {it.subtitle}
                    </p>
                  )}
                  <Rich
                    html={it.body}
                    className="article-body text-sm leading-relaxed text-graphite"
                  />
                  {it.link && (
                    <a href={it.link} className="underline font-bold text-sm">
                      {t("landing.more", "More")}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      );
    case "gallery":
      return (
        <section className={SECTION}>
          {block.title && <Heading block={block}>{block.title}</Heading>}
          <ul className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3">
            {block.items.map((it, i) => (
              <li key={i}>
                <figure>
                  <Img
                    src={it.image}
                    alt={it.imageAlt}
                    className="w-full aspect-[4/3] object-cover border-2 border-ink"
                  />
                  {it.title && (
                    <figcaption className="text-xs mt-1 text-graphite">{it.title}</figcaption>
                  )}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      );
    case "video": {
      const src = videoEmbedUrl(block.videoUrl);
      return src ? (
        <section className={SECTION}>
          {block.title && <Heading block={block}>{block.title}</Heading>}
          <div className="mt-8 aspect-video w-full max-w-5xl border-2 border-ink">
            <iframe
              src={src}
              title={block.title || t("landing.video", "Video")}
              className="w-full h-full"
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <Rich html={block.body} />
        </section>
      ) : null;
    }
    case "faq":
      return (
        <section className={SECTION}>
          <Heading block={block}>
            {block.title || t("landing.faq", "Frequently asked questions")}
          </Heading>
          <div className="mt-6 max-w-[80ch] divide-y-2 divide-ink border-y-2 border-ink">
            {block.items.map((it, i) => (
              <details key={i} className="py-4" open={i === 0}>
                <summary className="cursor-pointer font-bold">{it.title}</summary>
                <Rich html={it.body} className="article-body mt-2 text-graphite leading-relaxed" />
              </details>
            ))}
          </div>
        </section>
      );
    case "enquiry_cta":
      return (
        <section className="border-t-2 border-ink bg-neutral-100 px-6 md:px-12 py-10">
          <Heading block={block}>
            {block.title || t("landing.cta_title", "Plan your architecture tour")}
          </Heading>
          <Rich html={block.body} />
          <Link
            to={(block.ctaUrl && block.ctaUrl.startsWith("/") ? block.ctaUrl : "/contact") as never}
            className="inline-block mt-6 border-2 border-ink bg-ink text-paper px-6 py-3 text-xs font-bold uppercase tracking-wider"
          >
            {block.ctaLabel || t("landing.cta_label", "Contact us")}
          </Link>
        </section>
      );
    case "upcoming_trips":
      // Departures of the Trips site (architecture trips), still bookable online.
      return block.departures.length ? (
        <section className={SECTION}>
          <Heading block={block}>
            {block.title || t("landing.upcoming", "Upcoming trip departures")}
          </Heading>
          <ul className="mt-6 divide-y-2 divide-ink border-y-2 border-ink max-w-5xl">
            {block.departures.map((d) => (
              <li
                key={`${d.tripSlug}-${d.date}`}
                className="py-3 flex flex-wrap items-baseline gap-x-6 gap-y-1"
              >
                <span className="font-bold tabular-nums">
                  {dmy(d.date)}
                  {d.returnDate ? ` – ${dmy(d.returnDate)}` : ""}
                </span>
                <a href={`${TRIPS_SITE_URL}/trips/${d.tripSlug}`} className="underline font-bold">
                  {d.tripTitle}
                </a>
                {d.availableSlots != null && (
                  <span className="text-xs uppercase tracking-[0.2em] text-graphite">
                    {t("landing.places_left", "{n} places left").replace(
                      "{n}",
                      String(d.availableSlots),
                    )}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null;
    case "related_destinations":
      return block.pages.length ? (
        <section className={SECTION}>
          <Heading block={block}>
            {block.title ||
              (page.pageType === "country"
                ? t("landing.cities", "Cities")
                : t("landing.nearby", "Nearby destinations"))}
          </Heading>
          <ul className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {block.pages.map((p) => (
              <li key={p.path}>
                <Link to={p.path as never} className="group block border-2 border-ink">
                  <Img
                    src={p.image}
                    alt={p.imageAlt}
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <span className="block px-3 py-2 font-bold uppercase text-sm group-hover:underline">
                    {p.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null;
    case "testimonials":
      return block.reviews.length ? (
        <section className={SECTION}>
          <Heading block={block}>
            {block.title || t("landing.testimonials", "What travellers say")}
          </Heading>
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {block.reviews.map((r, i) => (
              <li key={i} className="border-2 border-ink p-6">
                <blockquote className="leading-relaxed">“{r.body}”</blockquote>
                {(r.author || r.context) && (
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-graphite">
                    {[r.author, r.context].filter(Boolean).join(" · ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null;
    case "featured_tours":
      return tours.length ? (
        <section className="border-t-2 border-ink bg-paper">
          <div className="px-6 md:px-12 pt-10 pb-6">
            <Heading block={block}>
              {block.title || t("landing.tours", "Architecture tours")}
            </Heading>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t-2 border-ink">
            {tours.map((tour) => (
              <div key={tour.slug} className="border-b-2 border-r-2 border-ink">
                <TourCard tour={tour} />
              </div>
            ))}
          </div>
        </section>
      ) : null;
    default:
      return null; // a block this page type does not show
  }
}
