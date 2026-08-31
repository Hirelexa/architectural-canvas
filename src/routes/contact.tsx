import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";
import { useLanguage } from "../lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

const CONTACT_URL = "https://architectural-canvas-three.vercel.app/contact";

const DEFAULT_PHONES = [
  { label: "Spain", href: "tel:+34935196690", display: "+34 935 196 690" },
  { label: "U.S.", href: "tel:+16467412375", display: "+1 646 741 23 75" },
  { label: "U.K.", href: "tel:+442033182153", display: "+44 20 33 18 21 53" },
  { label: "France", href: "tel:+33184886993", display: "+33 184 886 993" },
  { label: "Brazil", href: "tel:+55113958474", display: "+55 113 958 8474" },
  { label: "Mexico", href: "tel:+525541614970", display: "+52 554 161 4970" },
];

type ContactSearch = {
  city?: string;
  tour?: string;
  groupSize?: string;
  message?: string;
  destination?: string;
};

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    return {
      city: search.city as string | undefined,
      tour: search.tour as string | undefined,
      groupSize: search.groupSize as string | undefined,
      message: search.message as string | undefined,
      destination: search.destination as string | undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Contact — Plan Your Architecture Tour · Artchitectours" },
      {
        name: "description",
        content:
          "Contact Artchitectours to plan your architecture tour. Reach us by email, phone across multiple countries, or Skype — we reply within one business day.",
      },
      { property: "og:url", content: CONTACT_URL },
    ],
    links: [{ rel: "canonical", href: CONTACT_URL }],
  }),
  component: Page,
});

function Page() {
  const { city, tour, groupSize, message, destination } = Route.useSearch();
  const { t } = useLanguage();
  const cmsPageQuery = useCmsPage("contact");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");
  const heroTitle = heroSection?.title || t("contact.title");
  const heroIntro = heroSection?.body || t("contact.intro");
  const exclusiveBox = getCmsSection(cmsPageQuery.data, "exclusive_box");
  const exclusiveHeading = exclusiveBox?.title || "";
  const exclusiveParagraphs = exclusiveBox?.body
    ? exclusiveBox.body.split("\n\n")
    : [];

  const contactInfo = getCmsSection(cmsPageQuery.data, "contact_info");
  const emailAddress = contactInfo?.title || "";
  const skypeHandle = contactInfo?.subtitle || "";
  const businessHours = contactInfo?.body || "";
  const phones = contactInfo?.items?.length
    ? contactInfo.items.map((i) => {
        const href = i.link_url || "#";
        const display = i.body || href.replace(/^tel:/i, "");
        return { label: i.title || "", href, display };
      })
    : DEFAULT_PHONES;

  return (
    <Layout>
      {/* Page Title & Top Section with Reach Us and Social Media */}
      <div className="relative border-b-2 border-ink bg-paper px-6 md:px-10 pt-10 pb-8">
        <div className="w-full">
          {heroTitle && (
            <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
              {heroTitle.split("\n").map((line: string, i: number) => (
                <span key={i}>
                  {line}
                  {i < heroTitle.split("\n").length - 1 && <br />}
                </span>
              ))}
            </h1>
          )}
          {heroIntro && (
            <p className="mt-4 text-sm md:text-base text-graphite leading-relaxed text-justify w-full">
              {heroIntro}
            </p>
          )}

          {/* Top Section: Reach Us Information */}
          <div className="mt-8 pt-6 border-t-2 border-ink bg-neutral-50 p-6 md:p-8 rounded-xl border-2 border-ink">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-ink mb-6 text-center md:text-left">
              · {t("contact.reach_us")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm text-graphite">
              <div>
                <p className="uppercase text-[11px] font-bold tracking-widest text-ink">
                  {t("contact.mail")}
                </p>
                <a
                  href={`mailto:${emailAddress}`}
                  className="block mt-1 font-bold underline hover:text-coral transition-colors text-ink"
                >
                  {emailAddress}
                </a>
                <p className="mt-1 text-xs text-graphite/70">{t("contact.mail_response")}</p>
              </div>
              <div>
                <p className="uppercase text-[11px] font-bold tracking-widest text-ink">
                  {t("contact.skype")}
                </p>
                <p className="mt-1 font-mono font-bold text-ink">{skypeHandle}</p>
              </div>
              <div>
                <p className="uppercase text-[11px] font-bold tracking-widest text-ink">
                  {t("contact.call_center")}
                </p>
                <ul className="mt-1 space-y-1 text-xs">
                  {phones.map((p) => (
                    <li key={p.label}>
                      <span className="font-bold text-ink">{p.label}:</span>{" "}
                      <a href={p.href} className="underline transition-colors hover:text-coral">
                        {p.display}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="uppercase text-[11px] font-bold tracking-widest text-ink">
                  {t("contact.business_hours")}
                </p>
                <p className="mt-1 text-xs font-mono font-bold text-ink">{businessHours}</p>
              </div>
            </div>

            {/* Social Media icons below Reach Us information */}
            <div className="mt-8 pt-6 border-t border-ink/20 flex flex-col items-center">
              <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-ink mb-4">
                Follow our journey
              </h4>
              <div className="flex justify-center gap-4 md:gap-6">
                <a
                  href="https://www.facebook.com/artchitectourstravel"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-[#1877F2] text-white hover:bg-[#166fe5] hover:-translate-y-1.5 hover:scale-105 active:scale-95 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  aria-label="Facebook"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="https://x.com/Artchitect_esp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black text-white hover:bg-neutral-800 hover:-translate-y-1.5 hover:scale-105 active:scale-95 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  aria-label="Twitter X"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </a>
                <a
                  href="https://www.youtube.com/user/artchitectoursEsp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-[#FF0000] text-white hover:bg-[#e60000] hover:-translate-y-1.5 hover:scale-105 active:scale-95 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  aria-label="YouTube"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.5 12 3.5 12 3.5s-7.518 0-9.388.553a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.87.553 9.388.553 9.388.553s7.518 0 9.388-.553a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
                <a
                  href="https://www.pinterest.com/artchitectours/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-[#E60023] text-white hover:bg-[#cc001f] hover:-translate-y-1.5 hover:scale-105 active:scale-95 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  aria-label="Pinterest"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0c-6.627 0-12 5.373-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-.768 2.115-1.125 2.748 1.125.348 2.316.537 3.55.537 6.627 0 12-5.373 12-12s-5.373-12-12-12z" />
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/artchitectours/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white hover:opacity-90 hover:-translate-y-1.5 hover:scale-105 active:scale-95 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  aria-label="Instagram"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051C.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Contact Form (Left) & Exclusive Tours Box (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 p-6 md:p-10 border-b-2 lg:border-b-0 lg:border-r-2 border-ink">
          <ContactForm
            formType="contact"
            title="Contact form"
            defaultValues={{
              city: city ?? destination ?? "",
              destination: destination ?? (tour ? `${tour}${city ? ` (${city})` : ""}` : (city ?? "")),
              groupSize: groupSize ?? "",
              message: message ?? (tour
                ? `Hello, I would like to request a custom itinerary and quote for the tour "${tour}"${city ? ` in ${city}` : ""}${groupSize ? ` for ${groupSize} travelers` : ""}.`
                : ""),
            }}
            fields={[
              { name: "firstName", label: "First name", required: true },
              { name: "lastName", label: "Last name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "destination", label: "Destination", required: true },
              { name: "groupSize", label: "Group size", type: "number", required: true },
              {
                name: "inquiryType",
                label: "Inquiry type",
                select: true,
                placeholder: "Choose one option",
                options: [
                  { value: "Tours", label: "Tours" },
                  { value: "Conferences", label: "Conferences" },
                  { value: "Trips", label: "Trips" },
                  { value: "Events", label: "Events" },
                  { value: "Presentations and workshops", label: "Presentations and workshops" },
                  { value: "Collaboration", label: "Collaboration" },
                  { value: "Other", label: "Other" },
                ],
              },
              {
                name: "message",
                label: "Message",
                textarea: true,
                full: true,
              },
              {
                name: "subscribeNewsletter",
                label: "Newsletter",
                select: true,
                required: true,
                placeholder: "Choose one option",
                options: [
                  { value: "true", label: "Yes, I want to subscribe" },
                  { value: "false", label: "No" },
                ],
              },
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
            ]}
          />
        </div>
        <aside className="p-6 md:p-10 bg-graphite text-paper">
          {/* Exclusive and Private Tours Info Box */}
          <div className="bg-neutral-100 text-ink border-2 border-ink p-6 space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-ink">
              {exclusiveHeading}
            </h3>
            {exclusiveParagraphs.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-graphite text-justify">{p}</p>
            ))}
          </div>
        </aside>
      </div>
    </Layout>
  );
}
