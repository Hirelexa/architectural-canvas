import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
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
      {/* Custom Mockup Title Section */}
      <div className="px-6 md:px-12 pt-10 pb-6 font-mono">
        <span className="text-xs uppercase text-graphite/60 tracking-wider">
          · {t("newsletter.eyebrow", "Newsletter")}
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-ink mt-2 tracking-widest uppercase">
          {t("newsletter.title", "Subscribe to our newsletter")}
        </h1>
        <p className="text-xs md:text-sm text-graphite/70 mt-2 font-mono max-w-3xl leading-relaxed">
          {t(
            "newsletter.intro",
            "Stay up to date with our latest tours, upcoming trips, blog posts, exclusive discounts, and more!",
          )}
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6 md:py-8">
        <NewsletterForm />
      </div>
    </Layout>
  );
}
