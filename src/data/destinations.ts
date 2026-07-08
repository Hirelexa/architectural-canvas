export interface Destination {
  slug: string;
  name: string;
  country: string;
  image: string;
  description: string;
}

import copenhagen from "@/assets/dest-copenhagen.jpg";
import milan from "@/assets/dest-milan.jpg";
import karuizawa from "@/assets/dest-karuizawa.jpg";
import oslo from "@/assets/dest-oslo.jpg";
import buenosaires from "@/assets/dest-buenosaires.jpg";

export const DESTINATIONS: Destination[] = [
  {
    slug: "copenhagen",
    name: "Copenhagen",
    country: "Denmark",
    image: copenhagen,
    description:
      "Capital of Denmark and a laboratory of contemporary Nordic architecture. From BIG's 8 House and CopenHill to Jørn Utzon's legacy, Copenhagen mixes livable urbanism with radical building forms.",
  },
  {
    slug: "milan",
    name: "Milan",
    country: "Italy",
    image: milan,
    description:
      "Italy's design capital, home to the Salone del Mobile, Fondazione Prada, Bosco Verticale and a century of modernist heritage that still shapes European architecture.",
  },
  {
    slug: "karuizawa",
    name: "Karuizawa",
    country: "Japan",
    image: karuizawa,
    description:
      "A resort town in the Nagano mountains that hosts some of the most refined contemporary Japanese architecture, from SANAA's Hiroshi Senju Museum to Yasuhiro Yamashita's private houses.",
  },
  {
    slug: "oslo",
    name: "Oslo",
    country: "Norway",
    image: oslo,
    description:
      "A Nordic capital transformed by its waterfront: Snøhetta's Opera House, the Munch museum, Astrup Fearnley by Renzo Piano and the timber ambition of Bjørvika.",
  },
  {
    slug: "buenos-aires",
    name: "Buenos Aires",
    country: "Argentina",
    image: buenosaires,
    description:
      "A South American metropolis layered with Beaux-Arts, rationalist and Latin American modernism. Home to works by Clorindo Testa, Le Corbusier's Curutchet House and Puerto Madero.",
  },
];

export const DESTINATION_BY_SLUG = Object.fromEntries(
  DESTINATIONS.map((d) => [d.slug, d]),
);