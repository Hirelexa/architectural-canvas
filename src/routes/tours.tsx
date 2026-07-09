import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, SectionHeader, CoralBadge, LinkButton } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { DESTINATION_BY_SLUG } from "@/data/destinations";
import serviceTours from "@/assets/service-tours.jpg";
import barcelonaNews from "@/assets/tour-news/barcelona-news.jpg";
import tokyoNews from "@/assets/tour-news/tokyo-news.jpg";
import globalNews from "@/assets/tour-news/global-news.jpg";

const FEATURED_SLUGS = ["barcelona", "tokyo", "copenhagen", "chicago"] as const;
const FEATURED = FEATURED_SLUGS.map((slug) => DESTINATION_BY_SLUG[slug]);

const NEWS = [
  {
    img: barcelonaNews,
    title: "New booking tool for tours in Barcelona",
    body: "Try it and explore Barcelona's architecture with our architect guide.",
    url: "https://www.artchitectours.com/tours-in-barcelona-discover-city/",
  },
  {
    img: tokyoNews,
    title: "Architectural tours in Tokyo, a success",
    body: "In 6 months we ran more than 70 architecture tours guided by expert architects in Tokyo — over 1,300 people in June alone.",
    url: "https://www.artchitectours.com/architectural-tours-in-tokyo-a-success/",
  },
  {
    img: globalNews,
    title: "Over 2,000 people worldwide in a single month",
    body: "A look back at one of our busiest months running architecture tours across our network of cities.",
    url: "https://www.artchitectours.com/in-september-we-host-over-2000-people-worldwide/",
  },
];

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
                  {FEATURED.map((d) => (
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
      <div className="grid grid-cols-1 md:grid-cols-3">
        {NEWS.map((n, i) => (
          <Reveal key={n.url} delay={(i % 3) * 80}>
            <article className="border-2 border-ink -m-[1px] bg-paper">
              <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden">
                <LightboxTrigger src={n.img} alt={n.title} href={n.url} linkLabel="Read more ↗">
                  <img
                    src={n.img}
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

      <div className="p-8 md:p-12 flex items-center justify-center">
        <Link to="/contact" className="transition-transform hover:scale-105 active:scale-95">
          <CoralBadge>Book your architecture tour</CoralBadge>
        </Link>
      </div>
    </Layout>
  );
}