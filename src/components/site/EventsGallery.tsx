import { useState, useEffect } from "react";
import { LightboxTrigger } from "./Lightbox";
import { Reveal } from "./Reveal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ZoomIn } from "lucide-react";

import confLondon2015 from "@/assets/events/CONFERENCIA_LONDON_ INTBAU 2015 -2.jpg";
import confLondon2016 from "@/assets/events/CONFERENCIA_LONDON_ INTBAU 2016.jpg";
import bcn2014 from "@/assets/events/IMG_20140430_135636 BCN.jpg";
import madrid2015 from "@/assets/events/IMG_20151021_124336 Madrid.jpg";
import intbau8 from "@/assets/events/INTBAU-8-1024x682.jpg";
import intbau121 from "@/assets/events/intbau.BMA-121.jpg";
import intbau122 from "@/assets/events/intbau.BMA-122 (1).jpg";
import intbau27 from "@/assets/events/intbau.BMA-27 London.jpg";
import intbau28 from "@/assets/events/intbau.BMA-28 London.jpg";
import intbau7 from "@/assets/events/intbau.BMA-7.jpg";

import { useLanguage } from "@/lib/i18n";

export interface EventPhoto {
  src: string;
  title: string;
  location: string;
}

export const EVENT_PHOTOS: EventPhoto[] = [
  {
    src: confLondon2015,
    title: "INTBAU International Architecture Conference",
    location: "London · 2015",
  },
  {
    src: confLondon2016,
    title: "Global Architecture & Urbanism Congress",
    location: "London · 2016",
  },
  {
    src: bcn2014,
    title: "Architecture & Design Congress",
    location: "Barcelona · 2014",
  },
  {
    src: madrid2015,
    title: "Urban Planning & Construction Summit",
    location: "Madrid · 2015",
  },
  {
    src: intbau8,
    title: "INTBAU Architecture Workshops & Assembly",
    location: "London",
  },
  {
    src: intbau121,
    title: "Heritage & Contemporary Architecture Keynote",
    location: "London",
  },
  {
    src: intbau122,
    title: "International Delegate Assembly & Congress",
    location: "London",
  },
  {
    src: intbau27,
    title: "INTBAU Architecture Conference Sessions",
    location: "London",
  },
  {
    src: intbau28,
    title: "Architecture Congress Delegate Forum",
    location: "London",
  },
  {
    src: intbau7,
    title: "Urban Design Panel & Keynote Lectures",
    location: "London",
  },
];

export function EventsGallery() {
  const { t } = useLanguage();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <Reveal as="section" className="border-b-2 border-ink bg-paper text-ink px-6 md:px-12 py-10 md:py-14">
      <div className="max-w-5xl mx-auto w-full">
        {/* Header with Title and Slide Counter */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b-2 border-ink gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-graphite font-mono">
              {t("events.gallery_eyebrow", "· EVENT GALLERY")}
            </p>
            <h2 className="font-bold text-xl md:text-2xl uppercase tracking-wider mt-1">
              {t("events.gallery_heading", "From our congresses & architecture events")}
            </h2>
          </div>
          {count > 0 && (
            <div className="font-mono text-xs uppercase tracking-widest text-graphite self-start sm:self-end">
              <span>{String(current + 1).padStart(2, "0")}</span>
              <span className="mx-1 text-graphite/40">/</span>
              <span>{String(count).padStart(2, "0")}</span>
            </div>
          )}
        </div>

        {/* Carousel */}
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full relative"
        >
          <CarouselContent className="-ml-3 md:-ml-4">
            {EVENT_PHOTOS.map((photo, index) => (
              <CarouselItem
                key={index}
                className="pl-3 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3"
              >
                <div className="group relative aspect-[4/3] overflow-hidden border-2 border-ink bg-paper select-none">
                  <LightboxTrigger
                    src={photo.src}
                    alt={photo.title}
                    caption={`${photo.title} — ${photo.location}`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Location Badge */}
                    <div className="absolute top-3 left-3 pointer-events-none z-10">
                      <span className="bg-ink/90 text-paper text-[10px] uppercase font-mono tracking-widest px-2 py-1 border border-paper/20">
                        {photo.location}
                      </span>
                    </div>

                    {/* Hover Zoom Icon */}
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                      <span className="bg-ink/80 text-white p-1.5 rounded-full flex items-center justify-center">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    {/* Bottom Title Overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/60 to-transparent p-4 pt-8 transition-opacity duration-300">
                      <p className="text-white text-xs font-mono font-bold uppercase tracking-wider line-clamp-2">
                        {photo.title}
                      </p>
                    </div>
                  </LightboxTrigger>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Navigation Arrows */}
          <div className="flex items-center justify-end gap-3 mt-6">
            <CarouselPrevious
              variant="default"
              className="static translate-y-0 h-9 w-9 rounded-md border-2 border-ink bg-paper text-ink hover:bg-coral hover:text-white hover:border-coral transition-colors"
            />
            <CarouselNext
              variant="default"
              className="static translate-y-0 h-9 w-9 rounded-md border-2 border-ink bg-paper text-ink hover:bg-coral hover:text-white hover:border-coral transition-colors"
            />
          </div>
        </Carousel>
      </div>
    </Reveal>
  );
}
