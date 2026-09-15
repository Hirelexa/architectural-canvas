import { usePageGallery } from "@/hooks/use-api";
import { LightboxTrigger } from "./Lightbox";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";

/**
 * Congress / event photo gallery for the Events page. Images come from the
 * "events" page gallery, managed centrally through the same CMS mechanism
 * used elsewhere on the site (see ReferenceGallery) — an admin adds/removes
 * photos there and they show up here immediately, no code change needed.
 */
export function EventsGallery() {
  const { data, isLoading } = usePageGallery("events");
  const images = data?.images ?? [];

  if (isLoading || images.length === 0) return null;

  return (
    <section className="border-b-2 border-ink bg-paper text-ink px-6 md:px-12 py-10 md:py-14">
      <div className="max-w-5xl mx-auto w-full">
        <h2 className="text-xs uppercase tracking-[0.2em] text-graphite mb-6">
          · From our congresses &amp; events
        </h2>
        <Carousel opts={{ align: "start", loop: images.length > 1 }} className="w-full">
          <CarouselContent>
            {images.map((url, index) => (
              <CarouselItem key={index} className="basis-full sm:basis-1/2 lg:basis-1/3">
                <div className="relative aspect-[4/3] overflow-hidden border-2 border-ink bg-neutral-100 group">
                  <LightboxTrigger
                    src={url}
                    alt={`Artchitectours event photo ${index + 1}`}
                    caption="Artchitectours events & congresses"
                  >
                    <img
                      src={url}
                      alt={`Artchitectours event photo ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </LightboxTrigger>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {images.length > 1 && (
            <>
              <CarouselPrevious className="border-2 border-ink bg-paper text-ink hover:bg-ink hover:text-paper -left-4 md:-left-12" />
              <CarouselNext className="border-2 border-ink bg-paper text-ink hover:bg-ink hover:text-paper -right-4 md:-right-12" />
            </>
          )}
        </Carousel>
      </div>
    </section>
  );
}
