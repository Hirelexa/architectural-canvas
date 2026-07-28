import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { useLanguage } from "../lib/i18n";

type ContactSearch = {
  city?: string;
  tour?: string;
};

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    return {
      city: search.city as string | undefined,
      tour: search.tour as string | undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Contact — Tell Us Your Architectural Tour Idea · Artchitectours" },
      {
        name: "description",
        content:
          "Contact Artchitectours. Email, phone, Skype and business hours. Tell us your architectural tour idea.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { city, tour } = Route.useSearch();
  const { t } = useLanguage();

  return (
    <Layout>
      <PageTitle
        eyebrow={t("contact.eyebrow")}
        title={t("contact.title")}
        intro={t("contact.intro")}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 p-6 md:p-12 border-b-2 lg:border-b-0 lg:border-r-2 border-ink">
          <ContactForm
            formType="contact"
            defaultValues={{
              city: city ?? "",
              message: tour
                ? `I would like to request more information about the tour: ${tour}.`
                : "",
            }}
            fields={[
              { name: "name", label: t("form.label.name"), required: true },
              { name: "email", label: t("form.label.email"), type: "email", required: true },
              { name: "city", label: t("form.label.city") },
              { name: "date", label: t("form.label.date"), type: "date" },
              {
                name: "message",
                label: t("form.label.message"),
                textarea: true,
                full: true,
                required: true,
              },
            ]}
          />
        </div>
        <aside className="p-6 md:p-12 bg-graphite text-paper">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">· {t("contact.reach_us")}</p>
          <ul className="mt-6 space-y-5 text-sm">
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">{t("contact.mail")}</p>
              <a
                href="mailto:info@artchitectours.com"
                className="block mt-1 underline hover:text-coral transition-colors"
              >
                info@artchitectours.com
              </a>
              <p className="mt-1 text-xs opacity-70">{t("contact.mail_response")}</p>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">{t("contact.skype")}</p>
              <p className="mt-1">Artchitectourstravel</p>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">{t("contact.call_center")}</p>
              <ul className="mt-1 space-y-1">
                <li>
                  Spain:{" "}
                  <a
                    href="tel:+34935196690"
                    className="underline transition-colors hover:text-coral"
                  >
                    +34 935 196 690
                  </a>
                </li>
                <li>
                  U.S.:{" "}
                  <a
                    href="tel:+16467412375"
                    className="underline transition-colors hover:text-coral"
                  >
                    +1 646 741 23 75
                  </a>
                </li>
                <li>
                  U.K.:{" "}
                  <a
                    href="tel:+442033182153"
                    className="underline transition-colors hover:text-coral"
                  >
                    +44 20 33 18 21 53
                  </a>
                </li>
                <li>
                  France:{" "}
                  <a
                    href="tel:+33184886993"
                    className="underline transition-colors hover:text-coral"
                  >
                    +33 184 886 993
                  </a>
                </li>
                <li>
                  Brazil:{" "}
                  <a
                    href="tel:+55113958474"
                    className="underline transition-colors hover:text-coral"
                  >
                    +55 113 958 8474
                  </a>
                </li>
                <li>
                  Mexico:{" "}
                  <a
                    href="tel:+525541614970"
                    className="underline transition-colors hover:text-coral"
                  >
                    +52 554 161 4970
                  </a>
                </li>
              </ul>
            </li>
            <li>
              <p className="uppercase text-[10px] tracking-widest opacity-70">{t("contact.business_hours")}</p>
              <p className="mt-1">{t("contact.business_hours_details")}</p>
            </li>
          </ul>
        </aside>
      </div>
    </Layout>
  );
}
