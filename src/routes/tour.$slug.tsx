import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { SectionHeader, LinkButton, LoadingState, ErrorState } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { Reveal } from "@/components/site/Reveal";
import { TourCard } from "@/components/site/TourCard";
import { tourQueryOptions, useTour, useTours } from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import { Globe, Clock, Users, Check } from "lucide-react";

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

function parseTourDescription(rawText: string): ParsedDescription {
  if (!rawText) return { parsed: false, meta: null, paragraphs: [] };

  const langRegex = /Languages\s+available:\s*([^\n\r]+?)(?=\s*(?:Customizable|Max\.|recommended|Duration:|DESCRIPTION -|$))/i;
  const customRegex = /Customizable\s+tour:\s*([^\n\r]+?)(?=\s*(?:Languages|Max\.|recommended|Duration:|DESCRIPTION -|$))/i;
  const groupRegex = /(?:Max\.\s+)?recommended\s+group\s+size\s+per\s+guide:\s*([^\n\r]+?)(?=\s*(?:Languages|Customizable|Duration:|DESCRIPTION -|$))/i;
  const durationRegex = /Duration:\s*([^\n\r]+?)(?=\s*(?:Languages|Customizable|Max\.|recommended|DESCRIPTION -|$))/i;
  const descRegex = /DESCRIPTION\s*-\s*([\s\S]+)$/i;

  const langMatch = rawText.match(langRegex);
  const customMatch = rawText.match(customRegex);
  const groupMatch = rawText.match(groupRegex);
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
    groupSize: groupMatch ? groupMatch[1].trim() : null,
    duration: durationMatch ? durationMatch[1].trim() : null,
  };

  if (langMatch || customMatch || groupMatch || durationMatch) {
    parsed = true;
  }

  const paragraphs = mainText
    .split(/\r?\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0);

  return {
    parsed,
    meta,
    paragraphs
  };
}

export const Route = createFileRoute("/tour/$slug")({
  loader: async ({ params, context }) => {
    try {
      const tour = await context.queryClient.ensureQueryData(tourQueryOptions(params.slug));
      return { tour };
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) throw notFound();
      throw err;
    }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.tour.title} — Artchitectours` },
          { name: "description", content: loaderData.tour.description[0]?.slice(0, 155) },
          { property: "og:image", content: loaderData.tour.heroImage },
        ]
      : [{ title: "Tour not found" }, { name: "robots", content: "noindex" }],
  }),
  component: TourDetail,
  errorComponent: ({ error }) => (
    <Layout>
      <div className="p-10 text-sm">{error.message}</div>
    </Layout>
  ),
  notFoundComponent: () => (
    <Layout>
      <div className="p-10">
        <h1 className="text-2xl font-bold uppercase">Tour not found</h1>
        <Link to="/tours" className="underline mt-4 inline-block">
          ← Back to tours
        </Link>
      </div>
    </Layout>
  ),
});

function TourDetail() {
  const { slug } = Route.useParams();
  const { data: tour } = useTour(slug);
  const hasRelated = Boolean(tour?.relatedSlugs.length);
  const relatedQuery = useTours({ slugs: tour?.relatedSlugs.join(",") }, { enabled: hasRelated });
  const related = hasRelated ? (relatedQuery.data?.data ?? []) : [];
  const extraGallery = tour?.gallery.slice(1) ?? [];

  if (!tour) return null;

  const rawDesc = tour.description[0] || "";
  const parsedDesc = parseTourDescription(rawDesc);

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger src={tour.heroImage} alt={tour.title} caption={tour.city}>
            <img
              src={tour.heroImage}
              alt={tour.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </LightboxTrigger>
        </div>
        <div className="bg-graphite text-paper p-8 md:p-12 flex flex-col">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {tour.city}</p>
          <h1 className="mt-4 uppercase font-bold text-3xl md:text-4xl lg:text-5xl leading-[0.95]">
            {tour.title}
          </h1>

          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4">
            {tour.meta.map((m) => (
              <div key={m.label} className="border-2 border-paper/20 rounded-md p-3">
                <dt className="text-[10px] uppercase tracking-widest opacity-70">{m.label}</dt>
                <dd className="mt-1 font-bold text-sm md:text-base">{m.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton
              to="/contact"
              search={{ tour: tour.title, city: tour.city }}
              variant="coral"
            >
              Request this tour
            </LinkButton>
            <LinkButton to="/tailor-made-tours" variant="outline">
              Build a tailor made trip
            </LinkButton>
          </div>
        </div>
      </div>

      <SectionHeader title="Description" />
      <Reveal as="div" className="border-b-2 border-ink px-6 md:px-12 py-10 md:py-14">
        <div className="max-w-3xl space-y-6 text-sm md:text-base leading-relaxed text-graphite">
          {parsedDesc.parsed && parsedDesc.meta ? (
            <>
              {/* Metadata list shown one by one */}
              <div className="space-y-3 border-b-2 border-ink/10 pb-6 mb-6">
                {parsedDesc.meta.languages && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-ink opacity-70 shrink-0" />
                    <span className="font-semibold text-ink">Languages available:</span>
                    <span>{parsedDesc.meta.languages}</span>
                  </div>
                )}
                {parsedDesc.meta.customizable && (
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-ink opacity-70 shrink-0" />
                    <span className="font-semibold text-ink">Customizable tour:</span>
                    <span>{parsedDesc.meta.customizable}</span>
                  </div>
                )}
                {parsedDesc.meta.duration && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-ink opacity-70 shrink-0" />
                    <span className="font-semibold text-ink">Duration:</span>
                    <span>{parsedDesc.meta.duration}</span>
                  </div>
                )}
                {parsedDesc.meta.groupSize && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-ink opacity-70 shrink-0" />
                    <span className="font-semibold text-ink">Recommended group size per guide:</span>
                    <span>{parsedDesc.meta.groupSize}</span>
                  </div>
                )}
              </div>

              {/* Description paragraphs */}
              {parsedDesc.paragraphs.map((para, i) => (
                <p key={`parsed-${i}`} dangerouslySetInnerHTML={{ __html: para }} />
              ))}

              {/* Additional paragraphs */}
              {tour.description.slice(1).map((p, i) => (
                <p key={`additional-${i}`} dangerouslySetInnerHTML={{ __html: p }} />
              ))}
            </>
          ) : (
            // Fallback
            tour.description.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
            ))
          )}
        </div>
      </Reveal>

      {extraGallery.length > 0 && (
        <>
          <SectionHeader title="Gallery" />
          <div className="grid grid-cols-2 md:grid-cols-3">
            {extraGallery.map((img, i) => (
              <Reveal key={img} delay={(i % 3) * 80}>
                <div className="group relative aspect-[4/3] border-2 border-ink -m-[1px] overflow-hidden">
                  <LightboxTrigger
                    src={img}
                    alt={`${tour.title} — photo ${i + 2}`}
                    caption={tour.city}
                  >
                    <img
                      src={img}
                      alt={`${tour.title} — photo ${i + 2}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </LightboxTrigger>
                </div>
              </Reveal>
            ))}
          </div>
        </>
      )}

      {hasRelated && (
        <>
          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm">
            · Other tours
          </div>
          {relatedQuery.isLoading ? (
            <LoadingState />
          ) : relatedQuery.isError ? (
            <ErrorState />
          ) : (
            related.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3">
                {related.map((t, i) => (
                  <Reveal key={t.slug} delay={(i % 3) * 80}>
                    <TourCard tour={t} />
                  </Reveal>
                ))}
              </div>
            )
          )}
        </>
      )}
    </Layout>
  );
}
