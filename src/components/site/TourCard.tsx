import { useState, useEffect, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import type { TourListItem } from "@/lib/api/types";
import { CoralBadge } from "./ui";
import { LightboxTrigger } from "./Lightbox";

interface TourCardProps {
  tour: TourListItem;
  className?: string;
}

export function TourCard({ tour, className = "" }: TourCardProps) {
  const images = useMemo(() => {
    const galleryImages = (tour.gallery || []).filter(Boolean);
    return galleryImages.length > 0 ? galleryImages : [tour.heroImage];
  }, [tour.gallery, tour.heroImage]);

  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images]);

  const activeImage = images[currentIdx] || tour.heroImage;

  return (
    <div
      className={`group relative aspect-[4/3] border-2 border-ink -m-[1px] overflow-hidden bg-paper ${className}`}
    >
      <LightboxTrigger
        src={activeImage}
        alt={tour.title}
        caption={tour.city}
        linkTo="/tour/$slug"
        linkParams={{ slug: tour.slug }}
        linkLabel="View tour →"
      >
        <img
          key={currentIdx}
          src={activeImage}
          alt={tour.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-in-out opacity-95 animate-in fade-in duration-300 group-hover:scale-105 group-hover:opacity-100"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
          }}
        />
      </LightboxTrigger>

      <div className="pointer-events-none absolute top-3 left-3">
        <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-1">
          {tour.city}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-4 flex justify-center px-3 max-w-full">
        <Link
          to="/tour/$slug"
          params={{ slug: tour.slug }}
          className="transition-transform hover:scale-105 active:scale-95 max-w-full block"
        >
          <CoralBadge className="max-w-full !inline-block !text-left truncate whitespace-nowrap overflow-hidden text-ellipsis">
            {tour.title}
          </CoralBadge>
        </Link>
      </div>
    </div>
  );
}
