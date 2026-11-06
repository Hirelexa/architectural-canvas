import { createFileRoute } from "@tanstack/react-router";
import { localizedSeo } from "@/lib/seo-i18n";
import { buildHead } from "@/lib/seo";
import { Layout } from "@/components/site/Layout";
import { ContactForm } from "@/components/site/ContactForm";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "../lib/i18n";

export const Route = createFileRoute("/newsletter")({
  head: () =>
    buildHead({
      ...localizedSeo("newsletter", {
        title: "Subscribe to our Newsletter · Artchitectours",
        description:
          "Subscribe to the Artchitectours newsletter to receive the latest architecture news, upcoming guided tours, travel updates, and exclusive discounts by email.",
      }),
      rawTitle: true,
      path: "/newsletter",
    }),
  component: Page,
});

function Page() {
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("newsletter");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");

  return (
    <Layout breadcrumbs={[{ label: t("nav.newsletter", "Newsletter") }]} backFallback="/">
      {/* Custom Mockup Title Section */}
      <div className="px-6 md:px-12 pt-10 pb-6 font-mono">
        <span className="text-xs uppercase text-graphite/60 tracking-wider">
          {heroSection?.subtitle || `· ${t("newsletter.eyebrow", "Newsletter")}`}
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-ink mt-2 tracking-widest uppercase">
          {heroSection?.title || t("newsletter.title", "Subscribe to our newsletter")}
        </h1>
        <p className="text-xs md:text-sm text-graphite/70 mt-2 font-mono max-w-3xl leading-relaxed">
          {heroSection?.body ||
            t(
              "newsletter.intro",
              "Stay up to date with our latest tours, upcoming trips, blog posts, exclusive discounts, and more!",
            )}
        </p>
      </div>

      <div className="w-full max-w-6xl mx-auto px-6 md:px-12 py-8 md:py-10">
        <ContactForm
          formType="newsletter"
          submitLabel={t("form.label.send_subscription", "Send Subscription")}
          fields={[
            { name: "firstName", label: "Name", required: true },
            { name: "lastName", label: "Last name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Phone", type: "tel" },
            { name: "destination", label: "Destination", required: true },
            { name: "groupSize", label: "Group size", type: "number", required: true },
            { name: "interests", label: "Interests" },
            { name: "country", label: "Your country" },
            { name: "favorite_destinations", label: "Favorite destinations" },
            {
              name: "language",
              label: "Language",
              select: true,
              required: true,
              placeholder: "Choose one option",
              options: [
                { value: "English", label: "English" },
                { value: "Spanish", label: "Spanish" },
                { value: "French", label: "French" },
                { value: "Portuguese", label: "Portuguese" },
                { value: "Other", label: "Other" },
              ],
            },
            { name: "message", label: "Message", textarea: true, full: true },
          ]}
        />
      </div>
    </Layout>
  );
}
