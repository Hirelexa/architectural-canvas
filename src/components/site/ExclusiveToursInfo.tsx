import { useCmsPage, getCmsSection } from "@/hooks/use-api";

const DEFAULT_HEADING = "Exclusive and Private Architecture Tours";

const DEFAULT_PARAGRAPHS = [
  "Our tours with architects are private and customized for each client. We do not offer programmed tours.",
  "The proposed itineraries are ideas for routes in each city; we will personalize everything according to your preferences and interests.",
  "We kindly ask for advance notice, as we're unable to accommodate last-minute requests. This allows us to plan carefully and deliver the best possible experience.",
  "Contact us to request a quote for your individual tour or for your group.",
];

interface ExclusiveToursInfoProps {
  className?: string;
}

/**
 * "Exclusive and private architecture tours" info box — shown on the
 * Contact page and on tour detail pages. Content is CMS-managed (the
 * `contact` page's `exclusive_box` section) with the client-provided copy
 * as a fallback so the box still reads correctly if that section is empty.
 */
export function ExclusiveToursInfo({ className = "" }: ExclusiveToursInfoProps) {
  const cmsPageQuery = useCmsPage("contact");
  const exclusiveBox = getCmsSection(cmsPageQuery.data, "exclusive_box");
  const heading = exclusiveBox?.title || DEFAULT_HEADING;
  const paragraphs = exclusiveBox?.body ? exclusiveBox.body.split("\n\n") : DEFAULT_PARAGRAPHS;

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
