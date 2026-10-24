import { usePageGallery } from "@/hooks/use-api";
import { LightboxTrigger } from "./Lightbox";
import { useLanguage } from "@/lib/i18n";

export function ReferenceGallery({ pageSlug }: { pageSlug: string }) {
  const { t } = useLanguage();
  const { data } = usePageGallery(pageSlug);
  const images = data?.images ?? [];

  if (images.length === 0) return null;

  return (
    <div className="border-b-2 border-ink px-6 md:px-12 py-10 md:py-12 bg-neutral-100/50">
      <div className="max-w-4xl mx-auto">
        <h3 className="font-mono text-xs uppercase tracking-wider text-ink/50 border-b border-ink/10 pb-2 mb-6 text-center">
          {t("gallery.reference_title", "Reference Gallery")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {images.map((url, index) => (
            <div
              key={index}
              className="relative aspect-[3/2] overflow-hidden border-2 border-ink bg-paper group"
            >
              <LightboxTrigger
                src={url}
                alt={`Reference ${index + 1}`}
                caption={`${pageSlug} reference`}
              >
                <img
                  src={url}
                  alt={`Reference ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </LightboxTrigger>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
