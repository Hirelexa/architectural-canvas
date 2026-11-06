import { Link } from "@tanstack/react-router";
import type { DestinationOut } from "@/lib/api/types";
import { CoralBadge } from "./ui";
import { LightboxTrigger } from "./Lightbox";
import { track } from "@/lib/analytics";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";

interface DestinationCardProps {
  destination: DestinationOut;
  showCountry?: boolean;
  className?: string;
}

const DESTINATION_FALLBACKS: Record<string, string> = {
  barcelona:
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&auto=format&fit=crop",
  "barcelona-4": "https://www.artchitectours.com/wp-content/uploads/2017/02/bcn.jpg",
  benidorm:
    "https://images.unsplash.com/photo-1583200424559-99446d32bf64?w=800&auto=format&fit=crop",
  brasilia:
    "https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?w=800&auto=format&fit=crop",
  "bras-lia": "http://www.artchitectours.com/wp-content/uploads/2017/02/tours-in-brasilia-001.jpg",
  "canc-n":
    "https://images.unsplash.com/photo-1510097467424-192d713fd8b2?w=800&auto=format&fit=crop",
  chile: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=800&auto=format&fit=crop",
  copenhague:
    "https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=800&auto=format&fit=crop",
  "copenhagen-2":
    "http://www.artchitectours.com/wp-content/uploads/2017/02/tours-in-copenhagen-001.jpg",
  "denmark-sweden":
    "https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=800&auto=format&fit=crop",
  france: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop",
  "glasgow-and-edinburgh":
    "https://images.unsplash.com/photo-1579893976281-a9f8f4a1325c?w=800&auto=format&fit=crop",
  granada:
    "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&auto=format&fit=crop",
  greece: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&auto=format&fit=crop",
  guanajuato:
    "https://images.unsplash.com/photo-1512815046277-70a213e4b789?w=800&auto=format&fit=crop",
  india: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&auto=format&fit=crop",
  hyb: "https://images.unsplash.com/photo-1605469237567-a39930679526?w=800&auto=format&fit=crop",
  newdelhi:
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&auto=format&fit=crop",
  "new-delhi": "https://www.artchitectours.com/wp-content/uploads/2017/03/Nueva-Delhi-1.jpg",
  ahmedabad: "https://www.artchitectours.com/wp-content/uploads/2017/03/ahmedabad3.jpg",
  chandigarh: "https://www.artchitectours.com/wp-content/uploads/2018/04/chandigarh.jpg",
  italy: "https://images.unsplash.com/photo-1520440229-6469a149ac59?w=800&auto=format&fit=crop",
  marseille:
    "https://images.unsplash.com/photo-1589705900592-8051726a4540?w=800&auto=format&fit=crop",
  mexico: "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=800&auto=format&fit=crop",
  peru: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800&auto=format&fit=crop",
  portugal: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&auto=format&fit=crop",
  recife: "https://images.unsplash.com/photo-1598970434795-0c54fe7c0648?w=800&auto=format&fit=crop",
  switzerland:
    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800&auto=format&fit=crop",
  sydney: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop",
  tacubaya:
    "https://images.unsplash.com/photo-1585464231875-d9ef1f5ad396?w=800&auto=format&fit=crop",
  tlatelolco:
    "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=800&auto=format&fit=crop",
  utrecht:
    "https://images.unsplash.com/photo-1584646098378-0874589d76b1?w=800&auto=format&fit=crop",
  zacatecas:
    "https://images.unsplash.com/photo-1512815046277-70a213e4b789?w=800&auto=format&fit=crop",
};

const COUNTRY_FALLBACKS: Record<string, string> = {
  india: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&auto=format&fit=crop",
  spain: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&auto=format&fit=crop",
  france: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop",
  italy: "https://images.unsplash.com/photo-1520440229-6469a149ac59?w=800&auto=format&fit=crop",
  brazil: "https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?w=800&auto=format&fit=crop",
  mexico: "https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=800&auto=format&fit=crop",
  germany:
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop",
  japan: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop",
  australia:
    "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop",
};

export function getDestinationImageUrl(d: DestinationOut): string {
  if (d.image && !d.image.startsWith("data:image/svg") && d.image.trim() !== "") {
    return d.image;
  }
  const slugKey = d.slug?.toLowerCase();
  if (slugKey && DESTINATION_FALLBACKS[slugKey]) {
    return DESTINATION_FALLBACKS[slugKey];
  }
  const nameKey = d.name?.toLowerCase().trim();
  if (nameKey && DESTINATION_FALLBACKS[nameKey]) {
    return DESTINATION_FALLBACKS[nameKey];
  }
  const countryKey = d.country?.toLowerCase().trim();
  if (countryKey && COUNTRY_FALLBACKS[countryKey]) {
    return COUNTRY_FALLBACKS[countryKey];
  }
  return "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop";
}

export function DestinationCard({
  destination: d,
  showCountry = false,
  className = "",
}: DestinationCardProps) {
  const imageUrl = getDestinationImageUrl(d);

  return (
    <div
      className={`group relative aspect-[4/3] border-2 border-ink -m-[1px] overflow-hidden bg-paper ${className}`}
    >
      <LightboxTrigger
        src={imageUrl}
        alt={`${d.name} architecture`}
        caption={`${d.name}, ${d.country}`}
        linkTo="/destinations/$slug"
        linkParams={{ slug: d.slug }}
        linkLabel="View destination →"
      >
        <img
          src={optimizedSrc(imageUrl, 800)}
          srcSet={srcSetFor(imageUrl)}
          sizes={SIZES.cardThird}
          width={800}
          height={600}
          alt={`${d.name} architecture`}
          loading="lazy"
          decoding="async"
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
          onClick={() => track("select_destination", { destination: d.slug, country: d.country })}
          className="transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/70 rounded-2xl"
          aria-label={`${d.name}, ${d.country}`}
        >
          <CoralBadge>{d.name}</CoralBadge>
        </Link>
      </div>
    </div>
  );
}
