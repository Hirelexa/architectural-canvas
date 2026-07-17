import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LoadingState, ErrorState } from "@/components/site/ui";
import { LightboxTrigger } from "@/components/site/Lightbox";
import { Reveal } from "@/components/site/Reveal";
import { useBlogPosts } from "@/hooks/use-api";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Architecture Travel Journal · Artchitectours" },
      { name: "description", content: "Notes from the road: reflections, guide-architect essays and photo journals from our architecture tours." },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading, isError } = useBlogPosts();
  const posts = data?.data ?? [];

  return (
    <Layout>
      <PageTitle eyebrow="· Blog" title="Notes from architecture travel" intro="Essays and photo journals from our architect-guides, on the buildings, cities and journeys that shape our tours." />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 80}>
              <article className="border-2 border-ink -m-[1px] bg-paper">
                <div className="relative aspect-[16/10] border-b-2 border-ink overflow-hidden">
                  <LightboxTrigger
                    src={p.image}
                    alt={p.title}
                    caption={p.tag}
                    href={p.url}
                    linkLabel="Read article ↗"
                  >
                    <img src={p.image} alt={p.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105" />
                  </LightboxTrigger>
                  <div className="pointer-events-none absolute top-3 left-3"><CoralBadge>{p.tag}</CoralBadge></div>
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-6 md:p-8 transition-colors hover:bg-neutral-500/10"
                >
                  <h2 className="uppercase font-bold text-lg md:text-xl leading-tight">{p.title}</h2>
                  <p className="mt-4 text-xs uppercase tracking-widest text-graphite">Read article →</p>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </Layout>
  );
}