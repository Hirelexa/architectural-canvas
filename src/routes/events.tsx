import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LinkButton, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useEventsInfo, useTestimonials } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";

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
  const { language, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const eventsInfoQuery = useEventsInfo(language);
  const testimonialsQuery = useTestimonials({ tag: "events", lang: language });
  const categories = eventsInfoQuery.data?.categories ?? [];
  const offer = eventsInfoQuery.data?.offer ?? [];
  const process = eventsInfoQuery.data?.process ?? [];
  const testimonials = testimonialsQuery.data?.data ?? [];

  return (
    <Layout>
      <PageTitle
        eyebrow={t("events.eyebrow")}
        title={t("events.title")}
        intro={t("events.intro")}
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
                  className="group border-2 border-ink -m-[1px] p-6 md:p-8 min-h-[280px] bg-graphite text-paper flex flex-col justify-between transition-colors hover:bg-ink"
                >
                  <div>
                    <CoralBadge>{c.title}</CoralBadge>
                    <p className="mt-5 text-sm leading-relaxed opacity-90 line-clamp-[7]">
                      {c.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(c)}
                    className="mt-6 text-xs font-bold uppercase tracking-wider text-coral hover:underline text-left self-start"
                  >
                    {t("read_more")} →
                  </button>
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
            · {t("events.how_we_work")}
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
        <p className="uppercase font-bold text-lg md:text-xl">{t("events.planning_title")}</p>
        <LinkButton to="/contact" search={{ tour: "Architecture Congress / Delegation" }}>
          {t("events.talk_team")}
        </LinkButton>
      </div>

      {/* Dialog Modal */}
      {selectedCategory && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setSelectedCategory(null)}
            className="fixed inset-0 bg-ink/75 backdrop-blur-sm z-50 transition-opacity"
          />
          {/* Centered Modal */}
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-3xl max-h-[85vh] overflow-y-auto bg-paper border-2 border-ink z-50 p-6 md:p-10 flex flex-col shadow-2xl animate-in fade-in zoom-in duration-300 text-ink event-category-modal">
            <style
              dangerouslySetInnerHTML={{
                __html: `
              .event-category-modal::-webkit-scrollbar {
                display: none;
              }
              .event-category-modal {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `,
              }}
            />
            <button
              onClick={() => setSelectedCategory(null)}
              className="absolute top-4 right-4 text-ink hover:text-coral transition-colors"
              aria-label="Close dialog"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="border-b-2 border-ink pb-4">
              <CoralBadge>{selectedCategory.title}</CoralBadge>
              <h2 className="mt-3 uppercase font-bold text-2xl md:text-3xl tracking-tight">
                {selectedCategory.title}
              </h2>
            </div>

            <div className="mt-6 text-sm md:text-base leading-relaxed text-graphite whitespace-pre-wrap">
              {selectedCategory.body}
            </div>

            {selectedCategory.images && selectedCategory.images.length > 0 && (
              <div className="mt-8">
                <h3 className="font-mono text-xs uppercase tracking-wider text-ink/40 border-b border-ink/10 pb-2 mb-4">
                  {t("events.reference_images")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {selectedCategory.images.map((url: string, index: number) => (
                    <div
                      key={index}
                      className="relative aspect-[3/2] overflow-hidden border-2 border-ink bg-neutral-100 group"
                    >
                      <img
                        src={url}
                        alt={`${selectedCategory.title} reference ${index + 1}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-end gap-3 border-t border-ink/10 pt-6">
              <button
                onClick={() => setSelectedCategory(null)}
                className="border-2 border-ink text-ink font-bold uppercase text-xs px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
              >
                {t("events.close")}
              </button>
              <LinkButton to="/contact" search={{ city: selectedCategory.title }} variant="coral">
                {t("events.request_category")}
              </LinkButton>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
