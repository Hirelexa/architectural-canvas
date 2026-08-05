import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { LinkButton, LoadingState, ErrorState, SectionHeader } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { DestinationCard } from "@/components/site/DestinationCard";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
import { useState, useRef, useEffect } from "react";
import {
  destinationQueryOptions,
  useDestination,
  useDestinations,
  useTours,
} from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";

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
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.dest.name} — Architecture Tour · Artchitectours` },
          { name: "description", content: loaderData.dest.description.slice(0, 155) },
          { property: "og:image", content: loaderData.dest.image },
        ]
      : [{ title: "Destination not found" }, { name: "robots", content: "noindex" }],
  }),
  component: DestinationDetail,
  errorComponent: ({ error }) => (
    <Layout>
      <div className="p-10 text-sm">{error.message}</div>
    </Layout>
  ),
  notFoundComponent: () => (
    <Layout>
      <div className="p-10">
        <h1 className="text-2xl font-bold uppercase">Destination not found</h1>
        <Link to="/destinations" className="underline mt-4 inline-block">
          ← Back to destinations
        </Link>
      </div>
    </Layout>
  ),
});

function DestinationDetail() {
  const { slug } = Route.useParams();
  const { data: dest } = useDestination(slug);
  const othersQuery = useDestinations({ exclude: slug, limit: 8 });
  const others = othersQuery.data?.data ?? [];

  const toursQuery = useTours({ city: dest?.name }, { enabled: !!dest });
  const tours = toursQuery.data?.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dest) return;
    const checkOverflow = () => {
      if (textRef.current) {
        const element = textRef.current;
        setIsOverflowing(element.scrollHeight > element.clientHeight);
      }
    };

    // Delay check slightly to ensure rendering has completed
    const timer = setTimeout(checkOverflow, 50);
    window.addEventListener("resize", checkOverflow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkOverflow);
    };
  }, [dest]);

  if (!dest) return null;

  const renderDescription = (text: string) => {
    if (!text) return null;
    const hasHtml = /<[a-z][\s\S]*>/i.test(text);
    if (hasHtml) {
      return <div dangerouslySetInnerHTML={{ __html: text }} />;
    }
    return text
      .split(/\r?\n/)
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
    <Layout>
      {/* Top Row: Split view with Image on Left (60%) and Title/Country on Right (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] border-b-2 border-ink lg:h-[45vh] lg:min-h-[380px]">
        {/* Left: Image (60%) */}
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
          <LightboxTrigger
            src={dest.image}
            alt={dest.name}
            caption={`${dest.name}, ${dest.country}`}
          >
            <img
              src={dest.image}
              alt={dest.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </LightboxTrigger>
        </div>
        {/* Right: Country and Title (40%) */}
        <div className="bg-graphite text-paper p-8 md:p-12 flex flex-col justify-center min-h-[250px] lg:min-h-full">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {dest.country}</p>
          <h1 className="mt-4 uppercase font-bold text-4xl md:text-5xl lg:text-6xl leading-[0.95] tracking-wider">
            {dest.name}
          </h1>
        </div>
      </div>

      {/* Description Header Bar */}
      <div className="bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm border-b-2 border-ink flex items-center">
        <span>· Description</span>
      </div>

      {/* Description Content with 6-line clamp */}
      <div className="bg-paper text-ink p-8 md:p-12 border-b-2 border-ink font-mono">
        <div
          ref={textRef}
          className="prose prose-neutral max-w-none text-graphite/90 font-mono text-sm md:text-base leading-relaxed line-clamp-6"
        >
          {renderDescription(dest.description)}
        </div>
        {isOverflowing && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-4 text-coral hover:underline font-bold focus:outline-none text-sm cursor-pointer block"
          >
            Read More →
          </button>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to="/contact" search={{ city: dest.name }} variant="coral">
            Request this tour
          </LinkButton>
          <LinkButton to="/tailor-made-tours" variant="outline">
            Build a tailor made trip
          </LinkButton>
        </div>
      </div>

      {/* Full Description Dialog Box */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm">
          <div className="bg-paper border-2 border-ink w-full max-w-2xl max-h-[85vh] flex flex-col rounded-md shadow-2xl overflow-hidden">
            <div className="border-b-2 border-ink px-6 py-4 flex items-center justify-between bg-ink text-paper">
              <h2 className="uppercase font-bold text-lg tracking-wider font-mono">{dest.name} — Description</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-paper hover:text-coral font-bold text-2xl leading-none focus:outline-none transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-sm md:text-base leading-relaxed text-graphite/90 font-mono">
              {renderDescription(dest.description)}
            </div>
            <div className="border-t-2 border-ink px-6 py-4 bg-paper/50 flex justify-end">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="border-2 border-ink px-4 py-2 uppercase font-bold text-sm bg-ink text-paper transition-all hover:bg-paper hover:text-ink hover:scale-105 active:scale-95 cursor-pointer font-mono"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <SectionHeader title={`Guided Tours in ${dest.name}`} />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink">
          {tours.map((t, i) => (
            <Reveal key={t.slug} delay={(i % 3) * 80}>
              <TourCard tour={t} />
            </Reveal>
          ))}
        </div>
      )}

      <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm flex items-center justify-between">
        <span>· Other destinations</span>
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
