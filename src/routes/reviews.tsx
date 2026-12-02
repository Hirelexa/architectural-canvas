import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";

import { Layout } from "@/components/site/Layout";

import { LoadingState, ErrorState } from "@/components/site/ui";

import { useReviews, useCmsPage, getCmsSection } from "@/hooks/use-api";

import { useLanguage } from "../lib/i18n";

import { useState, useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { WE_TRAVEL_ADMIN_API_BASE_URL } from "@/lib/api/endpoints";

import googleMapImg from "@/assets/google_map.png";

import tripadvisorImg from "@/assets/tripadvisor_owl.svg";

import { Reveal } from "@/components/site/Reveal";

import { ExternalLink, ChevronDown, Check } from "lucide-react";

const GOOGLE_REVIEWS_URL = "https://www.google.com/maps/search/?api=1&query=Artchitectours";

const TRIPADVISOR_REVIEWS_URL =
  "https://www.tripadvisor.com/Attraction_Review-g187497-d3916526-Reviews-Artchitectours-Barcelona_Catalonia.html";

const TRIPADVISOR_ES_URL =
  "https://www.tripadvisor.es/Attraction_Review-g187497-d3916526-Reviews-Artchitectours-Barcelona_Catalonia.html";

export const Route = createFileRoute("/reviews")({
  head: () =>
    buildHead({
      ...localizedSeo("reviews", {
        title: "Reviews — What Our Travellers Say — Artchitectours",
        description:
          "Reviews from architects, designers and travellers who joined our guided architecture tours worldwide.",
      }),
      rawTitle: true,
      path: "/reviews",
    }),

  component: Page,
});

type ReviewItem = {
  id: string;

  context?: string;

  authorName?: string;

  body: string;
};

type GoogleSummary = { rating: number | null; total: number | null; url: string | null };

/** Google's real rating and number of reviews from the backend (client
 *  feedback 02/12 §1.2) — only when the figures come live from Google. */
function useGoogleSummary() {
  return useQuery({
    queryKey: ["google-reviews-summary"],
    queryFn: async (): Promise<GoogleSummary | null> => {
      const res = await fetch(`${WE_TRAVEL_ADMIN_API_BASE_URL}/site-reviews/summary`);
      if (!res.ok) return null;
      const body = (await res.json()) as Record<string, unknown>;
      if (body?.source !== "google") return null;
      const rating = Number(body.rating);
      const total = Number(body.total);
      return {
        rating: Number.isFinite(rating) && rating > 0 ? rating : null,
        total: Number.isFinite(total) && total > 0 ? total : null,
        url: typeof body.url === "string" && body.url ? body.url : null,
      };
    },
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
}

// Shown only if the reviews API is down or empty. Customers' own words only —
// copied from the reviews collection, never rewritten.
const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "d1",

    context: "Tour Seville",

    body: "Good morning! The tour was wonderful and so informative. Rafael is a wealth of information and made the tour so enjoyable. I am so glad I found this tour company and arranged it. I also wanted to thank you for all of your support leading up to the tour. I know I had a lot of questions.\n\nThank you for everything.",

    authorName: "Traveller",
  },

  {
    id: "d2",

    context: "Tour Shanghai",

    body: "The tour yesterday was great!\nToni, I really enjoyed it! Apologies for the rush, but it was a busy agenda here in Shanghai!\nThank you both!\n\nBest.",

    authorName: "Traveller",
  },

  {
    id: "d3",

    context: "Tour Lyon",

    body: "The tour was fantastic and we all enjoyed.\nNot only it was well planned, David presented with materials and his talk was excellent.\nThank you so much.\n\nKind regards.",

    authorName: "Traveller",
  },

  {
    id: "d4",

    context: "Congress Barcelona",

    body: "Thank you so much for making the CAE Conference in Barcelona so enjoyable and smooth. We could not have done it without you. You really helped me get up to speed quickly, and made the event meaningful and enjoyable for our attendees.",

    authorName: "Senior Director, AIA Meetings",
  },

  {
    id: "d5",

    context: "Congress London",

    body: "Huge thanks to all of you for your fantastic work last week in London. It was a pleasure to collaborate with you again. A big improvement on last year's Congress, thanks to your efforts.",

    authorName: "Senior Manager, Intbau U.K.",
  },

  {
    id: "d6",

    context: "Study Trip Madrid",

    body: "I would really like to thank you for preparing our study visit and presenting us through Madrid Río park and the M30 control centre. We really enjoyed it and so did our students — we are thinking of revisiting Madrid for our study visit in future years.",

    authorName: "Ms Nadine Smeyers, Transportation Research Institute (IMOB), Hasselt University",
  },

  {
    id: "d7",

    context: "Workshop Barcelona",

    body: "Thank you for your workshop last week, we had a large group of 160 people and you did a great job with conceptualization, planning, logistics and then performing at the park in front of Sagrada Família — congratulations to all 4 architect-guides.",

    authorName: "Consultancy, German Firm",
  },

  {
    id: "d8",

    context: "Seminar Málaga",

    body: "We would like to thank you for organizing our study trip. We had a great time — nice guides, nice program and restaurants. We will gladly recommend you to other companies.",

    authorName: "Administrasjonssjef, SPIR (Norway)",
  },

  {
    id: "d9",

    context: "Seminar Barcelona",

    body: "The feedback was great — from participants, the client and us! The session worked really well and was interesting. I also really liked our guide, she was very engaging. Thank you again!",

    authorName: "IESE Continuous Education",
  },

];

function StarRating() {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className="w-5 h-5" fill="#FF6B5A" viewBox="0 0 24 24">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ r }: { r: ReviewItem }) {
  return (
    <div className="border-2 border-ink bg-paper p-6 md:p-7 min-h-[300px] flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 font-mono h-full">
      <div>
        <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
          <StarRating />

          {r.context && (
            <span className="text-[10px] sm:text-[11px] font-bold text-graphite uppercase tracking-wider bg-neutral-100 border border-ink/20 px-2 py-0.5 rounded">
              {r.context}
            </span>
          )}
        </div>

        <p className="text-xs md:text-[13px] text-ink leading-relaxed text-justify whitespace-pre-line">
          {r.body}
        </p>
      </div>

      {r.authorName && (
        <div className="pt-3.5 mt-5 border-t border-ink/15 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink truncate">
            {r.authorName !== "Traveller" ? r.authorName : "Traveller"}
          </span>
        </div>
      )}
    </div>
  );
}

function Page() {
  // All reviews (newest entered first); the page reveals them 9 + 6 at a time.
  const { data, isLoading, isError } = useReviews();
  const liveGoogle = useGoogleSummary().data ?? null;

  const apiReviews = useMemo(() => data?.data ?? [], [data?.data]);

  const { t, language } = useLanguage();
  const cmsPageQuery = useCmsPage("reviews");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  // SEO-23: rating figures are shown only when sourced in the CMS (title = value such as
  // "4.9", subtitle = source and date such as "Google · 312 reviews · Nov 2026").
  const googleRating = getCmsSection(cmsPageQuery.data, "google_rating");
  const tripadvisorRating = getCmsSection(cmsPageQuery.data, "tripadvisor_rating");

  const tripAdvisorUrl = language === "ESP" ? TRIPADVISOR_ES_URL : TRIPADVISOR_REVIEWS_URL;

  // Deduplicate and combine API reviews with default fallback

  const allReviews = useMemo(() => {
    const source = apiReviews.length > 0 ? apiReviews : DEFAULT_REVIEWS;

    const seen = new Set<string>();

    return source.filter((r) => {
      const key = r.id || r.body;

      if (seen.has(key)) return false;

      seen.add(key);

      return true;
    });
  }, [apiReviews]);

  // Initial display of at least 3 rows in a 3-column grid (9 reviews)

  const INITIAL_COUNT = 9;

  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const visibleReviews = useMemo(
    () => allReviews.slice(0, visibleCount),

    [allReviews, visibleCount],
  );

  const hasMore = visibleCount < allReviews.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 6);
  };

  return (
    <Layout breadcrumbs={[{ label: t("nav.reviews", "Reviews") }]} backFallback="/">
      {/* Title Header - Full Width */}

      <div className="border-b-2 border-ink bg-paper px-6 md:px-12 lg:px-16 pt-10 pb-8 font-mono">
        <div className="max-w-7xl mx-auto w-full">
          <span className="text-xs uppercase text-graphite tracking-wider">
            {heroSection?.subtitle || `· ${t("reviews.eyebrow", "Reviews")}`}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-ink mt-2 tracking-widest uppercase">
            {heroSection?.title || t("reviews.title", "What our travellers say")}
          </h1>
          <p className="text-xs md:text-sm text-graphite mt-2 font-mono max-w-2xl leading-relaxed text-justify">
            {heroSection?.body ||
              t(
                "reviews.intro",
                "A selection of recent reviews from our architecture tours around the world",
              )}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="p-16 w-full flex justify-center bg-paper">
          <LoadingState label="Loading reviews..." />
        </div>
      ) : isError && allReviews.length === 0 ? (
        <div className="p-16 w-full flex justify-center bg-paper">
          <ErrorState label="Unable to load reviews. Please try again later." />
        </div>
      ) : (
        /* Full-width Responsive Multi-row Grid */

        <div className="w-full bg-paper px-6 md:px-12 lg:px-16 py-10 md:py-14 font-mono">
          <div className="max-w-7xl mx-auto w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 items-stretch">
              {visibleReviews.map((r, idx) => (
                <Reveal key={r.id || `review-${idx}`} delay={(idx % 6) * 60}>
                  <ReviewCard r={r} />
                </Reveal>
              ))}
            </div>

            {/* Load More Button */}

            {hasMore ? (
              <div className="mt-12 md:mt-14 flex justify-center">
                <button
                  type="button"

                  onClick={handleLoadMore}

                  className="group relative inline-flex items-center gap-2.5 border-2 border-ink bg-paper px-8 py-3.5 text-xs md:text-sm font-mono font-bold uppercase tracking-wider text-ink transition-all hover:bg-ink hover:text-paper hover:shadow-md active:scale-95 cursor-pointer"
                >
                  <span>{t("reviews.load_more", "Load More Reviews")}</span>

                  <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>
              </div>
            ) : allReviews.length > INITIAL_COUNT ? (
              <div className="mt-12 text-center font-mono text-xs text-graphite/70 uppercase tracking-widest">
                {t("reviews.all_loaded", "All reviews loaded")} ({allReviews.length})
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Bottom Banner - Full Width aligned */}

      <div className="bg-ink text-paper py-12 px-6 md:px-12 lg:px-16 border-t-2 border-ink font-mono">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column - Guarantee */}

          <div className="md:col-span-2 lg:col-span-4 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-sm md:text-base font-extrabold tracking-wider text-white uppercase">
                {t("reviews.guarantee_title", "Our quality guarantee based on your feedback")}
              </h2>

              <ul className="flex flex-col gap-2.5 text-xs md:text-sm text-paper/85 mt-4">
                <li className="flex items-center gap-2">
                  <Check aria-hidden className="h-4 w-4 shrink-0 text-[#FF6B5A]" strokeWidth={3} />
                  {t("reviews.guarantee_item1", "Continuous itinerary improvement")}
                </li>

                <li className="flex items-center gap-2">
                  <Check aria-hidden className="h-4 w-4 shrink-0 text-[#FF6B5A]" strokeWidth={3} />
                  {t("reviews.guarantee_item2", "Specialized guides")}
                </li>

                <li className="flex items-center gap-2">
                  <Check aria-hidden className="h-4 w-4 shrink-0 text-[#FF6B5A]" strokeWidth={3} />
                  {t("reviews.guarantee_item3", "Tailor-Made experiences")}
                </li>

                <li className="flex items-center gap-2">
                  <Check aria-hidden className="h-4 w-4 shrink-0 text-[#FF6B5A]" strokeWidth={3} />
                  {t("reviews.guarantee_item4", "Expert local knowledge")}
                </li>
              </ul>
            </div>

            <p className="text-xs text-paper/75 leading-relaxed text-justify pt-4 border-t border-paper/15">
              {t(
                "reviews.guarantee_p",
                "Customer feedback is published on our Google and TripAdvisor profiles. Read what architects and travellers say about Artchitectours.",
              )}
            </p>
          </div>

          {/* Middle Column - Google Rating Card */}

          <a
            href={liveGoogle?.url || GOOGLE_REVIEWS_URL}

            target="_blank"

            rel="noopener noreferrer"

            className="md:col-span-1 lg:col-span-4 flex flex-col justify-between p-6 border-2 border-paper/20 bg-paper/5 hover:border-paper/40 hover:bg-paper/10 transition-all text-center group cursor-pointer"

            aria-label="View our official Google Reviews"
          >
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <img
                  src={googleMapImg}

                  alt="Google Reviews"

                  className="w-6 h-6 object-contain flex-shrink-0"
                />

                <span className="text-xs font-bold tracking-widest text-white uppercase">
                  {t("reviews.google_reviews", "Google Reviews")}
                </span>
              </div>
              {liveGoogle?.rating ? (
                /* Live from Google (backend connected): real rating and total. */
                <>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl md:text-6xl font-extrabold text-white tracking-tighter">
                      {liveGoogle.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-paper/60 uppercase tracking-widest">/ 5.0</span>
                  </div>
                  {liveGoogle.total ? (
                    <span className="text-[11px] uppercase tracking-wider text-paper/75 block mt-2">
                      {t("reviews.google_total", "{count} reviews on Google").replace(
                        "{count}",
                        String(liveGoogle.total),
                      )}
                    </span>
                  ) : null}
                </>
              ) : googleRating?.title ? (
                <>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl md:text-6xl font-extrabold text-white tracking-tighter">
                      {googleRating?.title}
                    </span>
                    <span className="text-xs text-paper/60 uppercase tracking-widest">/ 5.0</span>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-paper/75 block mt-2">
                    {googleRating?.subtitle}
                  </span>
                </>
              ) : (
                <span className="text-sm uppercase tracking-wider text-paper/80 block mt-4">
                  {t("reviews.read_google", "Read our reviews on Google")}
                </span>
              )}
            </div>

            <div className="mt-6 pt-3 border-t border-paper/15 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6B5A] group-hover:text-white transition-colors">
              <span>{t("reviews.view_on_google", "View on Google")}</span>

              <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </a>

          {/* Right Column - TripAdvisor Rating Card */}

          <a
            href={tripAdvisorUrl}

            target="_blank"

            rel="noopener noreferrer"

            className="md:col-span-1 lg:col-span-4 flex flex-col justify-between p-6 border-2 border-paper/20 bg-paper/5 hover:border-paper/40 hover:bg-paper/10 transition-all text-center group cursor-pointer"

            aria-label="View our official TripAdvisor Reviews"
          >
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <img
                  src={tripadvisorImg}

                  alt="TripAdvisor Reviews"

                  className="w-6 h-6 object-contain flex-shrink-0"
                />

                <span className="text-xs font-bold tracking-widest text-white uppercase">
                  {t("reviews.tripadvisor_reviews", "TripAdvisor Reviews")}
                </span>
              </div>
              {tripadvisorRating?.title ? (
                <>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl md:text-6xl font-extrabold text-white tracking-tighter">
                      {tripadvisorRating?.title}
                    </span>
                    <span className="text-xs text-paper/60 uppercase tracking-widest">/ 5.0</span>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-paper/75 block mt-2">
                    {tripadvisorRating?.subtitle}
                  </span>
                </>
              ) : (
                <span className="text-sm uppercase tracking-wider text-paper/80 block mt-4">
                  {t("reviews.read_tripadvisor", "Read our reviews on TripAdvisor")}
                </span>
              )}
            </div>

            <div className="mt-6 pt-3 border-t border-paper/15 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#34E0A1] group-hover:text-white transition-colors">
              <span>{t("reviews.view_on_tripadvisor", "View on TripAdvisor")}</span>

              <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </a>
        </div>
      </div>
    </Layout>
  );
}
