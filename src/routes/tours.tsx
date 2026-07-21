import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, SectionHeader, CoralBadge, LinkButton, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { TourCard } from "@/components/site/TourCard";
import { useDestinations, useNews, useTours } from "@/hooks/use-api";
import serviceTours from "@/assets/service-tours.jpg";


export const Route = createFileRoute("/tours")({
  head: () => ({
    meta: [
      { title: "Architecture Tours — Guided by Architects · Artchitectours" },
      { name: "description", content: "Guided architecture tours by architects. Popular tours, packages, tailor made programs and events across 90+ cities." },
    ],
  }),
  component: ToursPage,
});

const SECTIONS = [
  {
    id: "guided",
    title: "Guided Tours by Architects",
    body: "Every Artchitectours visit is led by a local architect, urbanist or landscaper. Not tourist guides — practising professionals who read the city the way it was designed to be read.",
  },
  {
    id: "popular",
    title: "Popular Architecture Tours",
    body: "Barcelona modernism, Tokyo contemporary, Copenhagen sustainable, New York highrise, Chicago origins, Vienna Jugendstil. The routes our clients repeat most.",
    link: "/destinations",
  },
  {
    id: "packages",
    title: "Tour Packages",
    body: "Structured 4-hour, 8-hour, 2-day and 3-day formats. Pick a package or combine them into a full architecture itinerary.",
    link: "/tour-packages",
  },
  {
    id: "tailor",
    title: "Tailor Made Tours",
    body: "Tell us the city, the interests and the group. We design the route, brief the guide-architect and coordinate logistics end to end.",
    link: "/tailor-made-tours",
  },
  {
    id: "workshops",
    title: "Architecture Workshops",
    body: "Educational workshops for students or the general public, from a 4-hour session to 2-3 day courses run with local universities.",
    link: "/architecture-workshops",
  },
  {
    id: "talks",
    title: "Architecture Talks",
    body: "Add a presentation by a local architecture or design professional to your trip, with simultaneous translation available.",
    link: "/architecture-talks",
  },
  {
    id: "request",
    title: "Request a Tour",
    body: "Not sure where to start? Send us your idea and we will come back with an architect-curated proposal.",
    link: "/contact",
  },
] as const;

function ToursPage() {
  const featuredQuery = useDestinations({ is_featured: true });
  const newsQuery = useNews({ limit: 3 });
  const allToursQuery = useTours();
  const featured = featuredQuery.data?.data ?? [];
  const news = newsQuery.data?.data ?? [];
  const allTours = allToursQuery.data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· Tours"
        title="Guided architecture tours in 90+ cities"
        intro="A worldwide catalogue of architect-led routes: contemporary icons, modernist heritage, urbanist walks and design-focused itineraries."
      />

      <div className="relative h-[42vh] min-h-[320px] border-b-2 border-ink overflow-hidden">
        <LightboxTrigger src={serviceTours} alt="Architects on tour">
          <img src={serviceTours} alt="Architects on tour" className="absolute inset-0 h-full w-full object-cover" />
        </LightboxTrigger>
      </div>

      <SectionHeader title={`All Tours${allTours.length ? ` (${allTours.length})` : ""}`} />
      {allToursQuery.isLoading ? (
        <LoadingState />
      ) : allToursQuery.isError ? (
        <ErrorState />
      ) : allTours.length === 0 ? (
        <div className="p-10 text-sm text-graphite">No tours published yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {allTours.map((t, i) => (
            <Reveal key={t.slug} delay={(i % 3) * 80}>
              <TourCard tour={t} />
            </Reveal>
          ))}
        </div>
      )}

      {SECTIONS.map((s, i) => (
        <Reveal key={s.id} as="div">
          <SectionHeader title={s.title} />
          {i === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 border-b-2 border-ink">
              <div className="md:col-span-2 p-6 md:p-10 border-r-0 md:border-r-2 border-ink">
                <p className="text-sm md:text-base leading-relaxed max-w-2xl">{s.body}</p>
              </div>
              <div className="p-6 md:p-10 bg-graphite text-paper">
                <p className="text-xs uppercase tracking-[0.2em] opacity-70 mb-3">· Featured</p>
                <ul className="space-y-2 text-sm">
                  {featured.map((d) => (
                    <li key={d.slug}>
                      <Link to="/destinations/$slug" params={{ slug: d.slug }} className="underline underline-offset-4 hover:text-coral transition-colors">
                        {d.name}, {d.country}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-10 border-b-2 border-ink">
              <p className="text-sm md:text-base leading-relaxed max-w-2xl">{s.body}</p>
              {"link" in s && s.link && (
                <div className="mt-6">
                  <LinkButton to={s.link}>Discover →</LinkButton>
                </div>
              )}
            </div>
          )}
        </Reveal>
      ))}

      <SectionHeader title="Latest tour news" />
      {newsQuery.isLoading ? (
        <LoadingState />
      ) : newsQuery.isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3">
          {news.map((n, i) => (
            <Reveal key={n.id} delay={(i % 3) * 80}>
              <article className="border-2 border-ink -m-[1px] bg-paper">
                <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden">
                  <LightboxTrigger src={n.image} alt={n.title} href={n.url} linkLabel="Read more ↗">
                    <img
                      src={n.image}
                      alt={n.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105"
                    />
                  </LightboxTrigger>
                </div>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-6 transition-colors hover:bg-neutral-500/10"
                >
                  <h3 className="uppercase font-bold text-base leading-snug">{n.title}</h3>
                  <p className="mt-3 text-sm text-graphite leading-relaxed">{n.body}</p>
                  <p className="mt-4 text-xs uppercase tracking-widest text-graphite">Read more →</p>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <div className="p-8 md:p-12 flex items-center justify-center">
        <Link to="/contact" className="transition-transform hover:scale-105 active:scale-95">
          <CoralBadge>Book your architecture tour</CoralBadge>
        </Link>
      </div>
    </Layout>
  );
}