import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { useReviews } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";
import { useState } from "react";
import googleMapImg from "@/assets/google_map.png";
import { Reveal } from "@/components/site/Reveal";

const REVIEWS_URL = "https://architectural-canvas-three.vercel.app/reviews";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — What Our Travellers Say · Artchitectours" },
      {
        name: "description",
        content:
          "Read verified reviews from architects, designers and travellers who joined our guided architecture tours worldwide — rated 4.9 on Google.",
      },
      { property: "og:url", content: REVIEWS_URL },
    ],
    links: [{ rel: "canonical", href: REVIEWS_URL }],
  }),
  component: Page,
});

const DEFAULT_REVIEWS = [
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

function ReviewCard({ r }: { r: any }) {
  return (
    <div className="border-2 border-ink bg-paper p-6 md:p-8 min-h-[360px] flex flex-col justify-between transition-all duration-300 hover:shadow-md font-mono">
      <div>
        <div className="flex items-center justify-between mb-6">
          <StarRating />
          <span className="text-[11px] font-bold text-graphite uppercase tracking-wider">
            {r.context || "Tour"}
          </span>
        </div>
        <p className="text-xs md:text-[13px] text-ink leading-relaxed text-justify whitespace-pre-line">
          {r.body}
        </p>
      </div>
      {r.authorName && r.authorName !== "Traveller" && (
        <p className="text-center mt-4 text-[10px] uppercase tracking-wider text-graphite/70">
          — {r.authorName}
        </p>
      )}
    </div>
  );
}

function Page() {
  const { data, isLoading, isError } = useReviews();
  const apiReviews = data?.data ?? [];
  const reviews = apiReviews.length > 0 ? apiReviews : DEFAULT_REVIEWS;
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  return (
    <Layout>
      {/* Title Header (Centered) */}
      <div className="max-w-5xl mx-auto w-full px-6 md:px-12 pt-10 pb-6 font-mono">
        <span className="text-xs uppercase text-graphite/60 tracking-wider">
          · {t("reviews.eyebrow", "Reviews")}
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-ink mt-2 tracking-widest uppercase">
          {t("reviews.title", "What our travellers say")}
        </h1>
        <p className="text-xs md:text-sm text-graphite/70 mt-2 font-mono max-w-2xl leading-relaxed text-justify">
          {t(
            "reviews.intro",
            "A selection of recent reviews from our architecture tours around the world",
          )}
        </p>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <>
          {/* Slider Section (Centered) */}
          <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-2 md:gap-4 px-2 md:px-12 py-8 select-none">
            {/* Left Arrow */}
            <button
              onClick={handlePrev}
              className="text-xl md:text-2xl font-bold text-ink hover:text-coral transition-colors p-2 cursor-pointer"
              aria-label="Previous reviews"
            >
              ←
            </button>

            {/* Responsive Cards Row */}
            <div className="flex flex-row gap-6 w-full justify-center">
              {/* Card 1: always visible */}
              <div className="w-full md:w-1/2 lg:w-1/3 max-w-sm flex-1">
                <ReviewCard r={reviews[activeIndex]} />
              </div>
              {/* Card 2: visible on md and up */}
              <div className="hidden md:block w-1/2 lg:w-1/3 max-w-sm flex-1">
                <ReviewCard r={reviews[(activeIndex + 1) % reviews.length]} />
              </div>
              {/* Card 3: visible on lg and up */}
              <div className="hidden lg:block w-1/3 max-w-sm flex-1">
                <ReviewCard r={reviews[(activeIndex + 2) % reviews.length]} />
              </div>
            </div>

            {/* Right Arrow */}
            <button
              onClick={handleNext}
              className="text-xl md:text-2xl font-bold text-ink hover:text-coral transition-colors p-2 cursor-pointer"
              aria-label="Next reviews"
            >
              →
            </button>
          </div>

          {/* Bottom Banner */}
          <div className="bg-ink text-paper py-12 px-6 md:px-12 border-t-2 border-ink font-mono mt-8">
            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left Column - Guarantee */}
              <div className="md:col-span-4 flex flex-col gap-4">
                <h2 className="text-sm md:text-base font-extrabold tracking-wider text-white uppercase">
                  Our quality guarantee based on your feedback
                </h2>
                <ul className="flex flex-col gap-2 text-xs md:text-sm text-paper/85">
                  <li className="flex items-center gap-2">
                    <span>·</span> Continuous itinerary improvement
                  </li>
                  <li className="flex items-center gap-2">
                    <span>·</span> Specialized guides
                  </li>
                  <li className="flex items-center gap-2">
                    <span>·</span> Tailor-Made experiences
                  </li>
                  <li className="flex items-center gap-2">
                    <span>·</span> Expert local knowledge
                  </li>
                </ul>
              </div>

              {/* Middle Column - Google Rating */}
              <div className="md:col-span-4 flex flex-col items-center justify-center p-6 border-2 border-paper/20 bg-paper/5 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <img
                    src={googleMapImg}
                    alt="Google Maps"
                    className="w-6 h-6 object-contain flex-shrink-0"
                  />
                  <span className="text-xs font-bold tracking-widest text-white uppercase">
                    Google Reviews
                  </span>
                </div>

                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-5xl md:text-6xl font-extrabold text-white tracking-tighter">
                    4.9
                  </span>
                  <span className="text-xs text-paper/60 uppercase tracking-widest">/ 5.0</span>
                </div>

                <div className="flex justify-center gap-1 my-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-[#FBBC04] fill-current" viewBox="0 0 24 24">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  ))}
                </div>

                <span className="text-[11px] uppercase tracking-wider text-paper/75">
                  Verified Traveller Rating
                </span>
              </div>

              {/* Right Column - Google Info Text */}
              <div className="md:col-span-4 text-xs md:text-sm text-paper/85 leading-relaxed text-justify">
                Verified customer feedback available on our Google profile. Check our verified
                reviews to see what architects and travellers say about Artchitectours.
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
