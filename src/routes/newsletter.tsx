import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "Subscribe to our Newsletter · Artchitectours" },
      {
        name: "description",
        content:
          "Subscribe to our newsletter to receive the latest architecture news, tours and updates.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();

  return (
    <Layout>
      <PageTitle
        eyebrow={t("newsletter.eyebrow")}
        title={t("newsletter.title")}
        intro={t("newsletter.intro")}
      />

      <div className="max-w-2xl mx-auto px-6 py-12 md:py-16">
        <NewsletterForm />
      </div>
    </Layout>
  );
}
