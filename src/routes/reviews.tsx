import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CoralBadge, LoadingState, ErrorState } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { useReviews } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — What Our Travellers Say · Artchitectours" },
      {
        name: "description",
        content:
          "Reviews from architects, designers and design-minded travellers who joined our guided architecture tours.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { data, isLoading, isError } = useReviews();
  const reviews = data?.data ?? [];
  const { t } = useLanguage();

  return (
    <Layout>
      <PageTitle
        eyebrow={t("reviews.eyebrow")}
        title={t("reviews.title")}
        intro={t("reviews.intro")}
      />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 2) * 80}>
              <div className="border-2 border-ink -m-[1px] bg-graphite text-paper p-8 md:p-10 min-h-[260px] flex flex-col transition-colors hover:bg-ink">
                <div className="mb-4">
                  <CoralBadge>{r.context}</CoralBadge>
                </div>
                <p className="text-sm md:text-base leading-relaxed">"{r.body}"</p>
                <p className="mt-5 text-xs uppercase tracking-wider opacity-80">{r.authorName}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </Layout>
  );
}
