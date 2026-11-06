import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent } from "react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, ErrorState } from "@/components/site/ui";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
import { toursQueryOptions, useTours, useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "@/lib/i18n";
import { breadcrumbJsonLd, buildHead, graphJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";

/**
 * Tour catalogue (SEO-02 / SEO-18).
 *
 * Filters and pagination are expressed as URL search params and resolved in the
 * route loader, so every page of the catalogue is server-rendered with real
 * links to the tour detail pages, works without JavaScript (the filter form is
 * a plain GET form) and stays small (48 cards per page instead of 235).
 */
const PAGE_SIZE = 48;

type Bookable = "online" | "request";
type ToursDisplaySearch = { city?: string; q?: string; bookable?: Bookable; page?: number };

function cleanSearch(search: ToursDisplaySearch): ToursDisplaySearch {
  return {
    city: search.city || undefined,
    q: search.q || undefined,
    bookable: search.bookable || undefined,
    page: search.page && search.page > 1 ? search.page : undefined,
  };
}

function cataloguePath(search: ToursDisplaySearch): string {
  const params = new URLSearchParams();
  if (search.city) params.set("city", search.city);
  if (search.q) params.set("q", search.q);
  if (search.bookable) params.set("bookable", search.bookable);
  if (search.page && search.page > 1) params.set("page", String(search.page));
  const qs = params.toString();
  return `/tours-display${qs ? `?${qs}` : ""}`;
}

export const Route = createFileRoute("/tours-display")({
  validateSearch: (search: Record<string, unknown>): ToursDisplaySearch => {
    const page = Number(search.page);
    const bookable =
      search.bookable === "online" || search.bookable === "request" ? search.bookable : undefined;
    return cleanSearch({
      city: typeof search.city === "string" ? search.city.trim() : undefined,
      q: typeof search.q === "string" ? search.q.trim() : undefined,
      bookable,
      page: Number.isFinite(page) ? Math.floor(page) : undefined,
    });
  },
  loaderDeps: ({ search }) => ({
    city: search.city,
    q: search.q,
    bookable: search.bookable,
    page: search.page ?? 1,
  }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      toursQueryOptions(
        { city: deps.city, q: deps.q, bookable: deps.bookable, page: deps.page, limit: PAGE_SIZE },
        languageForLocale(context.locale ?? DEFAULT_LOCALE),
      ),
    ),
  head: ({ match, loaderData }) => {
    const search = (match.search ?? {}) as ToursDisplaySearch;
    const page = search.page ?? 1;
    const filtered = Boolean(search.city || search.q || search.bookable);
    const head = buildHead({
      title: `All Architecture Tours — Catalogue${search.city ? ` · ${search.city}` : ""}${page > 1 ? ` · Page ${page}` : ""} · Artchitectours`,
      rawTitle: true,
      description: search.city
        ? `Architect-led guided architecture tours in ${search.city}: itineraries, themes and private visits with local architects.`
        : "Browse our complete catalogue of architect-led guided architecture tours across cities worldwide, filterable by destination and keyword.",
      // Filter combinations are not canonical content; the unfiltered pages are.
      path: cataloguePath({ page: filtered ? undefined : page }),
      noindex: filtered,
      jsonLd: graphJsonLd([
        breadcrumbJsonLd([{ name: "Tours", path: "/tours" }, { name: "Tour catalogue" }]),
      ]),
    });
    const pages = loaderData?.meta.limit
      ? Math.max(1, Math.ceil((loaderData.meta.total ?? 0) / loaderData.meta.limit))
      : 1;
    if (!filtered && page > 1)
      head.links.push({ rel: "prev", href: absoluteUrl(cataloguePath({ page: page - 1 })) });
    if (!filtered && page < pages)
      head.links.push({ rel: "next", href: absoluteUrl(cataloguePath({ page: page + 1 })) });
    return head;
  },
  component: ToursDisplayPage,
});

function ToursDisplayPage() {
  const { t } = useLanguage();
  const navigate = useNavigate({ from: "/tours-display" });
  const cmsPageQuery = useCmsPage("tours-display");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const search = Route.useSearch();
  const page = search.page ?? 1;

  const toursQuery = useTours({
    city: search.city,
    q: search.q,
    bookable: search.bookable,
    page,
    limit: PAGE_SIZE,
  });
  const tours = toursQuery.data?.data ?? [];
  const meta = toursQuery.data?.meta ?? { total: 0, page, limit: PAGE_SIZE };
  const facets = toursQuery.data?.facets ?? { cities: [], total: 0, online: 0, request: 0 };
  const pages = Math.max(1, Math.ceil((meta.total ?? 0) / (meta.limit || PAGE_SIZE)));
  const hasFilters = Boolean(search.city || search.q || search.bookable);

  const go = (next: ToursDisplaySearch) => navigate({ search: cleanSearch(next) });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    go({
      q: String(form.get("q") ?? "").trim(),
      city: String(form.get("city") ?? "").trim(),
      bookable: search.bookable,
    });
  };

  const tabClass = (active: boolean) =>
    `px-4 py-2 border-2 border-ink transition-colors cursor-pointer whitespace-nowrap ${
      active ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-ink/10"
    }`;

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.tours", "Tours"), to: "/tours" },
        {
          label: search.city
            ? `${t("tours.packages_badge", "Tour Catalogue")} (${search.city})`
            : t("tours.packages_badge", "Tour Catalogue"),
        },
      ]}
      backFallback="/tours"
    >
      <PageTitle
        eyebrow={heroSection?.subtitle || t("tours.catalogue_eyebrow", "Catalogue")}
        title={heroSection?.title || t("tours.all_architecture_tours", "All Architecture Tours")}
        intro={
          heroSection?.body ||
          t(
            "tours.all_tours_intro",
            "Browse our full catalogue of architect-led guided tours across cities worldwide.",
          )
        }
      />

      {/* Product type (SEO-18): online booking vs. quotation are different offers */}
      <nav
        aria-label={t("tours.booking_filter", "Booking type")}
        className="border-b-2 border-ink px-6 md:px-12 py-3 flex gap-2 overflow-x-auto bg-paper font-mono text-xs font-bold uppercase tracking-wider"
      >
        <Link
          to="/tours-display"
          search={cleanSearch({ ...search, bookable: undefined, page: undefined })}
          className={tabClass(!search.bookable)}
          aria-current={!search.bookable ? "page" : undefined}
        >
          {t("tours.filter_all", "All Tours")} ({facets.total})
        </Link>
        <Link
          to="/tours-display"
          search={cleanSearch({ ...search, bookable: "online", page: undefined })}
          className={tabClass(search.bookable === "online")}
          aria-current={search.bookable === "online" ? "page" : undefined}
        >
          {t("tours.filter_unlocked", "Bookable online")} ({facets.online})
        </Link>
        <Link
          to="/tours-display"
          search={cleanSearch({ ...search, bookable: "request", page: undefined })}
          className={tabClass(search.bookable === "request")}
          aria-current={search.bookable === "request" ? "page" : undefined}
        >
          {t("tours.filter_locked", "On request · quote")} ({facets.request})
        </Link>
      </nav>

      {/* Search + city filter — a real GET form, so it also works without JavaScript */}
      <form
        role="search"
        method="get"
        action="/tours-display"
        onSubmit={onSubmit}
        className="border-b-2 border-ink px-6 md:px-12 py-5 flex flex-col md:flex-row gap-3 md:items-end font-mono"
      >
        {search.bookable && <input type="hidden" name="bookable" value={search.bookable} />}
        <label className="flex-1 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-widest text-graphite font-bold">
            {t("tours.search_label", "Search tours")}
          </span>
          <input
            type="search"
            name="q"
            defaultValue={search.q ?? ""}
            key={`q-${search.q ?? ""}`}
            placeholder={t("tours.search_placeholder", "SEARCH TOUR OR CITY...")}
            className="w-full border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold placeholder:text-graphite focus:outline-none transition-colors focus:border-coral"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-widest text-graphite font-bold">
            {t("tours.city_filter_label", "Filter by city")}
          </span>
          <select
            name="city"
            defaultValue={search.city ?? ""}
            key={`city-${search.city ?? ""}`}
            className="border-2 border-ink bg-paper px-4 py-3 uppercase tracking-wider text-sm font-bold transition-colors focus:border-coral focus:outline-none cursor-pointer"
          >
            <option value="">{t("tours.all_cities", "ALL CITIES")}</option>
            {facets.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="border-2 border-ink bg-ink text-paper px-5 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-graphite active:scale-95 cursor-pointer"
          >
            {t("tours.apply_filters", "Filter")}
          </button>
          {hasFilters && (
            <Link
              to="/tours-display"
              className="border-2 border-ink px-4 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95"
            >
              {t("common.clear_search", "Clear ×")}
            </Link>
          )}
        </div>
      </form>

      <p
        className="border-b-2 border-ink px-6 md:px-12 py-3 text-xs uppercase tracking-widest text-graphite"
        aria-live="polite"
      >
        {meta.total} {meta.total === 1 ? t("tours.tour", "tour") : t("tours.tours", "tours")}
        {search.city ? ` · ${search.city}` : ""}
        {search.q ? ` · “${search.q}”` : ""}
        {pages > 1 ? ` · ${t("blog.page", "Page")} ${page}/${pages}` : ""}
      </p>

      {toursQuery.isError && tours.length === 0 ? (
        <div>
          <ErrorState
            label={t("tours.catalogue_error", "Unable to load the tour catalogue right now.")}
          />
          <div className="pb-12 text-center">
            <button
              type="button"
              onClick={() => toursQuery.refetch()}
              className="border-2 border-ink px-5 py-3 uppercase tracking-wider text-xs font-bold hover:bg-ink hover:text-paper transition-colors"
            >
              {t("common.retry", "Try again")}
            </button>
          </div>
        </div>
      ) : tours.length > 0 ? (
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-b-2 border-r-2 border-ink bg-paper list-none m-0 p-0">
          {tours.map((tour, i) => (
            <li key={tour.slug}>
              <Reveal delay={(i % 6) * 60}>
                <TourCard tour={tour} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-6 md:px-12 py-20 text-center font-mono">
          <p className="text-lg font-bold uppercase tracking-wider">
            {t("tours.no_tours_match", "No tours match your search")}
          </p>
          <p className="mt-2 text-sm text-graphite">
            {t(
              "tours.try_different_search",
              "Try a different search term or clear the city filter.",
            )}
          </p>
          {search.city && (
            <p className="mt-6 text-sm">
              <Link
                to="/contact"
                search={{ city: search.city }}
                className="underline font-bold uppercase tracking-wider"
              >
                {t("destinations.plan_cta", "Plan my architecture tour in {city}").replace(
                  "{city}",
                  search.city,
                )}{" "}
                →
              </Link>
            </p>
          )}
        </div>
      )}

      {pages > 1 && (
        <nav
          aria-label={t("blog.pagination", "Pagination")}
          className="px-6 md:px-12 py-8 flex items-center justify-between gap-4 font-mono text-xs font-bold uppercase tracking-wider"
        >
          {page > 1 ? (
            <Link
              to="/tours-display"
              search={cleanSearch({ ...search, page: page - 1 })}
              className="border-2 border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
            >
              ← {t("blog.previous", "Previous")}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-graphite">
            {t("blog.page", "Page")} {page} / {pages}
          </span>
          {page < pages ? (
            <Link
              to="/tours-display"
              search={cleanSearch({ ...search, page: page + 1 })}
              className="border-2 border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
            >
              {t("blog.next", "Next")} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </Layout>
  );
}
