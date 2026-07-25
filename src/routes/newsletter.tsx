import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { NewsletterForm } from "@/components/site/NewsletterForm";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "Subscribe to our Newsletter · Artchitectours" },
      {
        name: "description",
        content: "Subscribe to our newsletter to receive the latest architecture news, tours and updates.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Layout>
      <PageTitle
        eyebrow="· Newsletter"
        title="Subscribe to our Newsletter"
        intro="Subscribe to our Newsletter to receive our last news and updates"
      />

      <div className="max-w-2xl mx-auto px-6 py-12 md:py-16">
        <NewsletterForm />
      </div>
    </Layout>
  );
}
