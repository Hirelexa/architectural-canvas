import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LinkButton, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useEventsInfo, useTestimonials } from "@/hooks/use-api";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Architecture Events & Congress Support · Artchitectours" },
      {
        name: "description",
        content:
          "Congress support, speakers, thematic routes, guide-architects, services and catering for architecture events.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const eventsInfoQuery = useEventsInfo();
  const testimonialsQuery = useTestimonials({ tag: "events" });
  const categories = eventsInfoQuery.data?.categories ?? [];
  const offer = eventsInfoQuery.data?.offer ?? [];
  const process = eventsInfoQuery.data?.process ?? [];
  const testimonials = testimonialsQuery.data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow="· Events"
        title="Architecture events, congresses & delegations"
        intro="We are an events agency formed by architects, specialised in construction, architecture, urbanism and design. We coordinate the architectural side of your event end-to-end: venue, thematic routes, speakers and guide-architects."
      />

      {eventsInfoQuery.isLoading ? (
        <LoadingState />
      ) : eventsInfoQuery.isError ? (
        <ErrorState />
      ) : (
        <>
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <div
                  key={c.title}
                  className="group border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[240px] bg-graphite text-paper flex flex-col transition-colors hover:bg-ink"
                >
                  <CoralBadge>{c.title}</CoralBadge>
                  <p className="mt-5 text-sm leading-relaxed opacity-90">{c.body}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {offer.map((o) => (
                <div
                  key={o.title}
                  className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[220px] bg-paper flex flex-col transition-colors hover:bg-neutral-500/10"
                >
                  <CoralBadge>{o.title}</CoralBadge>
                  <p className="mt-5 text-sm text-graphite leading-relaxed">{o.body}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3 uppercase font-bold text-sm">
            · How we work
          </div>
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              {process.map((p) => (
                <div
                  key={p.step}
                  className="border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[180px] flex flex-col bg-paper"
                >
                  <span className="text-3xl font-bold text-coral">{p.step}</span>
                  <h3 className="mt-3 uppercase font-bold text-sm tracking-wider">{p.title}</h3>
                  <p className="mt-2 text-xs text-graphite leading-relaxed">{p.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </>
      )}

      {!testimonialsQuery.isLoading && !testimonialsQuery.isError && (
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 border-t-2 border-ink">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="border-2 border-ink -m-[1px] p-8 md:p-10 min-h-[180px] flex flex-col justify-between"
              >
                <p className="text-sm md:text-base leading-relaxed italic">"{t.quote}"</p>
                <p className="mt-5 text-xs uppercase tracking-widest text-graphite">
                  {t.authorName}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      <div className="p-8 md:p-12 border-t-2 border-ink flex flex-wrap items-center justify-between gap-4">
        <p className="uppercase font-bold text-lg md:text-xl">
          Planning a congress or a delegation?
        </p>
        <LinkButton to="/contact" search={{ tour: "Architecture Congress / Delegation" }}>
          Talk to our events team
        </LinkButton>
      </div>
    </Layout>
  );
}
