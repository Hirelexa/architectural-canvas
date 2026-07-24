import { Link } from "@tanstack/react-router";
import type { DestinationOut } from "@/lib/api/types";
import { CoralBadge } from "./ui";
import { LightboxTrigger } from "./Lightbox";

interface DestinationCardProps {
  destination: DestinationOut;
  showCountry?: boolean;
  className?: string;
}

export function DestinationCard({
  destination: d,
  showCountry = false,
  className = "",
}: DestinationCardProps) {
  return (
    <div
      className={`group relative aspect-[4/3] border-2 border-ink -m-[1px] overflow-hidden bg-paper ${className}`}
    >
      <LightboxTrigger
        src={d.image}
        alt={`${d.name} architecture`}
        caption={`${d.name}, ${d.country}`}
        linkTo="/destinations/$slug"
        linkParams={{ slug: d.slug }}
        linkLabel="View destination →"
      >
        <img
          src={d.image}
          alt={`${d.name} architecture`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
          }}
        />
      </LightboxTrigger>

      {showCountry && (
        <div className="pointer-events-none absolute top-3 left-3">
          <span className="bg-ink text-paper text-[10px] uppercase tracking-widest px-2 py-1">
            {d.country}
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-4 flex justify-center">
        <Link
          to="/destinations/$slug"
          params={{ slug: d.slug }}
          className="transition-transform hover:scale-105 active:scale-95"
        >
          <CoralBadge>{d.name}</CoralBadge>
        </Link>
      </div>
    </div>
  );
}
