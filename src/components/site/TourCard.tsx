import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "@tanstack/react-router";
import type { TourListItem } from "@/lib/api/types";
import { CoralBadge } from "./ui";
import { useLanguage } from "@/lib/i18n";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";

interface TourCardProps {
  tour: TourListItem;
  className?: string;
}

export function TourCard({ tour, className = "" }: TourCardProps) {
  const { t } = useLanguage();
  const images = useMemo(() => {
    const galleryImages = (tour.gallery || []).filter(Boolean);
    return galleryImages.length > 0 ? galleryImages : [tour.heroImage];
  }, [tour.gallery, tour.heroImage]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [nextIdx, setNextIdx] = useState(images.length > 1 ? 1 : 0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const directionRef = useRef(1); // 1 = forward, -1 = backward

  useEffect(() => {
    if (images.length <= 1) return;
    let timeoutId: NodeJS.Timeout;

    const interval = setInterval(() => {
      const targetIdx = currentIdx + directionRef.current;

      let newDirection = directionRef.current;
      if (targetIdx >= images.length - 1) {
        newDirection = -1;
      } else if (targetIdx <= 0) {
        newDirection = 1;
      }

      setNextIdx(targetIdx);
      setIsTransitioning(true);

      timeoutId = setTimeout(() => {
        setCurrentIdx(targetIdx);
        directionRef.current = newDirection;

        let futureIdx = targetIdx + newDirection;
        if (futureIdx >= images.length) {
          futureIdx = Math.max(0, images.length - 2);
        } else if (futureIdx < 0) {
          futureIdx = Math.min(images.length - 1, 1);
        }

        setNextIdx(futureIdx);
        setIsTransitioning(false);
      }, 700);
    }, 4000);

    return () => {
      clearInterval(interval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [images, currentIdx]);

  if (images.length <= 1) {
    const activeImage = images[0] || tour.heroImage;
    return (
      <Link
        to="/tour/$slug"
        params={{ slug: tour.slug }}
        aria-label={tour.title}
        className={`group relative block cursor-pointer aspect-[4/3] sm:aspect-[16/11] border-2 border-ink -m-[1px] overflow-hidden bg-paper focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-coral/70 ${className}`}
      >
        <div className="absolute inset-0">
          <img
            src={optimizedSrc(activeImage, 800)}
            srcSet={srcSetFor(activeImage)}
            sizes={SIZES.card}
            width={800}
            height={600}
            alt={tour.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-95 transition-all duration-500 ease-in-out group-hover:scale-105 group-hover:opacity-100"
            onError={(e) => {
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
            }}
          />
        </div>

        <div className="pointer-events-none absolute top-2.5 left-2.5 z-10">
          <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-1">
            {tour.city}
          </span>
        </div>

        {tour.is_new && (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-20">
            <span className="bg-coral text-coral-foreground text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-md border border-white/30 backdrop-blur-sm">
              {t("badge.new", "NEW")}
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-2.5 sm:bottom-3 flex justify-center px-2.5 max-w-full z-10">
          <span className="transition-transform group-hover:scale-105 group-active:scale-95 max-w-full block">
            <CoralBadge className="max-w-full !inline-block !text-left truncate whitespace-nowrap overflow-hidden text-ellipsis !text-[11px] sm:!text-xs !py-1 !px-2.5">
              {tour.title}
            </CoralBadge>
          </span>
        </div>
      </Link>
    );
  }

  const currentImage = images[currentIdx] || tour.heroImage;
  const nextImage = images[nextIdx] || tour.heroImage;

  return (
    <Link
      to="/tour/$slug"
      params={{ slug: tour.slug }}
      aria-label={tour.title}
      className={`group relative block cursor-pointer aspect-[4/3] sm:aspect-[16/11] border-2 border-ink -m-[1px] overflow-hidden bg-paper focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-coral/70 ${className}`}
    >
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 flex flex-row"
          style={{
            width: "200%",
            transform: isTransitioning ? "translateX(-50%)" : "translateX(0%)",
            transition: isTransitioning ? "transform 700ms ease-in-out" : "none",
          }}
        >
          <div className="relative h-full w-1/2">
            <img
              src={optimizedSrc(currentImage, 800)}
              srcSet={srcSetFor(currentImage)}
              sizes={SIZES.card}
              width={800}
              height={600}
              alt={`${tour.title} - Active`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-95 transition-all duration-500 ease-in-out group-hover:scale-105 group-hover:opacity-100"
              onError={(e) => {
                e.currentTarget.src =
                  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
              }}
            />
          </div>
          <div className="relative h-full w-1/2">
            <img
              src={optimizedSrc(nextImage, 800)}
              srcSet={srcSetFor(nextImage)}
              sizes={SIZES.card}
              width={800}
              height={600}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-95 transition-all duration-500 ease-in-out group-hover:scale-105 group-hover:opacity-100"
              onError={(e) => {
                e.currentTarget.src =
                  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
              }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute top-2.5 left-2.5 z-10">
        <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-1">
          {tour.city}
        </span>
      </div>

      {tour.is_new && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-20">
          <span className="bg-coral text-coral-foreground text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-md border border-white/30 backdrop-blur-sm">
            {t("badge.new", "NEW")}
          </span>
        </div>
      )}

      <div
        className={`absolute top-2.5 ${tour.is_new ? "right-14" : "right-2.5"} flex gap-1 z-10 bg-ink/40 px-2 py-1 rounded-full backdrop-blur-sm pointer-events-none transition-all`}
      >
        {images.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
              idx === currentIdx ? "bg-coral" : "bg-paper/50"
            }`}
          />
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-2.5 sm:bottom-3 flex justify-center px-2.5 max-w-full z-10">
        <span className="transition-transform group-hover:scale-105 group-active:scale-95 max-w-full block">
          <CoralBadge className="max-w-full !inline-block !text-left truncate whitespace-nowrap overflow-hidden text-ellipsis !text-[11px] sm:!text-xs !py-1 !px-2.5">
            {tour.title}
          </CoralBadge>
        </span>
      </div>
    </Link>
  );
}
