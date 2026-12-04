import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import { useState, useEffect, useMemo, type ReactNode } from "react";
import { Layout } from "@/components/site/Layout";
import { SectionHeader, LoadingState, ErrorState } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { Reveal } from "@/components/site/Reveal";
import { TourCard } from "@/components/site/TourCard";
import { TourBookingModal } from "@/components/site/TourBookingModal";
import { ExclusiveToursInfo } from "@/components/site/ExclusiveToursInfo";
import { BlogCard } from "@/components/site/BlogCard";
import {
  cityPostsQueryOptions,
  useCityPosts,
  destinationsQueryOptions,
  tourQueryOptions,
  toursQueryOptions,
  useTour,
  useTours,
} from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n";
import {
  breadcrumbJsonLd,
  buildHead,
  graphJsonLd,
  notFoundHead,
  touristTripJsonLd,
} from "@/lib/seo";
import { decodeEntities, sanitizeHtml } from "@/lib/content/html-sanitize";
import { track } from "@/lib/analytics";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";
import { DEFAULT_LOCALE, languageForLocale } from "@/lib/locale";
// Aliased: TourDetail has its own `isSameCity` flag (other tours in the same city).
import { isSameCity as isSameCityName } from "@/lib/search/cities";
import { Camera, Globe } from "lucide-react";

// Static highlights map for primary tours matching DB slugs
const TOUR_HIGHLIGHTS: Record<string, string[]> = {
  "kyoto---discovering-higashiyama-16013": [
    "Kiyomizu-dera Temple",
    "Nene-no-Michi",
    "Kodai-ji Temple",
    "Chion-in Temple",
    "Shoren-in Temple",
  ],
  "barcelona---21st-century-urbanism-spaces-for-people-18209": [
    "Glòries Square",
    "Diagonal Mar Park",
    "Forum Building",
    "Media-TIC Building",
    "Superblock Poblenou",
  ],
  "lyon---confluence-phase-2---wwf-zero-carbon-11178": [
    "La Confluence District",
    "Lyon Confluence Shopping Center",
    "Le Monolithe",
    "Euronews Headquarters",
    "Pavillon Orange",
  ],
  "brasilia---axis-and-monumental-modernism-10642": [
    "Cathedral of Brasília",
    "National Congress",
    "Palácio do Planalto",
    "Television Tower",
    "Santuário Dom Bosco",
  ],
  "tokyo---sejima-route-a-journey-through-transparent-tokyo-19526": [
    "Shibaura House",
    "Sumida Hokusai Museum",
    "Christian Dior Omotesando",
    "Asakusa Tourist Information Center",
    "Tokyo Skytree",
  ],
};

function getTourHighlights(slug: string, city: string, paragraphs: string[]): string[] {
  if (TOUR_HIGHLIGHTS[slug]) {
    return TOUR_HIGHLIGHTS[slug];
  }
  // Fallback keyword parser
  const keywords = [
    "temple",
    "shrine",
    "building",
    "museum",
    "square",
    "street",
    "park",
    "house",
    "center",
    "cathedral",
    "palace",
    "tower",
  ];
  const highlightsSet = new Set<string>();
  const sentences = paragraphs.join(" ").split(/[.!?]/);
  for (const sentence of sentences) {
    for (const word of keywords) {
      const regex = new RegExp(`\\b([A-Z][a-zA-Z-]*\\s+(?:[a-zA-Z-]+\\s+)*${word})\\b`, "i");
      const match = sentence.match(regex);
      if (match && match[1]) {
        const phrase = match[1].trim();
        if (phrase.split(" ").every((w) => w[0] === w[0]?.toUpperCase())) {
          highlightsSet.add(phrase);
        }
      }
    }
  }
  const extracted = Array.from(highlightsSet).slice(0, 5);
  if (extracted.length >= 3) {
    return extracted;
  }

  // Hardcoded defaults per city
  const cityDefaults: Record<string, string[]> = {
    Madrid: ["Plaza Mayor", "Prado Museum", "Royal Palace", "Gran Vía", "Retiro Park"],
    Barcelona: ["Sagrada Família", "Park Güell", "Casa Batlló", "La Pedrera", "Gothic Quarter"],
    Paris: [
      "Eiffel Tower",
      "Louvre Museum",
      "Notre-Dame Cathedral",
      "Champs-Élysées",
      "Arc de Triomphe",
    ],
    London: ["Tower Bridge", "British Museum", "London Eye", "Big Ben", "Buckingham Palace"],
    Rome: ["Colosseum", "Vatican Museums", "Trevi Fountain", "Pantheon", "Roman Forum"],
    "New York": [
      "Central Park",
      "Empire State Building",
      "Statue of Liberty",
      "Times Square",
      "Metropolitan Museum",
    ],
    Tokyo: ["Senso-ji Temple", "Shibuya Crossing", "Tokyo Tower", "Meiji Shrine", "Shinjuku Gyoen"],
    Kyoto: [
      "Kinkaku-ji Temple",
      "Fushimi Inari Shrine",
      "Kiyomizu-dera Temple",
      "Arashiyama Bamboo Grove",
      "Gion District",
    ],
  };
  return (
    cityDefaults[city] || [
      `Discover ${city}`,
      "Local Architecture Landmarks",
      "Guided Route Itinerary",
    ]
  );
}
interface ParsedDescription {
  parsed: boolean;
  meta: {
    languages: string | null;
    customizable: string | null;
    groupSize: string | null;
    duration: string | null;
  } | null;
  paragraphs: string[];
}

function cleanTourDescription(title: string, description: string, cityName: string): string {
  if (!description) return "";

  let body = description.trim();

  // 1. Strip title prefix if present
  // Normalize title to lowercase alphanumeric
  const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/g, "");

  // We'll search if the description starts with the title (allowing minor variations)
  // Let's build a normalized prefix of the description
  let descNorm = "";
  let descIndex = 0;
  while (descIndex < body.length && descNorm.length < cleanTitle.length) {
    const char = body[descIndex].toLowerCase();
    if (/[a-z0-9]/.test(char)) {
      descNorm += char;
    }
    descIndex++;
  }

  // If they match, we can slice the description from descIndex onwards
  if (descNorm === cleanTitle) {
    body = body.substring(descIndex).trim();
  } else {
    // Fallback A: check if it starts with "City - " or "City : " followed by some text up to a capitalized word
    const cityPrefixPattern = new RegExp(`^${cityName}\\s*[-:]\\s*`, "i");
    if (cityPrefixPattern.test(body)) {
      // Strip the city prefix
      const withoutCity = body.replace(cityPrefixPattern, "").trim();
      // Find the first capitalized word that starts a sentence (i.e. after some lowercase words)
      const match = withoutCity.match(/\s+([A-Z][a-z]+)\b/);
      if (match && match.index !== undefined) {
        body = withoutCity.substring(match.index).trim();
      }
    } else {
      // Fallback B: Check if there is a repeating city name in the prefix (tagline with city name in it)
      // e.g. "Towers in transformation: Vancouver's contemporary skyline Vancouver's..."
      const escapedCity = cityName.replace(/[/\-\\^$*+?.()|[\]{}]/g, "\\$&");
      const repeatCityRegex = new RegExp(
        `^(.*?\\b${escapedCity}['’]s?\\b.*?)\\s+(\\b${escapedCity}['’]s?\\b)`,
        "i",
      );
      const match = body.match(repeatCityRegex);
      if (match) {
        const prefix = match[1].trim();
        // Check word overlap with title
        const titleWords: string[] = title.toLowerCase().match(/\b[a-z0-9]+\b/g) || [];
        const prefixWords: string[] = prefix.toLowerCase().match(/\b[a-z0-9]+\b/g) || [];
        if (prefixWords.length > 0) {
          let matchCount = 0;
          for (const w of prefixWords) {
            if (
              titleWords.includes(w) ||
              titleWords.some((tw) => tw.includes(w) || w.includes(tw))
            ) {
              matchCount++;
            }
          }
          const ratio = matchCount / prefixWords.length;
          if (ratio >= 0.7) {
            body = body.substring(match[1].length).trim();
          }
        }
      }
    }
  }

  // 2. Strip base64 encoded blobs (e.g. FareHarbor buttons, WordPress migration artifacts)
  body = body.replace(/(?:PGN|PGR|Cjx|PGE|PHN)[a-zA-Z0-9+/=]{20,}/g, "");
  body = body.replace(/[A-Za-z0-9+/=]{50,}/g, "");

  // 3. Strip trailing scraper footers & boilerplate sections
  body = body.replace(
    /(?:Other\s+tours\s+in\s+[^\.\n]+|Other\s+tours|Tours\s+in\s+[^\.\n]+|Ask\s+us\s+about\s+tours\s+in\s+[^\.\n]+)[\s\S]*$/i,
    "",
  );
  body = body.replace(/Comments\s+from\s+our\s+clients[\s\S]*$/i, "");
  body = body.replace(/Leave\s+your\s+feedback[\s\S]*$/i, "");
  body = body.replace(/Trustpilot[\s\S]*$/i, "");
  body = body.replace(/Our\s+last\s+posts\s+on\s+our[\s\S]*$/i, "");
  body = body.replace(/Clients\s+and\s+collaborators\s+in[\s\S]*$/i, "");
  body = body.replace(/BOOK\s+NOW[\s\S]*$/i, "");

  // 4. Strip residual embed tags if any
  body = body.replace(/<script[\s\S]*?<\/script>/gi, "");
  body = body.replace(/<style[\s\S]*?<\/style>/gi, "");
  body = body.replace(/<center>[\s\S]*?<\/center>/gi, "");

  return body.trim();
}

function splitTourBodyIntoParagraphs(body: string): string[] {
  if (!body) return [];

  let initialParagraphs: string[] = [];

  // If the body already contains newlines, keep them
  if (body.includes("\n")) {
    initialParagraphs = body
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  } else {
    // Split into sentences using a regex that matches period/exclamation/question mark followed by space
    const sentences = body
      .split(/(?<=[.!?])\s+(?=[A-Z\u00C0-\u017F¿¡])/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sentences.length <= 2) {
      initialParagraphs.push(body);
    } else if (sentences.length === 3) {
      initialParagraphs.push(sentences[0]);
      initialParagraphs.push(sentences[1]);
      initialParagraphs.push(sentences[2]);
    } else if (sentences.length === 4) {
      initialParagraphs.push(sentences[0]);
      initialParagraphs.push(sentences[1] + " " + sentences[2]);
      initialParagraphs.push(sentences[3]);
    } else if (sentences.length >= 5 && sentences.length <= 7) {
      initialParagraphs.push(sentences.slice(0, 2).join(" "));
      initialParagraphs.push(sentences.slice(2, sentences.length - 1).join(" "));
      initialParagraphs.push(sentences[sentences.length - 1]);
    } else {
      initialParagraphs.push(sentences.slice(0, 3).join(" "));
      initialParagraphs.push(sentences.slice(3, sentences.length - 1).join(" "));
      initialParagraphs.push(sentences[sentences.length - 1]);
    }
  }

  // Now, split any paragraph that contains photo credits (marked by camera emojis or HTML entities)
  const finalParagraphs: string[] = [];
  for (const para of initialParagraphs) {
    if (
      para.includes("📷") ||
      para.includes("📸") ||
      /&#x1f4f[78];/i.test(para) ||
      /&#12824[78];/.test(para)
    ) {
      const splitParts = para.split(/(?=[📷📸]|&#x1f4f[78];|&#12824[78];)/i);
      for (const part of splitParts) {
        const trimmed = part.trim();
        if (trimmed) {
          finalParagraphs.push(trimmed);
        }
      }
    } else {
      finalParagraphs.push(para);
    }
  }

  return finalParagraphs;
}

/**
 * SEO-03: legacy descriptions are never injected raw. HTML paragraphs go
 * through the allow-list sanitiser; plain text is rendered as text.
 */
const PHOTO_CREDIT_MARKER = /^(?:📷|📸|&#x1f4f[78];|&#12824[78];)\s*/iu;

function renderTourParagraph(para: string, key: string): ReactNode {
  const trimmed = para.trim();
  if (!trimmed) return null;
  // Photo credits come from legacy content prefixed with a camera emoji; show an icon instead.
  const credit = PHOTO_CREDIT_MARKER.exec(trimmed);
  if (credit) {
    const inner = renderTourParagraph(trimmed.slice(credit[0].length), `${key}-credit`);
    if (!inner) return null;
    return (
      <div key={key} className="flex items-start gap-2">
        <Camera className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0">{inner}</div>
      </div>
    );
  }
  if (/<[a-z/][\s\S]*>/i.test(trimmed)) {
    const html = sanitizeHtml(trimmed);
    if (!html) return null;
    return <div key={key} className="article-body" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <p key={key}>{decodeEntities(trimmed)}</p>;
}

function parseTourDescription(rawText: string, title: string, cityName: string): ParsedDescription {
  if (!rawText) return { parsed: false, meta: null, paragraphs: [] };

  const hasHtml = /<[a-z/][\s\S]*>/i.test(rawText);
  if (hasHtml) {
    return {
      parsed: true,
      meta: null,
      paragraphs: [rawText],
    };
  }

  const langRegex =
    /Languages\s+available:\s*([^\n\r]+?)(?=\s*(?:Customizable|Max\.|recommended|Duration:|DESCRIPTION -|$))/i;
  const customRegex =
    /Customizable\s+tour:\s*([^\n\r]+?)(?=\s*(?:Languages|Max\.|recommended|Duration:|DESCRIPTION -|$))/i;
  const groupRegex =
    /(?:Max\.\s+)?recommended\s+group\s+size\s+per\s+guide:\s*([^\n\r]+?)(?=\s*(?:Languages|Customizable|Duration:|DESCRIPTION -|$))/i;
  // Some migrated tours store group size as separate "Minimum group size" /
  // "Maximum group size" lines instead of the "recommended ... per guide" phrasing.
  const minGroupRegex =
    /Minimum\s+group\s+size:\s*([^\n\r]+?)(?=\s*(?:Maximum\s+group\s+size|Languages|Customizable|Duration:|DESCRIPTION -|$))/i;
  const maxGroupRegex =
    /Maximum\s+group\s+size:\s*([^\n\r]+?)(?=\s*(?:Languages|Customizable|Duration:|DESCRIPTION -|$))/i;
  const durationRegex =
    /Duration:\s*([^\n\r]+?)(?=\s*(?:Languages|Customizable|Max\.|recommended|DESCRIPTION -|$))/i;
  const descRegex = /DESCRIPTION\s*-\s*([\s\S]+)$/i;

  const langMatch = rawText.match(langRegex);
  const customMatch = rawText.match(customRegex);
  const groupMatch = rawText.match(groupRegex);
  const minGroupMatch = rawText.match(minGroupRegex);
  const maxGroupMatch = rawText.match(maxGroupRegex);
  const durationMatch = rawText.match(durationRegex);
  const descMatch = rawText.match(descRegex);

  let mainText = rawText;
  let parsed = false;

  if (descMatch) {
    mainText = descMatch[1].trim();
    parsed = true;
  }

  const meta = {
    languages: langMatch ? langMatch[1].trim() : null,
    customizable: customMatch ? customMatch[1].trim() : null,
    groupSize: groupMatch
      ? groupMatch[1].trim()
      : minGroupMatch || maxGroupMatch
        ? [minGroupMatch?.[1]?.trim(), maxGroupMatch?.[1]?.trim()].filter(Boolean).join("–")
        : null,
    duration: durationMatch ? durationMatch[1].trim() : null,
  };

  if (langMatch || customMatch || groupMatch || durationMatch) {
    parsed = true;
  }

  const cleanedBody = cleanTourDescription(title, mainText, cityName);
  const paragraphs = splitTourBodyIntoParagraphs(cleanedBody);

  return {
    parsed,
    meta,
    paragraphs,
  };
}

export const Route = createFileRoute("/tour/$slug")({
  loader: async ({ params, context }) => {
    const { queryClient } = context;
    const language = languageForLocale(context.locale ?? DEFAULT_LOCALE);
    let tour;
    try {
      tour = await queryClient.ensureQueryData(tourQueryOptions(params.slug, language));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) throw notFound();
      throw err;
    }
    // SEO-16: resolve the city entity (breadcrumb/back-link to the destination
    // page) and the sibling itineraries on the server so they are in the HTML.
    // Client feedback 5.3: the city is the tour's linked Tours destination
    // (destinationSlug); without a link, the destination whose name is exactly
    // the tour's city (accents/case/local names) — never just the first search
    // result. No match = no city (and no city-based related posts).
    const [linkedDestinations, cityDestinations] = await Promise.all([
      tour.destinationSlug
        ? queryClient
            .ensureQueryData(
              destinationsQueryOptions(
                { slugs: tour.destinationSlug, destination_type: "tours" },
                language,
              ),
            )
            .catch(() => null)
        : null,
      tour.city
        ? queryClient
            .ensureQueryData(
              destinationsQueryOptions(
                { q: tour.city, destination_type: "tours", limit: 10 },
                language,
              ),
            )
            .catch(() => null)
        : null,
      queryClient
        .ensureQueryData(toursQueryOptions({ city: tour.city }, language))
        .catch(() => null),
    ]);
    const cityDestination =
      linkedDestinations?.data[0] ??
      cityDestinations?.data.find((d) => isSameCityName(d.name, tour.city)) ??
      null;
    // §5.3: blog posts tagged with the tour's city (Admin → Blog Posts → City tags).
    if (cityDestination) {
      await queryClient
        .ensureQueryData(cityPostsQueryOptions({ citySlug: cityDestination.slug, limit: 3 }))
        .catch(() => null);
    }
    return { tour, cityDestination };
  },
  head: ({ loaderData }) => {
    if (!loaderData || !loaderData.tour) return notFoundHead("Tour not found");
    const { tour, cityDestination } = loaderData;
    const rawDesc = tour.description[0] || "";
    const parsedDesc = parseTourDescription(rawDesc, tour.title, tour.city);
    const firstParagraph = parsedDesc.paragraphs[0] || "";
    const cleanDescription = decodeEntities(firstParagraph.replace(/<[^>]*>/g, ""))
      .replace(/\s+/g, " ")
      .trim();
    const description = tour.seo_description || cleanDescription;
    const path = `/tour/${tour.slug}`;
    const languages =
      typeof tour.languages === "string"
        ? tour.languages
            .split(/[,/]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    return buildHead({
      title: tour.seo_title || `${tour.title} — Artchitectours`,
      rawTitle: true,
      description,
      path,
      image: tour.heroImage,
      imageAlt: tour.title,
      keywords: tour.seo_keywords || undefined,
      jsonLd: graphJsonLd([
        touristTripJsonLd({
          path,
          name: tour.title,
          description,
          image: tour.heroImage,
          city: tour.city,
          country: cityDestination?.country,
          languages,
        }),
        breadcrumbJsonLd([
          { name: "Destinations", path: "/destinations" },
          ...(tour.city
            ? [
                {
                  name: tour.city,
                  path: cityDestination ? `/destinations/${cityDestination.slug}` : undefined,
                },
              ]
            : []),
          { name: tour.title },
        ]),
      ]),
    });
  },
  component: TourDetail,
  errorComponent: ({ error }) => (
    <Layout>
      <div className="p-10 text-sm">{error instanceof Error ? error.message : String(error)}</div>
    </Layout>
  ),
  notFoundComponent: function TourNotFound() {
    const { t } = useLanguage();
    return (
      <Layout>
        <div className="p-10 font-mono">
          <h1 className="text-2xl font-bold uppercase">{t("tours.not_found", "Tour not found")}</h1>
          <Link to="/tours" className="underline mt-4 inline-block font-bold">
            ← {t("tours.back_to_tours", "Back to tours")}
          </Link>
        </div>
      </Layout>
    );
  },
});

function TourDetail() {
  const { t, language } = useLanguage();
  const { slug } = Route.useParams();
  const { data: tour, isLoading } = useTour(slug, language);
  // SEO title/description now come from the route head() (server-rendered); the
  // city entity resolved in the loader powers the destination → city → itinerary breadcrumb.
  const { cityDestination } = Route.useLoaderData();

  // Fetch other tours available in the same city
  const cityToursQuery = useTours({ city: tour?.city }, { enabled: Boolean(tour?.city) }, language);

  // Fallback to catalogue tours if no other tours in this city exist
  const allToursQuery = useTours({ limit: 20 }, { enabled: !isLoading && Boolean(tour) }, language);

  const otherCityTours = useMemo(() => {
    if (!tour) return [];
    const list = cityToursQuery.data?.data ?? [];
    return list.filter((t) => t.slug !== tour.slug);
  }, [cityToursQuery.data, tour]);

  const fallbackTours = useMemo(() => {
    if (!tour) return [];
    const list = allToursQuery.data?.data ?? [];
    return list.filter((t) => t.slug !== tour.slug).slice(0, 4);
  }, [allToursQuery.data, tour]);

  const displayedOtherTours = otherCityTours.length > 0 ? otherCityTours : fallbackTours;
  const cityPostsQuery = useCityPosts({ citySlug: cityDestination?.slug, limit: 3 });
  const cityPosts = cityPostsQuery.data?.data ?? [];
  const isSameCity = otherCityTours.length > 0;

  const breadcrumbs = useMemo(() => {
    if (!tour) return [];
    return [
      {
        label: t("nav.destinations", "Destinations"),
        to: "/destinations",
      },
      // Country → City → Tour (§8.3)
      ...(cityDestination?.country
        ? [
            {
              label: cityDestination.country,
              to: "/destinations",
              search: { country: cityDestination.country },
            },
          ]
        : []),
      ...(tour.city
        ? [
            cityDestination
              ? {
                  label: cityDestination.name,
                  to: "/destinations/$slug",
                  params: { slug: cityDestination.slug },
                }
              : {
                  label: tour.city,
                  to: "/tours-display",
                  search: { city: tour.city },
                },
          ]
        : []),
      {
        label: tour.title,
      },
    ];
  }, [tour, cityDestination, t]);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Carousel state definitions
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const carouselImages = tour
    ? Array.from(new Set([tour.heroImage, ...(tour.gallery ?? [])])).filter(Boolean)
    : [];

  useEffect(() => {
    if (carouselImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const navigate = useNavigate();

  // SEO-21: view_tour once per tour page.
  useEffect(() => {
    if (!tour) return;
    track("view_tour", { tour: tour.slug, city: tour.city, bookable: tour.is_bookable !== false });
  }, [tour?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleActionClick = () => {
    if (!tour) return;
    track("cta_click", {
      cta: tour.is_bookable === false ? "request_quote" : "book_tour",
      tour: tour.slug,
    });
    if (tour.is_bookable === false) {
      navigate({
        to: "/contact",
        search: {
          tour: tour.title,
          city: tour.city,
        },
      });
    } else {
      setIsBookingModalOpen(true);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center p-10">
          <LoadingState label={t("tours.loading_details", "Loading tour details...")} />
        </div>
      </Layout>
    );
  }

  if (!tour) {
    return (
      <Layout>
        <div className="p-10 border-b-2 border-ink">
          <h1 className="text-2xl font-bold uppercase">{t("tours.not_found", "Tour not found")}</h1>
          <Link to="/tours" className="underline mt-4 inline-block font-mono">
            ← {t("tours.back_to_tours", "Back to all tours")}
          </Link>
        </div>
      </Layout>
    );
  }

  const rawDesc = tour.description[0] || "";
  const parsedDesc = parseTourDescription(rawDesc, tour.title, tour.city);

  return (
    <Layout breadcrumbs={breadcrumbs} backFallback="/tours-display">
      {/* Top Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        {/* Left Side: Hero Image Carousel */}
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden group/carousel">
          <LightboxTrigger
            src={carouselImages[currentImageIndex]}
            alt={tour.title}
            caption={tour.city}
          >
            <div className="absolute inset-0 w-full h-full">
              {/* SEO-12: only the visible slide (and the next one, lazily) is loaded — the
                  previous version fetched every full-size gallery original on page load. */}
              {carouselImages.map((img, idx) => {
                const isCurrent = idx === currentImageIndex;
                const isNext = idx === (currentImageIndex + 1) % carouselImages.length;
                if (!isCurrent && !isNext) return null;
                return (
                  <img
                    key={img}
                    src={optimizedSrc(img, 1200)}
                    srcSet={srcSetFor(img, [640, 960, 1200, 1600])}
                    sizes={SIZES.half}
                    alt={`${tour.title} — slide ${idx + 1}`}
                    width={1200}
                    height={900}
                    fetchPriority={idx === 0 ? "high" : "auto"}
                    loading={isCurrent ? "eager" : "lazy"}
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                      isCurrent ? "opacity-100 z-10" : "opacity-0 z-0"
                    }`}
                  />
                );
              })}
            </div>
          </LightboxTrigger>

          {/* Left Arrow Button */}
          {carouselImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImageIndex((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1));
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-ink/30 hover:bg-ink/60 text-white font-bold p-2 text-sm transition-colors cursor-pointer rounded-full opacity-0 group-hover/carousel:opacity-100 select-none flex items-center justify-center w-8 h-8"
              aria-label="Previous slide"
            >
              ←
            </button>
          )}

          {/* Right Arrow Button */}
          {carouselImages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-ink/30 hover:bg-ink/60 text-white font-bold p-2 text-sm transition-colors cursor-pointer rounded-full opacity-0 group-hover/carousel:opacity-100 select-none flex items-center justify-center w-8 h-8"
              aria-label="Next slide"
            >
              →
            </button>
          )}

          {/* Bottom Dots Navigation */}
          {carouselImages.length > 1 && (
            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-1"
              role="group"
              aria-label="Choose slide"
            >
              {carouselImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(idx);
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === currentImageIndex ? "true" : undefined}
                  /* 24×24 target (WCAG 2.2 AA) around a small visual dot */
                  className="w-6 h-6 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={`block w-2 h-2 rounded-full transition-all ${
                      idx === currentImageIndex
                        ? "bg-white scale-125"
                        : "bg-white/60 hover:bg-white/90"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Title and Specifications (Duration, Group size, Customizable) */}
        <div className="bg-[#383838] text-paper p-8 md:p-12 flex flex-col justify-center min-h-[420px] lg:min-h-full">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {tour.city}</p>
          <h1 className="mt-4 uppercase font-bold text-3xl md:text-4xl lg:text-[40px] leading-[1.0]">
            {tour.title}
          </h1>

          {/* Three specifications boxes in a row matching the reference image */}
          <div className="mt-8 flex flex-row gap-4">
            {/* Box 1: Duration */}
            <div className="flex-1 border border-paper/20 rounded-sm p-4 text-center bg-paper/5 flex flex-col justify-center min-h-[90px]">
              <span className="text-[10px] uppercase tracking-widest opacity-90 font-mono">
                {t("tours.duration", "Duration")}
              </span>
              <span className="mt-2 font-mono font-bold text-sm">
                {tour.duration
                  ? tour.duration
                  : tour.duration_days && tour.duration_days > 1
                    ? `${tour.duration_days} ${tour.duration_days !== 1 ? t("common.days", "Days") : t("common.day", "Day")}`
                    : parsedDesc.meta?.duration
                      ? parsedDesc.meta.duration.toLowerCase().includes("4 hour")
                        ? "4h"
                        : parsedDesc.meta.duration
                      : "4h"}
              </span>
            </div>

            {/* Box 2: Group size */}
            <div className="flex-1 border border-paper/20 rounded-sm p-4 text-center bg-paper/5 flex flex-col justify-center min-h-[90px]">
              <span className="text-[10px] uppercase tracking-widest opacity-90 font-mono">
                {t("tours.group_size", "Group size")}
              </span>
              <span className="mt-2 font-mono font-bold text-sm">
                {tour.min_pax || tour.max_pax
                  ? tour.min_pax && tour.max_pax
                    ? `${tour.min_pax}–${tour.max_pax}`
                    : `${tour.min_pax || tour.max_pax}`
                  : parsedDesc.meta?.groupSize
                    ? parsedDesc.meta.groupSize
                    : "1–25"}
              </span>
            </div>

            {/* Box 3: Customizable */}
            <div className="flex-1 border border-paper/20 rounded-sm p-4 text-center bg-paper/5 flex flex-col justify-center min-h-[90px]">
              <span className="text-[10px] uppercase tracking-widest opacity-90 font-mono">
                {t("tours.customizable", "Customizable")}
              </span>
              <span className="mt-2 font-mono font-bold text-sm">
                {tour.customizable !== undefined && tour.customizable !== null
                  ? tour.customizable
                    ? t("common.yes", "Yes")
                    : t("common.no", "No")
                  : parsedDesc.meta?.customizable
                    ? parsedDesc.meta.customizable.toLowerCase() === "yes" ||
                      parsedDesc.meta.customizable.toLowerCase() === "tour"
                      ? t("common.yes", "Yes")
                      : parsedDesc.meta.customizable
                    : t("common.yes", "Yes")}
              </span>
            </div>
          </div>

          {/* Languages Available below Duration, Group size, and Customizable */}
          <div className="mt-4 border border-paper/20 rounded-sm p-3.5 bg-paper/5 flex items-center gap-3">
            <Globe className="w-4 h-4 text-[#FF6B5A] shrink-0" />
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 font-mono text-xs">
              <span className="text-[10px] uppercase tracking-widest opacity-90 font-mono font-bold">
                {t("tours.languages_available", "Languages Available")}:
              </span>
              <span className="font-bold text-sm text-paper">
                {tour.languages ||
                  parsedDesc.meta?.languages ||
                  "English, Spanish (others on request)"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description Section Header */}
      <SectionHeader title={t("tours.description", "Description")} />

      {/* Description Body Grid Layout */}
      <Reveal
        as="div"
        className="border-b-2 border-ink px-6 md:px-12 py-10 md:py-14 bg-paper text-ink"
      >
        <div className="grid grid-cols-1 md:grid-cols-10 gap-8 md:gap-12">
          {/* Left Column (70%): Description paragraphs */}
          <div className="md:col-span-7 tour-description-content space-y-6 text-sm md:text-base leading-relaxed text-graphite text-justify">
            <style
              dangerouslySetInnerHTML={{
                __html: `
              .tour-description-content, .tour-description-content *:not(a) {
                color: var(--graphite) !important;
                background-color: transparent !important;
                text-align: justify !important;
                text-align-last: left !important;
              }
              .tour-description-content a {
                color: var(--coral) !important;
              }
            `,
              }}
            />
            {(parsedDesc.paragraphs.length > 0
              ? [...parsedDesc.paragraphs, ...tour.description.slice(1)]
              : tour.description
            ).map((para, i) => renderTourParagraph(para, `para-${i}`))}
          </div>

          {/* Right Column (30%): Highlights List */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-mono font-bold text-xs uppercase tracking-wider text-ink border-b border-ink/10 pb-2">
              {t("tours.tour_highlights", "Tour Highlights")}
            </h3>
            <ul className="space-y-2 text-sm text-graphite leading-relaxed">
              {(Array.isArray(tour.highlights) && tour.highlights.length > 0
                ? tour.highlights
                : getTourHighlights(tour.slug, tour.city, parsedDesc.paragraphs)
              ).map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#FF6B5A] font-bold select-none">·</span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      {/* Exclusive & Private Tours info — same content as the Contact page */}
      <div className="border-b-2 border-ink bg-graphite text-paper px-6 md:px-12 py-8 md:py-10">
        <div className="max-w-3xl mx-auto w-full flex flex-col gap-4">
          <ExclusiveToursInfo />
          {/* §8.1: "More info" → "Contact us", prefilled with the city and the tour */}
          <Link
            to="/contact"
            search={{ city: tour.city, tour: tour.title }}
            className="self-center inline-flex items-center gap-2 bg-coral text-ink border-2 border-ink px-6 py-3 text-xs md:text-sm font-bold uppercase tracking-wider hover:brightness-95 active:scale-95 transition-all"
          >
            {t("common.contact_us", "Contact us")} →
          </Link>
        </div>
      </div>

      {/* §5.3: recommended articles for this tour's city */}
      {cityPosts.length > 0 && (
        <section aria-labelledby="tour-articles-heading" className="border-b-2 border-ink">
          <div className="bg-ink text-paper px-6 md:px-12 py-3.5 border-b-2 border-ink flex items-center justify-between gap-2 uppercase font-bold text-sm tracking-wider">
            <h2 id="tour-articles-heading" className="flex items-center gap-2">
              <span className="text-coral">·</span>
              {t("tours.related_articles", "Recommended articles about {city}").replace(
                "{city}",
                tour.city,
              )}
            </h2>
            <Link
              to="/blog"
              className="text-xs normal-case font-normal hover:text-coral transition-colors underline underline-offset-4"
            >
              {t("blog.all_articles", "All articles")} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {cityPosts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Other Tours in the Same City Section */}
      <section className="border-t-2 border-ink bg-paper">
        <div className="bg-ink text-paper px-6 md:px-12 py-3.5 border-b-2 border-ink flex flex-col sm:flex-row sm:items-center justify-between gap-2 uppercase font-bold text-sm tracking-wider">
          <div className="flex items-center gap-2">
            <span className="text-[#FF6B5A]">·</span>
            <h2>
              {isSameCity
                ? `${t("breadcrumbs.other_tours_in", "Other tours in")} ${tour.city}`
                : t("breadcrumbs.more_tours", "More architecture tours")}
            </h2>
          </div>
          {tour.city && (
            <Link
              to="/tours-display"
              search={{ city: tour.city }}
              className="text-xs normal-case font-normal hover:text-[#FF6B5A] transition-colors underline underline-offset-4"
            >
              {t("breadcrumbs.see_all_city", "See all tours in")} {tour.city} →
            </Link>
          )}
        </div>

        {cityToursQuery.isLoading ? (
          <div className="py-12">
            <LoadingState />
          </div>
        ) : displayedOtherTours.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-b-2 border-ink">
            {displayedOtherTours.map((t, i) => (
              <Reveal key={t.slug} delay={(i % 4) * 60}>
                <TourCard tour={t} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="p-8 md:p-12 text-center text-graphite font-mono text-sm border-b-2 border-ink">
            {t(
              "breadcrumbs.no_other_tours_city",
              "No other tours currently scheduled in this city. Explore other architecture destinations below.",
            )}
          </div>
        )}
      </section>

      {/* Floating Action Button for Tour Booking Modal */}
      <div data-floating-cta className="fixed bottom-[66px] right-6 md:bottom-[84px] md:right-8 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
        <button
          onClick={handleActionClick}
          className="font-mono font-extrabold text-sm md:text-base uppercase tracking-widest py-4 px-8 rounded-[8px] hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-200 block shadow-2xl cursor-pointer bg-coral text-coral-foreground border-2 border-ink"
        >
          {tour.is_bookable === false
            ? t("tours.request_tour_email", "Request a quote")
            : t("tours.book_this_tour", "Book this tour")}
        </button>
      </div>

      {/* Tour Booking Modal Component */}
      <TourBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        tour={tour}
      />
    </Layout>
  );
}
