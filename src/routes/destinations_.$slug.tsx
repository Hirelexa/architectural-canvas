import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { LoadingState, ErrorState } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { DestinationCard, getDestinationImageUrl } from "@/components/site/DestinationCard";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
import {
  destinationQueryOptions,
  useDestination,
  useDestinations,
  useTours,
} from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n";

function parseDestinationDescription(name: string, description: string) {
  if (!description) return { tagline: "", body: "" };

  let cleanedDesc = description.trim();
  const hasHtml = /<[a-z/][\s\S]*>/i.test(cleanedDesc);
  if (hasHtml) {
    return { tagline: "", body: cleanedDesc };
  }

  const escapedName = name.replace(/[/\-\\^$*+?.()|[\]{}]/g, "\\$&");

  const toursInPrefixPattern = new RegExp(`^TOURS\\s+IN\\s+${escapedName}\\s+`, "i");
  const uppercasePrefixPattern = new RegExp(`^${name.toUpperCase()}\\s+`);

  if (toursInPrefixPattern.test(cleanedDesc)) {
    cleanedDesc = cleanedDesc.replace(toursInPrefixPattern, "").trim();
  } else if (uppercasePrefixPattern.test(cleanedDesc)) {
    cleanedDesc = cleanedDesc.replace(uppercasePrefixPattern, "").trim();
  }

  const bodyStartRegex = new RegExp(
    `(?:(?:The\\s+city\\s+of\\s+)|(?:With\\s+[^\\.]+?\\s+))?${escapedName}`,
    "i",
  );
  const match = cleanedDesc.match(bodyStartRegex);

  if (match && match.index !== undefined) {
    let tagline = cleanedDesc.substring(0, match.index);
    // Strip trailing connectors like "the city of ", "city of ", "tours in "
    tagline = tagline.replace(/\b(?:the\s+)?city\s+of\s*$/i, "");
    tagline = tagline.replace(/\b(?:the\s+)?tours\s+in\s*$/i, "");
    tagline = tagline.trim();

    let body = cleanedDesc.substring(match.index).trim();

    // Clean up trailing "TOURS IN <CITY_NAME>" (case-insensitive) if present
    const toursInPattern = new RegExp(`TOURS\\s+IN\\s+${escapedName}$`, "i");
    body = body.replace(toursInPattern, "").trim();

    return { tagline, body };
  }

  return { tagline: "", body: cleanedDesc };
}

function splitBodyIntoParagraphs(body: string, cityName: string): string[] {
  if (!body) return [];

  // If the body already contains newlines, it was formatted correctly, so just return it split by newline
  if (body.includes("\n")) {
    return body
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  // Find transitional paragraph offsets
  let p2Index = -1;
  const afterMatches = [...body.matchAll(/\bAfter\b/g)];
  for (const match of afterMatches) {
    const idx = match.index;
    if (idx !== undefined && idx > 0) {
      const preceding = body.substring(0, idx).trim();
      if (preceding.endsWith(".") || preceding.endsWith("!") || preceding.endsWith("?")) {
        p2Index = idx;
        break;
      }
    }
  }

  let p3Index = -1;
  const chooseMatches = [...body.matchAll(/\bChoose\s+from\b/gi)];
  for (const match of chooseMatches) {
    const idx = match.index;
    if (idx !== undefined && idx > 0) {
      p3Index = idx;
      break;
    }
  }

  const paragraphs: string[] = [];

  if (p2Index !== -1 && p3Index !== -1 && p3Index > p2Index) {
    paragraphs.push(body.substring(0, p2Index).trim());
    paragraphs.push(body.substring(p2Index, p3Index).trim());
    paragraphs.push(body.substring(p3Index).trim());
  } else if (p3Index !== -1) {
    paragraphs.push(body.substring(0, p3Index).trim());
    paragraphs.push(body.substring(p3Index).trim());
  } else if (p2Index !== -1) {
    paragraphs.push(body.substring(0, p2Index).trim());
    paragraphs.push(body.substring(p2Index).trim());
  } else {
    // Fallback: split by sentences if it's one giant paragraph
    const sentences = body.split(/(?<=[.!?])\s+/);
    if (sentences.length > 4) {
      const firstThird = Math.ceil(sentences.length / 3);
      const secondThird = Math.ceil((sentences.length * 2) / 3);
      paragraphs.push(sentences.slice(0, firstThird).join(" "));
      paragraphs.push(sentences.slice(firstThird, secondThird).join(" "));
      paragraphs.push(sentences.slice(secondThird).join(" "));
    } else {
      paragraphs.push(body);
    }
  }

  return paragraphs;
}

export const Route = createFileRoute("/destinations_/$slug")({
  loader: async ({ params, context }) => {
    try {
      const dest = await context.queryClient.ensureQueryData(destinationQueryOptions(params.slug));
      return { dest };
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) throw notFound();
      throw err;
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData || !loaderData.dest) {
      return {
        meta: [{ title: "Destination not found" }, { name: "robots", content: "noindex" }],
      };
    }
    const { dest } = loaderData;
    const { body } = parseDestinationDescription(dest.name, dest.description);

    // Strip HTML tags from description for meta content
    const cleanDescription = (body || "")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const truncatedDesc =
      cleanDescription.slice(0, 155) + (cleanDescription.length > 155 ? "..." : "");
    const pageTitle = `${dest.name} — Architecture Tour · Artchitectours`;
    const pageUrl = `https://architectural-canvas-three.vercel.app/destinations/${dest.slug}`;

    return {
      meta: [
        { title: pageTitle },
        { name: "description", content: truncatedDesc },
        { property: "og:title", content: pageTitle },
        { property: "og:description", content: truncatedDesc },
        { property: "og:image", content: dest.image },
        { property: "og:url", content: pageUrl },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: pageTitle },
        { name: "twitter:description", content: truncatedDesc },
        { name: "twitter:image", content: dest.image },
      ],
      links: [{ rel: "canonical", href: pageUrl }],
    };
  },
  component: DestinationDetail,
  errorComponent: ({ error }) => (
    <Layout>
      <div className="p-10 text-sm">{error.message}</div>
    </Layout>
  ),
  notFoundComponent: function DestinationNotFound() {
    const { t } = useLanguage();
    return (
      <Layout>
        <div className="p-10 font-mono">
          <h1 className="text-2xl font-bold uppercase">{t("destinations.not_found", "Destination not found")}</h1>
          <Link to="/destinations" className="underline mt-4 inline-block font-bold">
            ← {t("destinations.back_to_destinations", "Back to destinations")}
          </Link>
        </div>
      </Layout>
    );
  },
});

const GUIDED_TOURS_PREVIEW_COUNT = 6;

function DestinationDetail() {
  const { t } = useLanguage();
  const { slug } = Route.useParams();
  const { data: dest } = useDestination(slug);
  const othersQuery = useDestinations({ exclude: slug, limit: 8 });
  const others = othersQuery.data?.data ?? [];

  // Fetch just one page's worth of tours for this city — `meta.total` still
  // reflects the full count so we know whether a "See all" link is needed,
  // without rendering every tour for the destination on one page.
  const toursQuery = useTours(
    { city: dest?.name, limit: GUIDED_TOURS_PREVIEW_COUNT },
    { enabled: !!dest },
  );
  const tours = toursQuery.data?.data ?? [];
  const totalToursForCity = toursQuery.data?.meta.total ?? tours.length;
  const hasMoreTours = totalToursForCity > tours.length;

  if (!dest) return null;

  const { tagline, body } = parseDestinationDescription(dest.name, dest.description);

  const renderDescription = (text: string) => {
    if (!text) return null;
    const hasHtml = /<[a-z/][\s\S]*>/i.test(text);
    if (hasHtml) {
      return <div dangerouslySetInnerHTML={{ __html: text }} />;
    }
    const paragraphs = splitBodyIntoParagraphs(text, dest.name);
    return paragraphs
      .map((para, i) => {
        const trimmed = para.trim();
        if (!trimmed) return null;
        return (
          <p key={i} className="mb-4 last:mb-0 font-normal leading-relaxed text-graphite/90">
            {trimmed}
          </p>
        );
      })
      .filter(Boolean);
  };

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.destinations", "Destinations"), to: "/destinations" },
        { label: dest.name },
      ]}
      backFallback="/destinations"
    >
      {/* Top Row: Split view with Image on Left (60%) and Title/Country on Right (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] border-b-2 border-ink lg:h-[45vh] lg:min-h-[380px]">
        {/* Left: Image (60%) */}
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger
            src={getDestinationImageUrl(dest)}
            alt={dest.name}
            caption={`${dest.name}, ${dest.country}`}
          >
            <img
              src={getDestinationImageUrl(dest)}
              alt={dest.name}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.src =
                  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
              }}
            />
          </LightboxTrigger>
        </div>
        {/* Right: Country and Title (40%) */}
        <div className="bg-graphite text-paper p-8 md:p-12 flex flex-col justify-center min-h-[250px] lg:min-h-full">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {dest.country}</p>
          <h1 className="mt-4 uppercase font-bold text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-wider">
            {dest.name}
          </h1>
          {tagline && (
            <p className="mt-4 text-sm md:text-base font-normal tracking-wide opacity-90 border-t border-paper/20 pt-3">
              {tagline}
            </p>
          )}
        </div>
      </div>

      {/* Description Header Bar */}
      <h2 className="bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm border-b-2 border-ink flex items-center">
        · Description
      </h2>

      {/* Description Content */}
      <div className="bg-paper text-ink p-8 md:p-12 border-b-2 border-ink font-mono">
        <style dangerouslySetInnerHTML={{ __html: `
          .dest-description-content, .dest-description-content *:not(a) {
            color: var(--graphite) !important;
            background-color: transparent !important;
            text-align: justify !important;
          }
          .dest-description-content a {
            color: var(--coral) !important;
          }
        `}} />
        <div className="dest-description-content prose prose-neutral max-w-none text-graphite/90 font-mono text-sm md:text-base leading-relaxed text-justify">
          {renderDescription(body)}
        </div>
        <div className="mt-8">
          <Link
            to="/contact"
            search={{ city: dest.name }}
            className="inline-flex items-center gap-1 font-mono text-sm uppercase tracking-wider text-coral hover:underline"
          >
            More info →
          </Link>
        </div>
      </div>

      <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between">
        <h2>· Guided Tours in {dest.name}</h2>
        {hasMoreTours && (
          <Link
            to="/tours-display"
            search={{ city: dest.name }}
            className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs"
          >
            See all {totalToursForCity} tours →
          </Link>
        )}
      </div>
      {toursQuery.isLoading ? (
        <LoadingState />
      ) : toursQuery.isError ? (
        <ErrorState />
      ) : tours.length === 0 ? (
        <div className="border-b-2 border-ink px-6 md:px-12 py-12 text-sm text-graphite/70">
          No scheduled departures for {dest.name} currently. You can request a custom proposal using
          the button above.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink">
            {tours.map((t, i) => (
              <Reveal key={t.slug} delay={(i % 3) * 80}>
                <TourCard tour={t} />
              </Reveal>
            ))}
          </div>
          {hasMoreTours && (
            <div className="border-b-2 border-ink px-6 md:px-12 py-6 flex justify-center bg-paper">
              <Link
                to="/tours-display"
                search={{ city: dest.name }}
                className="border-2 border-ink px-6 py-3 uppercase tracking-wider text-sm font-bold transition-all hover:bg-ink hover:text-paper active:scale-95"
              >
                See all {totalToursForCity} tours in {dest.name} →
              </Link>
            </div>
          )}
        </>
      )}

      <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between">
        <h2>· Other destinations</h2>
        <Link
          to="/destinations"
          className="underline underline-offset-4 hover:text-coral normal-case font-normal text-xs"
        >
          View all cities →
        </Link>
      </div>
      {othersQuery.isLoading ? (
        <LoadingState />
      ) : othersQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4">
          {others.map((d, i) => (
            <Reveal key={d.slug} delay={(i % 4) * 60}>
              <DestinationCard destination={d} />
            </Reveal>
          ))}
        </div>
      )}
    </Layout>
  );
}
