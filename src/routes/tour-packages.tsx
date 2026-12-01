import { createFileRoute, Link } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { ExclusiveToursInfo } from "@/components/site/ExclusiveToursInfo";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection, useTours } from "@/hooks/use-api";
import { Search } from "lucide-react";

export const Route = createFileRoute("/tour-packages")({
  head: () =>
    buildHead({
      ...localizedSeo("tour-packages", {
        title: "Architecture Tour Catalogue: 4h–3 Days · Artchitectours",
        description:
          "Choose a 4-hour, 8-hour, 2-day or 3-day guided architecture tour from our catalogue led by local architects, tailored to your interests and schedule.",
      }),
      rawTitle: true,
      path: "/tour-packages",
    }),
  component: Page,
});

const CURATED_FEATURED_ITINERARIES = [
  {
    slug: "hamburg---iba-international-building-exhibition-14561",
    title: "Hamburg - IBA (International Building Exhibition)",
    city: "Hamburg",
    heroImage: "/images/legacy/IBA_Hamburg_Copyright_Wikimedia_NordNordWest.jpg",
  },
  {
    slug: "chandigarh---the-chandigarhs-monumental-modernism-10749",
    title: "Chandigarh - The Chandigarh's Monumental Modernism",
    city: "Chandigarh",
    heroImage: "/images/legacy/modernism-chandigarh-06.jpg",
  },
  {
    slug: "venice---carlo-scarpa-tour-11160",
    title: "Venice - Carlo Scarpa Tour",
    city: "Venice",
    heroImage: "/images/legacy/venice-carlo-scarpa-001.jpg",
  },
  {
    slug: "são-paulo---modernism-11222",
    title: "São Paulo - Modernism",
    city: "São Paulo",
    heroImage: "/images/legacy/sao-paulo-modernism-001.jpg",
  },
  {
    slug: "lyon-confluence-phase-1-14436",
    title: "Lyon – Confluence Phase 1",
    city: "Lyon",
    heroImage: "/images/legacy/Lyon_Confluence_Phase_1_RICIOTTI-OFFICES.jpg",
  },
];

function formatTourTitle(tour: { title: string; city?: string }) {
  const city = (tour.city || "").trim();
  let title = (tour.title || "").trim();

  if (city) {
    const cityRegex = new RegExp(`^${city}\\s*[-:–—]\\s*`, "i");
    if (cityRegex.test(title)) {
      title = title.replace(cityRegex, `${city.toUpperCase()} - `);
      return title.toUpperCase();
    }
    if (title.toLowerCase().startsWith(city.toLowerCase())) {
      const rest = title.slice(city.length).replace(/^[-:–—\s]+/, "");
      return rest ? `${city.toUpperCase()} - ${rest.toUpperCase()}` : title.toUpperCase();
    }
    return `${city.toUpperCase()} - ${title.toUpperCase()}`;
  }

  return title.toUpperCase();
}

function Page() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const cmsPageQuery = useCmsPage("tour-packages");

  const toursQuery = useTours({ limit: 1000 });
  const allTours = useMemo(() => toursQuery.data?.data ?? [], [toursQuery.data]);

  // Curated featured itinerary set matching the design (Hamburg, Chandigarh, Venice, São Paulo, Lyon)
  // At least 20 featured tours displayed across 5 rows in a 4-column grid
  const defaultItineraries = useMemo(() => {
    if (allTours.length === 0) return CURATED_FEATURED_ITINERARIES;
    // Prioritize curated/recommended/featured first, up to 20 tours
    const matchedCurated = CURATED_FEATURED_ITINERARIES.map((curated) => {
      const match = allTours.find(
        (t) => t.slug === curated.slug || t.title.toLowerCase() === curated.title.toLowerCase(),
      );
      return match
        ? {
            ...curated,
            ...match,
            heroImage: match.heroImage || curated.heroImage,
          }
        : curated;
    });
    const seenSlugs = new Set(matchedCurated.map((t) => t.slug));
    const remainder = allTours.filter((t) => !seenSlugs.has(t.slug));
    return [...matchedCurated, ...remainder].slice(0, 20);
  }, [allTours]);

  // 9 slots for 3x3 checkerboard:
  // Row 0: [Tour 0] [Empty]  [Tour 1]
  // Row 1: [Empty]  [Tour 2] [Empty]
  // Row 2: [Tour 3] [Empty]  [Tour 4]
  const checkerboardSlots = useMemo(() => {
    return [
      { id: "slot-0", tour: defaultItineraries[0] },
      { id: "slot-1", tour: null },
      { id: "slot-2", tour: defaultItineraries[1] },
      { id: "slot-3", tour: null },
      { id: "slot-4", tour: defaultItineraries[2] },
      { id: "slot-5", tour: null },
      { id: "slot-6", tour: defaultItineraries[3] },
      { id: "slot-7", tour: null },
      { id: "slot-8", tour: defaultItineraries[4] },
    ];
  }, [defaultItineraries]);

  // Filter tours by tour name or destination when user types in the search bar
  const isSearching = Boolean(searchTerm.trim());
  const filteredTours = useMemo(() => {
    if (!isSearching) {
      return defaultItineraries;
    }
    const term = searchTerm.toLowerCase().trim();
    return allTours.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        t.city.toLowerCase().includes(term) ||
        Boolean(t.description && t.description.toLowerCase().includes(term)),
    );
  }, [allTours, defaultItineraries, isSearching, searchTerm]);

  const introCms = getCmsSection(cmsPageQuery.data, "intro");
  const heading =
    introCms?.title && !/package/i.test(introCms.title)
      ? introCms.title
      : t("packages.heading", t("tours.packages_badge", "Tour Catalogue"));
  const intro =
    introCms?.body ||
    t(
      "packages.intro",
      "We offer a selection of carefully designed architecture tour itineraries with standard durations of 4 or 8 hours. Each tour can be tailored to your group's size, interests, and schedule, ensuring a personalized experience. For longer stays, our itineraries can also be combined to create multi-day architecture journeys.",
    );

  return (
    <Layout breadcrumbs={[{ label: t("tours.packages_badge", "Tour Catalogue") }]} backFallback="/">
      {/* Page Title & Description */}
      <Reveal as="div" className="w-full px-6 md:px-12 py-6 md:py-8 border-b-2 border-ink">
        <div className="max-w-5xl mx-auto w-full">
          <h1 className="font-bold text-2xl md:text-3xl uppercase tracking-wider mb-6">
            {heading}
          </h1>
          <p className="font-mono text-xs md:text-sm leading-relaxed text-graphite max-w-4xl text-justify">
            {intro}
          </p>
        </div>
      </Reveal>

      {/* Search Bar: find tours by tour name or destination */}
      <div className="bg-paper border-b-2 border-ink px-6 md:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("tours.search_placeholder", "Search by tour name or destination...")}
            className="w-full bg-paper text-ink border-2 border-ink rounded-full px-5 py-2.5 pr-10 font-mono text-sm focus:outline-none focus:border-coral placeholder:text-ink/40 transition-colors"
          />
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink pointer-events-none" />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-9 top-1/2 -translate-y-1/2 text-sm font-bold text-ink hover:text-coral px-1 cursor-pointer"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>
        <div className="text-xs font-bold text-graphite uppercase tracking-wider self-end sm:self-center">
          {isSearching
            ? `${filteredTours.length} ${filteredTours.length === 1 ? t("tours.tour", "tour") : t("tours.tours", "tours")} ${t("found", "found")}`
            : t("tours.featured_itineraries", "Featured Itineraries")}
        </div>
      </div>

      {/* Itineraries Header Banner */}
      <div className="bg-ink text-paper px-6 md:px-10 py-3.5 border-b-2 border-ink flex items-center justify-between uppercase font-bold text-sm tracking-wider w-full">
        <h2>
          {isSearching
            ? `${t("tours.search_results", "Search Results")} (${filteredTours.length})`
            : t("tours.featured_itineraries", "Featured Itineraries")}
        </h2>
        <Link
          to="/tours-display"
          className="hover:text-coral transition-colors flex items-center gap-1.5"
        >
          {t("tours.see_all", "See All")} <span className="text-base">→</span>
        </Link>
      </div>

      {/* Tours Grid (Checkerboard for Itineraries / Search Results) */}
      {/* Columns follow the space left by the side menu (2 → 3 → 4 from xl): at md/lg
          four or three columns left ~130px-tall cards, so long titles grew up under
          the city badge and out of the card. */}
      <div className="border-b-2 border-ink bg-paper w-full overflow-hidden">
        {isSearching && filteredTours.length === 0 ? (
          <div className="px-6 md:px-12 py-16 text-center font-mono">
            <p className="text-base font-bold uppercase tracking-wider text-ink">
              {t("tours.no_search_results", "No tours match your search.")}
            </p>
            <p className="mt-2 text-xs md:text-sm text-graphite">
              {t(
                "tours.try_different_city",
                "Try searching by a different city (e.g. Barcelona, Tokyo, Copenhagen) or keyword.",
              )}
            </p>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="mt-6 border-2 border-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors"
            >
              {t("common.clear_search", "Clear Search ×")}
            </button>
          </div>
        ) : isSearching ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 w-full">
            {filteredTours.map((tour, idx) => (
              <div
                key={tour.slug || `tour-${idx}`}
                className="relative aspect-[4/3] sm:aspect-[16/11] w-full border-2 border-ink -m-[1px] bg-paper overflow-hidden"
              >
                <Link
                  to="/tour/$slug"
                  params={{ slug: tour.slug }}
                  className="group relative block h-full w-full cursor-pointer overflow-hidden text-left"
                >
                  <img
                    src={tour.heroImage}
                    alt={tour.title}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center p-4 md:p-6">
                    <span className="bg-[#FF6B5A] text-white font-mono text-xs sm:text-sm font-bold px-4 py-2.5 md:px-5 md:py-3 uppercase tracking-wider text-center max-w-[88%] leading-snug rounded-lg shadow-md group-hover:brightness-105 group-hover:scale-[1.02] transition-all">
                      {formatTourTitle(tour)}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 w-full">
            {defaultItineraries.map((tour, idx) => (
              <div
                key={tour.slug || `tour-${idx}`}
                className="relative aspect-[4/3] sm:aspect-[16/11] w-full border-2 border-ink -m-[1px] bg-paper overflow-hidden"
              >
                <Link
                  to="/tour/$slug"
                  params={{ slug: tour.slug }}
                  className="group relative block h-full w-full cursor-pointer overflow-hidden text-left"
                >
                  <img
                    src={tour.heroImage}
                    alt={tour.title}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
                    }}
                  />
                  {tour.city && (
                    <div className="pointer-events-none absolute top-2.5 left-2.5 z-10">
                      <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-0.5">
                        {tour.city}
                      </span>
                    </div>
                  )}
                  <div
                    className={`absolute inset-0 flex items-center justify-center p-3 md:p-4 ${tour.city ? "pt-10 md:pt-10" : ""}`}
                  >
                    <span className="bg-[#FF6B5A] text-white font-mono text-[11px] sm:text-xs font-bold px-3 py-2 uppercase tracking-wider text-center max-w-[90%] leading-snug rounded-lg shadow-md group-hover:brightness-105 group-hover:scale-[1.02] transition-all">
                      {formatTourTitle(tour)}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Form Section */}
      <Reveal as="section" className="bg-paper text-ink py-6 md:py-8 px-6 md:px-12">
        <div className="max-w-3xl mx-auto w-full">
          <ContactForm
            title="Request your tour"
            formType="tour-package"
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "City / destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              {
                name: "packageType",
                label: "Catalogue option (4h / 8h / 2d / 3d)",
                required: true,
              },
              { name: "date", label: "Preferred date", type: "date" },
              { name: "message", label: "Anything else?", textarea: true, full: true },
              {
                name: "subscribeNewsletter",
                label: "Newsletter",
                select: true,
                required: true,
                placeholder: "Choose one option",
                options: [
                  { value: "true", label: "Yes, I want to subscribe" },
                  { value: "false", label: "No" },
                ],
              },
              {
                name: "language",
                label: "Language",
                select: true,
                required: true,
                placeholder: "Choose one option",
                options: [
                  { value: "English", label: "English" },
                  { value: "Spanish", label: "Spanish" },
                  { value: "French", label: "French" },
                  { value: "Portuguese", label: "Portuguese" },
                  { value: "Other", label: "Other" },
                ],
              },
            ]}
            submitLabel={t("packages.submit", "Request catalogue tour")}
          />
        </div>
      </Reveal>

      {/* Exclusive & Private Tours info — same content as the Contact page */}
      <div className="border-t-2 border-ink bg-graphite text-paper px-6 md:px-12 py-8 md:py-10">
        <div className="max-w-3xl mx-auto w-full">
          <ExclusiveToursInfo />
        </div>
      </div>
    </Layout>
  );
}
