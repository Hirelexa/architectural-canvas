import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { LinkButton, LoadingState, ErrorState, SectionHeader } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { DestinationCard } from "@/components/site/DestinationCard";
import { TourCard } from "@/components/site/TourCard";
import { Reveal } from "@/components/site/Reveal";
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

  if (!dest) return null;

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b-2 border-ink">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px] border-b-2 lg:border-b-0 lg:border-r-2 border-ink overflow-hidden">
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
        <div className="bg-graphite text-paper p-8 md:p-12 flex flex-col">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {dest.country}</p>
          <h1 className="mt-4 uppercase font-bold text-4xl md:text-5xl lg:text-6xl leading-[0.95]">
            {dest.name}
          </h1>
          <p className="mt-6 text-sm md:text-base leading-relaxed max-w-xl">{dest.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/contact" search={{ city: dest.name }} variant="coral">
              Request this tour
            </LinkButton>
            <LinkButton to="/tailor-made-tours" variant="outline">
              Build a tailor made trip
            </LinkButton>
          </div>
        </div>
      </div>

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
          View all 90+ cities →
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
