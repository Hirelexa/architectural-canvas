import { useLanguage } from "@/lib/i18n";
import { useCmsPage, getCmsSection } from "@/hooks/use-api";

interface ExclusiveToursInfoProps {
  className?: string;
}

/**
 * "Exclusive and private architecture tours" info box — shown on the
 * Contact page, tour packages page, and tour detail pages. Content is
 * fully localized across all languages (ENG, ESP, FRA, PORT, CAT).
 */
export function ExclusiveToursInfo({ className = "" }: ExclusiveToursInfoProps) {
  const { t, language } = useLanguage();
  const cmsPageQuery = useCmsPage("contact");
  const exclusiveBox = getCmsSection(cmsPageQuery.data, "exclusive_box");

  const isEnglish = !language || language === "ENG";

  const heading =
    !isEnglish
      ? t("tours.exclusive_title", "Exclusive and Private Architecture Tours")
      : exclusiveBox?.title || t("tours.exclusive_title", "Exclusive and Private Architecture Tours");

  const defaultParagraphs = [
    t(
      "tours.exclusive_p1",
      "Our tours with architects are private and customized for each client. We do not offer programmed tours.",
    ),
    t(
      "tours.exclusive_p2",
      "The proposed itineraries are ideas for routes in each city; we will personalize everything according to your preferences and interests.",
    ),
    t(
      "tours.exclusive_p3",
      "We kindly ask for advance notice, as we're unable to accommodate last-minute requests. This allows us to plan carefully and deliver the best possible experience.",
    ),
    t(
      "tours.exclusive_p4",
      "Contact us to request a quote for your individual tour or for your group.",
    ),
  ];

  const paragraphs =
    !isEnglish
      ? defaultParagraphs
      : exclusiveBox?.body
        ? exclusiveBox.body.split("\n\n")
        : defaultParagraphs;

  return (
    <div className={`bg-neutral-100 text-ink border-2 border-ink p-6 space-y-4 ${className}`}>
      <h3 className="font-bold text-sm uppercase tracking-wider text-ink">{heading}</h3>
      {paragraphs.map((p, i) => (
        <p key={i} className="text-sm leading-relaxed text-graphite text-justify">
          {p}
        </p>
      ))}
    </div>
  );
}
