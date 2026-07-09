export interface TourMeta {
  label: string;
  value: string;
}

export interface Tour {
  slug: string;
  title: string;
  city: string;
  heroImage: string;
  gallery: string[];
  meta: TourMeta[];
  description: string[];
  relatedSlugs: string[];
  sourceUrl: string;
}

import abuDhabi1 from "@/assets/tours/abu-dhabi-1.jpg";
import abuDhabi2 from "@/assets/tours/abu-dhabi-2.jpg";
import dubaiCity1 from "@/assets/tours/dubai-city-1.jpg";
import dubaiVertMetro from "@/assets/tours/dubai-vert-metro.jpg";
import dubaiVertConcrete from "@/assets/tours/dubai-vert-concrete.jpg";
import dubaiVertOpus from "@/assets/tours/dubai-vert-opus.jpg";
import dubaiVertO14 from "@/assets/tours/dubai-vert-o14.jpg";
import dubaiVertLana from "@/assets/tours/dubai-vert-lana.jpg";
import dubaiVertLink from "@/assets/tours/dubai-vert-link.jpg";

export const TOURS: Tour[] = [
  {
    slug: "abu-dhabi-city-tour",
    title: "Abu Dhabi City Tour",
    city: "Abu Dhabi",
    heroImage: abuDhabi1,
    gallery: [abuDhabi1, abuDhabi2],
    meta: [
      { label: "Languages available", value: "EN · ES · FR · PT" },
      { label: "Minimum group size", value: "1" },
      { label: "Maximum group size", value: "20" },
      { label: "Duration", value: "4 hours" },
    ],
    description: [
      "Discover the attractions of Abu Dhabi, capital of the Emirates, known as the jewel of Arabia. On the way, it will pass through the port of Jebel Ali, which is the largest artificial harbor in the world. On arrival, we will make a stop to photograph the mosque Sheikh Zayed, the largest of the emirates, a spectacular masterpiece of architecture with a capacity of more than 40,000 faithful and which is the culmination of this tour.",
      "Continue towards the center through wide avenues, relaxing green spaces, beautiful parks and rows of trees until you reach the oldest building in the city, the Al Husn Palace, built in the 18th century.",
      "Enjoy a magnificent panoramic view of the modern city, after visiting the beautiful “Corniche” of Abu Dhabi. Then they will visit the historic village to explore the past and learn more about the country’s life before the discovery of oil.",
      "Enjoy this Abu Dhabi city tour in this magical place of the United Arab Emirates. Our tours are focused on architecture and urbanism and they are perfect for architecture lovers, experts and professionals as well as groups and student trips. Enjoy with Artchitectours guided visits around the world, made by professional guide-architects who will come along with us throughout the itinerary.",
    ],
    relatedSlugs: ["dubai-city-tour", "dubai-vertical-city-tour"],
    sourceUrl: "https://www.artchitectours.com/tour/abu-dhabi-city-tour/",
  },
  {
    slug: "dubai-city-tour",
    title: "Dubai City Tour",
    city: "Dubai",
    heroImage: dubaiCity1,
    gallery: [dubaiCity1],
    meta: [
      { label: "Languages available", value: "EN · ES · FR · PT" },
      { label: "Minimum group size", value: "1" },
      { label: "Maximum group size", value: "20" },
      { label: "Duration", value: "4 hours" },
    ],
    description: [
      "Dubai is a city that offers a new configuration at every stage, rich mix of old and new, is undoubtedly the main tourist destination in the Middle East. We go to the “Dubai Marina” area, which offers an exclusive environment for life, recreation and business. Then we will visit the largest artificial island in the world called The Palm Jumeirah. We will take a picture in front of the luxurious Atlantis The Palm.",
      "Our tour will take you on a journey that will show the old and new Dubai, we went to the spice market and the gold souk, the old Fahidi fortress, which is now the History Museum of Dubai, Jumeirah Mosque, an architectural landmark in Dubai.",
      "After this visit we went to the highest building in the world “BURJ KHALIFA”, located right next to the biggest mall in the world, the “Dubai Mall” where we finish our tour. In the Burj Khalifa, we will have the opportunity to experience “at the top” of the magnificent view towards the 4 cardinal points. Begin your vertical ascent to the viewing platform in one of your high-speed elevators, traveling at 10 meters per second.",
      "Like open doors, the floor-to-ceiling glass walls offer breathtaking views of the city, the desert and the ocean. You can visit the aquarium 50 meters long and discover the exotic wonders of the aquatic life of the region.",
      "Enjoy this Dubai city tour and discover this magical city of the United Arab Emirates. Our tours are focused on architecture and urbanism and they are perfect for architecture lovers, experts and professionals as well as groups and student trips. Enjoy with Artchitectours guided visits around the world, made by professional guide-architects who will come along with us throughout the itinerary.",
    ],
    relatedSlugs: ["abu-dhabi-city-tour", "dubai-vertical-city-tour"],
    sourceUrl: "https://www.artchitectours.com/tour/dubai-city-tour/",
  },
  {
    slug: "dubai-vertical-city-tour",
    title: "Dubai – An Elevated Tour of the Vertical City",
    city: "Dubai",
    heroImage: dubaiVertMetro,
    gallery: [
      dubaiVertMetro,
      dubaiVertConcrete,
      dubaiVertOpus,
      dubaiVertO14,
      dubaiVertLana,
      dubaiVertLink,
    ],
    meta: [
      { label: "Languages available", value: "SPA · ENG · FR · PT" },
      { label: "Customizable tour", value: "Yes" },
      { label: "Max. group size per guide", value: "25 pax" },
      { label: "Duration", value: "4 hours" },
    ],
    description: [
      "This tour proposes to explore the city of Dubai through one of its main contemporary urban axes: the Red Line of the Metro. Inaugurated in 2009, this infrastructure not only connects strategic points across the city, but also allows visitors to discover some of the most representative examples of cutting-edge architecture that have shaped Dubai’s vertical and futuristic skyline.",
      "The starting point will be Concrete, located in the Alserkal Avenue cultural district, an exhibition center designed by the renowned Dutch firm OMA. Being the first building the studio has developed in the United Arab Emirates, it stands out for its adaptive industrial structure, with movable panels that allow the interior space to be modified according to curatorial needs.",
      "From there, we will head to On Passive Metro Station, whose curved metallic design reflects the futuristic aesthetic of the city. The next stop will be Business Bay, where we find a group of iconic buildings: The Opus, by Zaha Hadid Architects, an architectural sculpture with a sculpted central void housing the ME by Meliá Hotel; O-14, by Reiser + Umemoto, an office building whose perforated concrete façade serves as its main structural element; and The Lana, a project by Foster + Partners that includes a luxury hotel and residences with views over the canal.",
      "We continue to Financial Centre Station, the nerve center of the financial district, home to the Emirates Financial Towers, a twin-tower complex connected by a glass-enclosed skybridge with gardens, as well as the Rose Rotana, designed by Khatib & Alami, one of the tallest hotels in the world.",
      "The tour concludes at Max Metro Station, to visit the One Za’abeel area in the city’s financial district, where we will explore The Link, designed by the Japanese firm Nikken Sekkei. This impressive complex features the longest cantilevered volume in the world: a structure suspended 100 meters high that connects two skyscrapers and houses restaurants, leisure spaces, and panoramic views.",
      "This itinerary, guided by a professional architect, offers a critical perspective on Dubai’s urban development, a city that has made architecture its identity marker and a tool for international projection. It is an immersive experience for those seeking to understand how design, infrastructure, and ambition intertwine in this 21st-century metropolis.",
      "Our tours are perfect for architecture lovers, experts, and professionals, but also for student groups. Enjoy Artchitectours, guided visits around the world led by professional architect-guides who accompany us throughout the entire itinerary.",
    ],
    relatedSlugs: ["dubai-city-tour", "abu-dhabi-city-tour"],
    sourceUrl: "https://www.artchitectours.com/tour/dubai-an-elevated-tour-of-the-vertical-city/",
  },
];

export const TOUR_BY_SLUG = Object.fromEntries(TOURS.map((t) => [t.slug, t]));
