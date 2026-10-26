import type { Destination, GalleryImage, Review, TourPackage } from "@/types";
import { img } from "./images";

/**
 * Mock data layer. Everything here is shaped exactly like the future API
 * responses, so `src/services/api.ts` can swap to real endpoints without
 * touching a single component.
 */

const baseExtras = {
  included: [
    "Return economy flight tickets",
    "Hotel accommodation with daily breakfast",
    "Airport transfers in private vehicle",
    "Guided sightseeing tours as per itinerary",
    "All applicable taxes and service charges",
  ],
  excluded: [
    "Visa fees and travel insurance",
    "Lunch and dinner unless specified",
    "Personal expenses and tips",
    "Optional activities and upgrades",
  ],
  importantInfo: [
    "Passport must be valid for at least 6 months from travel date.",
    "Prices are per person on twin sharing basis.",
    "Itinerary may be adjusted due to weather or local conditions.",
  ],
  terms: [
    "Booking is confirmed only after advance payment is received.",
    "Rates are subject to availability at the time of confirmation.",
    "Peak season and holiday surcharges may apply.",
  ],
  cancellationPolicy: [
    "30+ days before departure — 90% refund of the paid amount.",
    "15–29 days before departure — 50% refund.",
    "Less than 14 days before departure — non refundable.",
  ],
  faq: [
    {
      question: "Can this package be customised?",
      answer:
        "Yes. Every itinerary can be tailored — hotel category, duration, add-on excursions and flight class.",
    },
    {
      question: "How do I confirm my booking?",
      answer:
        "Send an enquiry and our travel consultant will share a detailed quotation and payment link within 24 hours.",
    },
    {
      question: "Do you assist with visa processing?",
      answer:
        "We guide you through documentation and can process visas for most destinations.",
    },
  ],
};

export const packages: TourPackage[] = [
  {
    id: "pkg-1",
    slug: "dubai-4-days",
    title: "Dubai Escape",
    destination: "Dubai",
    country: "United Arab Emirates",
    categories: ["International", "Family", "Luxury", "Weekend"],
    days: 4,
    nights: 3,
    price: 2499,
    rating: 4.8,
    reviewCount: 126,
    popularity: 98,
    createdAt: "2026-05-02",
    shortDescription:
      "Skyline views, desert dunes and world-class shopping in a compact long-weekend escape.",
    overview:
      "Four days built around the very best of Dubai — the observation deck of Burj Khalifa, a golden-hour desert safari, the old souks of Deira and a full free day for the beach or the malls. Perfect for first-time visitors and families.",
    highlights: [
      "Burj Khalifa Level 124 entry",
      "Evening desert safari with BBQ dinner",
      "Dubai Marina dhow cruise",
      "Old Dubai & Gold Souk walking tour",
    ],
    images: [img.dubai, img.parallax, img.hero],
    itinerary: [
      {
        day: 1,
        title: "Arrival & Marina Nights",
        description:
          "Airport pickup, hotel check-in and an evening dhow cruise along Dubai Marina.",
      },
      {
        day: 2,
        title: "City Tour & Burj Khalifa",
        description:
          "Guided city tour, Dubai Mall, fountain show and Level 124 observation deck.",
      },
      {
        day: 3,
        title: "Desert Safari",
        description:
          "Free morning, afternoon dune bashing, camel ride and BBQ dinner under the stars.",
      },
      {
        day: 4,
        title: "Souks & Departure",
        description:
          "Old Dubai heritage walk, last-minute shopping and airport transfer.",
      },
    ],
    hotel: "4★ city hotel in Deira or Bur Dubai (5★ upgrade available)",
    transportation:
      "Private air-conditioned vehicle for all transfers and tours",
    flightInfo: "Return economy flights from Riyadh / Jeddah / Dammam",
    availability: "Year round — best from October to April",
    featured: true,
    published: true,
    ...baseExtras,
  },
  {
    id: "pkg-2",
    slug: "maldives-5-days",
    title: "Maldives Honeymoon Retreat",
    destination: "Maldives",
    country: "Maldives",
    categories: ["International", "Honeymoon", "Luxury"],
    days: 5,
    nights: 4,
    price: 6899,
    discountPrice: 6199,
    rating: 4.9,
    reviewCount: 84,
    popularity: 95,
    createdAt: "2026-06-11",
    shortDescription:
      "An overwater villa, a private sandbank dinner and four days of turquoise silence.",
    overview:
      "Designed for couples. Speedboat transfer to a private island resort, an overwater villa with direct lagoon access, a candlelit sandbank dinner and a sunset dolphin cruise.",
    highlights: [
      "Overwater villa with lagoon access",
      "Private sandbank candlelit dinner",
      "Sunset dolphin cruise",
      "Complimentary couples spa session",
    ],
    images: [img.maldives, img.hero, img.thailand],
    itinerary: [
      {
        day: 1,
        title: "Arrival in Malé",
        description: "Speedboat transfer to the resort and welcome dinner.",
      },
      {
        day: 2,
        title: "Lagoon Day",
        description:
          "Snorkelling in the house reef and an afternoon couples spa session.",
      },
      {
        day: 3,
        title: "Sandbank Escape",
        description:
          "Private sandbank picnic followed by a candlelit dinner on the beach.",
      },
      {
        day: 4,
        title: "Dolphin Cruise",
        description:
          "Morning at leisure, sunset dolphin cruise with sparkling wine.",
      },
      {
        day: 5,
        title: "Departure",
        description:
          "Breakfast and speedboat transfer to Velana International Airport.",
      },
    ],
    hotel: "5★ private island resort — overwater villa",
    transportation: "Shared speedboat / seaplane transfers",
    flightInfo: "Return economy flights with one stop",
    availability: "Year round — driest season January to April",
    featured: true,
    published: true,
    ...baseExtras,
  },
  {
    id: "pkg-3",
    slug: "turkey-7-days",
    title: "Turkey Grand Tour",
    destination: "Cappadocia & Istanbul",
    country: "Turkey",
    categories: ["International", "Family", "Adventure"],
    days: 7,
    nights: 6,
    price: 4350,
    rating: 4.7,
    reviewCount: 152,
    popularity: 92,
    createdAt: "2026-04-18",
    shortDescription:
      "Balloons over Cappadocia, Bosphorus sunsets and the bazaars of old Istanbul.",
    overview:
      "A week across two of Turkey's icons. Istanbul's Ottoman heart, a domestic flight to Cappadocia for the balloon-filled sunrise, underground cities and valley hikes.",
    highlights: [
      "Sunrise hot air balloon flight (optional)",
      "Hagia Sophia & Blue Mosque guided tour",
      "Bosphorus dinner cruise",
      "Göreme open-air museum & underground city",
    ],
    images: [img.turkey, img.europe, img.parallax],
    itinerary: [
      {
        day: 1,
        title: "Arrive Istanbul",
        description: "Transfer and evening walk through Sultanahmet.",
      },
      {
        day: 2,
        title: "Old City Tour",
        description:
          "Hagia Sophia, Blue Mosque, Topkapi Palace and the Grand Bazaar.",
      },
      {
        day: 3,
        title: "Bosphorus",
        description: "Cruise between two continents with dinner on board.",
      },
      {
        day: 4,
        title: "Fly to Cappadocia",
        description:
          "Domestic flight, cave hotel check-in and pottery workshop.",
      },
      {
        day: 5,
        title: "Balloons & Valleys",
        description:
          "Optional sunrise balloon flight, Göreme museum and Love Valley.",
      },
      {
        day: 6,
        title: "Underground City",
        description: "Derinkuyu underground city and Avanos craft village.",
      },
      {
        day: 7,
        title: "Departure",
        description: "Transfer to Kayseri airport for the return flight.",
      },
    ],
    hotel: "4★ hotels in Istanbul, boutique cave hotel in Cappadocia",
    transportation: "Private coach plus one domestic flight",
    flightInfo: "Return international flights + Istanbul–Kayseri sector",
    availability: "March to November",
    featured: true,
    published: true,
    ...baseExtras,
  },
  {
    id: "pkg-4",
    slug: "alula-weekend",
    title: "AlUla Desert Weekend",
    destination: "AlUla",
    country: "Saudi Arabia",
    categories: ["Domestic", "Weekend", "Adventure", "Budget"],
    days: 3,
    nights: 2,
    price: 1290,
    rating: 4.6,
    reviewCount: 61,
    popularity: 80,
    createdAt: "2026-07-01",
    shortDescription:
      "Hegra's tombs, Elephant Rock at sunset and a night under the desert sky.",
    overview:
      "A short domestic escape into Saudi Arabia's most cinematic landscape — UNESCO-listed Hegra, the old town of AlUla and stargazing in Gharameel.",
    highlights: [
      "Hegra UNESCO site guided tour",
      "Elephant Rock sunset",
      "AlUla Old Town heritage walk",
      "Desert stargazing experience",
    ],
    images: [img.saudi, img.parallax, img.hero],
    itinerary: [
      {
        day: 1,
        title: "Arrival & Old Town",
        description: "Transfer, check-in and an evening in AlUla Old Town.",
      },
      {
        day: 2,
        title: "Hegra & Elephant Rock",
        description: "Guided Hegra tour, lunch and sunset at Elephant Rock.",
      },
      {
        day: 3,
        title: "Stargazing & Return",
        description: "Morning at leisure and transfer to the airport.",
      },
    ],
    hotel: "4★ resort in AlUla",
    transportation: "Private 4x4 with driver",
    flightInfo: "Domestic flights available on request",
    availability: "October to April",
    featured: true,
    published: true,
    ...baseExtras,
  },
  {
    id: "pkg-5",
    slug: "thailand-6-days",
    title: "Thailand Islands & Bangkok",
    destination: "Phuket & Bangkok",
    country: "Thailand",
    categories: ["International", "Family", "Budget", "Adventure"],
    days: 6,
    nights: 5,
    price: 3150,
    rating: 4.5,
    reviewCount: 208,
    popularity: 88,
    createdAt: "2026-03-22",
    shortDescription:
      "Limestone bays, island hopping and the buzz of Bangkok in one trip.",
    overview:
      "Phi Phi island hopping by speedboat, Phang Nga Bay sea canoeing, then a fast train of temples, markets and rooftop views in Bangkok.",
    highlights: [
      "Phi Phi islands speedboat tour",
      "Phang Nga Bay sea canoeing",
      "Grand Palace & Wat Arun",
      "Chao Phraya dinner cruise",
    ],
    images: [img.thailand, img.maldives, img.hero],
    itinerary: [
      {
        day: 1,
        title: "Arrive Phuket",
        description: "Transfer to the beach resort and free evening.",
      },
      {
        day: 2,
        title: "Phi Phi Islands",
        description: "Full-day speedboat tour with lunch and snorkelling.",
      },
      {
        day: 3,
        title: "Phang Nga Bay",
        description: "Sea canoeing among the limestone karsts.",
      },
      {
        day: 4,
        title: "Fly to Bangkok",
        description:
          "Domestic flight, hotel check-in and Asiatique night market.",
      },
      {
        day: 5,
        title: "Temples & River",
        description: "Grand Palace, Wat Arun and a Chao Phraya dinner cruise.",
      },
      {
        day: 6,
        title: "Departure",
        description: "Shopping morning and airport transfer.",
      },
    ],
    hotel: "4★ beach resort in Phuket, 4★ city hotel in Bangkok",
    transportation: "Private transfers and shared tour boats",
    flightInfo: "Return flights + Phuket–Bangkok sector",
    availability: "November to April",
    featured: false,
    published: true,
    ...baseExtras,
  },
  {
    id: "pkg-6",
    slug: "europe-9-days",
    title: "Alpine Europe Discovery",
    destination: "Switzerland & France",
    country: "Europe",
    categories: ["International", "Luxury", "Family", "Honeymoon"],
    days: 9,
    nights: 8,
    price: 11200,
    discountPrice: 9990,
    rating: 4.9,
    reviewCount: 47,
    popularity: 90,
    createdAt: "2026-02-09",
    shortDescription:
      "Snow peaks, lake towns and Paris — the classic grand European loop.",
    overview:
      "Nine days from Zurich to Paris by scenic rail. Jungfraujoch, Lucerne's lakefront, Interlaken adventure sports and three nights in Paris.",
    highlights: [
      "Jungfraujoch — Top of Europe",
      "Mount Titlis cable car",
      "Scenic first-class rail journeys",
      "Seine river cruise & Eiffel Tower",
    ],
    images: [img.europe, img.turkey, img.parallax],
    itinerary: [
      {
        day: 1,
        title: "Arrive Zurich",
        description: "Transfer to Lucerne and lakeside evening walk.",
      },
      {
        day: 2,
        title: "Mount Titlis",
        description: "Rotair cable car and Glacier Cave.",
      },
      {
        day: 3,
        title: "Interlaken",
        description: "Transfer and free afternoon for adventure activities.",
      },
      {
        day: 4,
        title: "Jungfraujoch",
        description: "Cogwheel train to the Top of Europe.",
      },
      {
        day: 5,
        title: "To Paris",
        description: "High-speed TGV to Paris and evening at leisure.",
      },
      {
        day: 6,
        title: "Paris City Tour",
        description: "Louvre exterior, Champs-Élysées and Eiffel Tower summit.",
      },
      {
        day: 7,
        title: "Versailles",
        description: "Day trip to the Palace of Versailles.",
      },
      {
        day: 8,
        title: "Seine & Shopping",
        description: "River cruise and Galeries Lafayette.",
      },
      {
        day: 9,
        title: "Departure",
        description: "Transfer to Charles de Gaulle airport.",
      },
    ],
    hotel: "4★ central hotels throughout",
    transportation: "First-class Swiss rail pass and private coach transfers",
    flightInfo: "Return flights into Zurich, out of Paris",
    availability: "April to October",
    featured: false,
    published: true,
    ...baseExtras,
  },
];

// Local catalogue used only when a live backend has not been configured.
// Live Supabase records always remain the source of truth in services/api.ts.
type CatalogueTrip = {
  slug: string;
  title: string;
  destination: string;
  country: string;
  days: number;
  nights: number;
  price: number;
  image: string;
  description: string;
  stops: string[];
  categories?: TourPackage["categories"];
};

const catalogue: CatalogueTrip[] = [
  {
    slug: "abha-highlands",
    title: "Abha Scenic Highlands",
    destination: "Abha",
    country: "Saudi Arabia",
    days: 4,
    nights: 3,
    price: 2499,
    image: img.parallax,
    description:
      "A slower journey through the mountain air, villages and green horizons of the Asir highlands.",
    stops: [
      "Arrive in Abha",
      "Asir mountain viewpoints",
      "Rijal Almaa heritage village",
      "Local market and departure",
    ],
  },
  {
    slug: "al-baha-heritage",
    title: "Al Baha Heritage Escape",
    destination: "Al Baha",
    country: "Saudi Arabia",
    days: 3,
    nights: 2,
    price: 1899,
    image: img.parallax,
    description:
      "Discover stone villages, forest trails and the terraced landscapes around Al Baha.",
    stops: [
      "Arrival and Raghadan Forest",
      "Dhee Ayn village",
      "Mountain viewpoints and departure",
    ],
  },
  {
    slug: "taif-rose-valley",
    title: "Taif Rose Valley & Peaks",
    destination: "Taif",
    country: "Saudi Arabia",
    days: 3,
    nights: 2,
    price: 1799,
    image: img.parallax,
    description:
      "Cool mountain roads, rose-growing country and relaxed evenings above the clouds.",
    stops: [
      "Arrival in Taif",
      "Al Hada and rose farms",
      "Souk visit and departure",
    ],
  },
  {
    slug: "jizan-mountain-trails",
    title: "Jizan Mountain Trails",
    destination: "Jizan",
    country: "Saudi Arabia",
    days: 4,
    nights: 3,
    price: 2299,
    image: img.saudi,
    description:
      "Explore the terraces of Fayfa and the dramatic landscapes of southwest Saudi Arabia.",
    stops: [
      "Arrival and Jizan waterfront",
      "Fayfa mountain villages",
      "Wadi Lajab excursion",
      "Free morning and departure",
    ],
  },
  {
    slug: "riyadh-city-escape",
    title: "Riyadh City & Heritage",
    destination: "Riyadh",
    country: "Saudi Arabia",
    days: 4,
    nights: 3,
    price: 1999,
    image: img.saudi,
    description:
      "Meet a capital where contemporary architecture, traditional souks and Diriyah tell a connected story.",
    stops: [
      "Arrival and city evening",
      "Diriyah heritage district",
      "City landmarks and local markets",
      "Departure",
    ],
  },
  {
    slug: "jeddah-red-sea",
    title: "Jeddah Red Sea Getaway",
    destination: "Jeddah",
    country: "Saudi Arabia",
    days: 3,
    nights: 2,
    price: 2199,
    image: img.maldives,
    description:
      "Wander the lanes of Al Balad, pause along the Corniche and make time for the Red Sea.",
    stops: [
      "Arrival and Corniche",
      "Al Balad heritage walk",
      "Seaside morning and departure",
    ],
  },
  {
    slug: "farasan-island-escape",
    title: "Farasan Island Escape",
    destination: "Farasan Islands",
    country: "Saudi Arabia",
    days: 3,
    nights: 2,
    price: 1999,
    image: img.hero,
    description:
      "An island break shaped by coral waters, quiet beaches and the natural beauty of the Red Sea.",
    stops: [
      "Arrival and island transfer",
      "Coast and island discovery",
      "Return transfer and departure",
    ],
  },
  {
    slug: "bali-island-getaway",
    title: "Magical Bali Island Getaway",
    destination: "Bali",
    country: "Indonesia",
    days: 5,
    nights: 4,
    price: 3299,
    image: img.bali,
    description:
      "From Ubud's green terraces to the coastline of Uluwatu, take a little time to find your island rhythm.",
    stops: [
      "Welcome to Bali",
      "Ubud and rice terraces",
      "Temples and local craft",
      "Uluwatu coast",
      "Departure",
    ],
    categories: ["International", "Honeymoon", "Luxury"],
  },
  {
    slug: "singapore-malaysia",
    title: "Singapore & Malaysia Discovery",
    destination: "Singapore & Kuala Lumpur",
    country: "Singapore",
    days: 6,
    nights: 5,
    price: 3899,
    image: img.singapore,
    description:
      "Two vibrant cities, garden-filled skylines, neighbourhood discoveries and memorable family days out.",
    stops: [
      "Singapore arrival",
      "Gardens and city landmarks",
      "Sentosa island",
      "Transfer to Kuala Lumpur",
      "Kuala Lumpur city day",
      "Departure",
    ],
    categories: ["International", "Family"],
  },
  {
    slug: "munnar-alleppey",
    title: "Munnar & Alleppey",
    destination: "Munnar",
    country: "India",
    days: 4,
    nights: 3,
    price: 1499,
    image: img.munnar,
    description:
      "Follow winding roads through tea country, then slow down on the backwaters aboard a traditional houseboat.",
    stops: [
      "Kochi arrival and Munnar",
      "Tea gardens and hill viewpoints",
      "Alleppey houseboat",
      "Kochi departure",
    ],
  },
  {
    slug: "wayanad-rainforest",
    title: "Wayanad Rainforest Retreat",
    destination: "Wayanad",
    country: "India",
    days: 3,
    nights: 2,
    price: 1199,
    image: img.kerala,
    description:
      "A green escape of forest stays, ancient cave trails and the calm waters around Banasura Sagar.",
    stops: [
      "Arrival and resort check-in",
      "Edakkal caves and lake",
      "Leisure breakfast and departure",
    ],
  },
  {
    slug: "kumarakom-backwaters",
    title: "Kumarakom Lakeside Stay",
    destination: "Kumarakom",
    country: "India",
    days: 4,
    nights: 3,
    price: 1899,
    image: img.kerala,
    description:
      "Palm-lined waterways, a lakeside resort and unhurried days in the heart of Kerala's backwater country.",
    stops: [
      "Kochi arrival",
      "Kumarakom backwaters",
      "Resort leisure and village walk",
      "Departure",
    ],
  },
  {
    slug: "varkala-cliff-escape",
    title: "Varkala Cliff Escape",
    destination: "Varkala",
    country: "India",
    days: 3,
    nights: 2,
    price: 1299,
    image: img.beach,
    description:
      "Coastal walks, sea-view cafés and relaxed evenings above the Arabian Sea.",
    stops: [
      "Arrival and cliff walk",
      "Beach day and local discovery",
      "Departure",
    ],
  },
  {
    slug: "dubai-theme-park-day",
    title: "Premium Theme Park Day",
    destination: "Dubai",
    country: "United Arab Emirates",
    days: 1,
    nights: 0,
    price: 499,
    image: img.dubai,
    description:
      "A day of rides, attractions and family time at one of Dubai's leading theme parks.",
    stops: ["Hotel pickup, theme park visit and return transfer"],
    categories: ["Family", "Adventure"],
  },
  {
    slug: "desert-camp-dinner",
    title: "Dinner in the Desert",
    destination: "Dubai",
    country: "United Arab Emirates",
    days: 1,
    nights: 0,
    price: 1152,
    image: img.saudi,
    description:
      "Watch the dunes turn gold before settling into an atmospheric evening at a desert camp.",
    stops: ["Afternoon pickup, sunset dunes, camp dinner and return"],
    categories: ["Family", "Adventure"],
  },
  {
    slug: "dune-buggy-adventure",
    title: "Dune Buggy Adventure",
    destination: "Dubai",
    country: "United Arab Emirates",
    days: 1,
    nights: 0,
    price: 1350,
    image: img.saudi,
    description:
      "Take to the open dunes for an adventure with a safety briefing and guided driving session.",
    stops: ["Pickup, safety briefing, guided buggy experience and return"],
    categories: ["Adventure"],
  },
  {
    slug: "ras-al-khaimah-camel-safari",
    title: "RAK Desert Camel Safari",
    destination: "Ras Al Khaimah",
    country: "United Arab Emirates",
    days: 1,
    nights: 0,
    price: 250,
    image: img.saudi,
    description:
      "Experience the desert at a gentler pace on a guided camel ride across the dunes.",
    stops: ["Camp arrival, guided camel ride and refreshments"],
    categories: ["Family", "Adventure", "Budget"],
  },
];

packages.push(
  ...catalogue.map((trip, index): TourPackage => ({
    id: `catalogue-${trip.slug}`,
    slug: trip.slug,
    title: trip.title,
    destination: trip.destination,
    country: trip.country,
    categories: trip.categories ?? [
      trip.country === "Saudi Arabia" ? "Domestic" : "International",
      "Family",
    ],
    days: trip.days,
    nights: trip.nights,
    price: trip.price,
    rating: 0,
    reviewCount: 0,
    popularity: 90 - index,
    createdAt: "2026-10-23",
    shortDescription: trip.description,
    overview: trip.description,
    highlights: trip.stops.slice(0, 3),
    images: [trip.image],
    itinerary: trip.stops.map((title, i) => ({
      day: i + 1,
      title,
      description:
        i === 0
          ? "Meet your travel representative and begin the itinerary. Timings and arrangements are confirmed with your quotation."
          : i === trip.stops.length - 1
            ? "Enjoy your final scheduled experiences before your return transfer."
            : "Explore the day's highlights with time for breaks and local discoveries. Final activities are confirmed when booking.",
    })),
    hotel: trip.nights
      ? "Accommodation options confirmed with your quotation"
      : "No overnight accommodation",
    transportation: "Transfers as specified in your quotation",
    flightInfo: "Flights quoted separately unless explicitly included",
    availability: "Subject to availability on your preferred dates",
    featured: true,
    published: true,
    included: trip.nights
      ? [
          "Accommodation for the selected duration",
          "Scheduled experiences as confirmed",
          "Transfers listed in your quotation",
        ]
      : ["Selected day experience", "Activities and transfers as confirmed"],
    excluded: [
      "Flights unless explicitly included",
      "Personal expenses",
      "Optional activities",
    ],
    importantInfo: [
      "Prices are indicative and subject to availability.",
      "Your quotation confirms the final inclusions and itinerary.",
    ],
    terms: [
      "Booking is subject to availability and acceptance of the final quotation.",
    ],
    cancellationPolicy: [
      "Cancellation conditions are provided with your final quotation.",
    ],
    faq: [
      {
        question: "Can I customise this trip?",
        answer:
          "Yes. Share your preferred dates, group size and interests with our travel team.",
      },
    ],
  })),
);

export const destinations: Destination[] = [
  {
    id: "d1",
    slug: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    image: img.dubai,
    packageCount: 14,
    blurb: "Skyline, desert and duty-free.",
  },
  {
    id: "d2",
    slug: "saudi-arabia",
    name: "Saudi Arabia",
    country: "Saudi Arabia",
    image: img.saudi,
    packageCount: 11,
    blurb: "AlUla, Taif and the Red Sea coast.",
  },
  {
    id: "d3",
    slug: "turkey",
    name: "Turkey",
    country: "Turkey",
    image: img.turkey,
    packageCount: 9,
    blurb: "Balloons, bazaars and Bosphorus.",
  },
  {
    id: "d4",
    slug: "maldives",
    name: "Maldives",
    country: "Maldives",
    image: img.maldives,
    packageCount: 8,
    blurb: "Overwater villas and still lagoons.",
  },
  {
    id: "d5",
    slug: "thailand",
    name: "Thailand",
    country: "Thailand",
    image: img.thailand,
    packageCount: 12,
    blurb: "Islands, temples and street food.",
  },
  {
    id: "d6",
    slug: "europe",
    name: "Europe",
    country: "Multi-country",
    image: img.europe,
    packageCount: 16,
    blurb: "Alps, capitals and scenic rail.",
  },
  {
    id: "d7",
    slug: "malaysia",
    name: "Malaysia",
    country: "Malaysia",
    image: img.thailand,
    packageCount: 7,
    blurb: "Kuala Lumpur to Langkawi.",
  },
  {
    id: "d8",
    slug: "egypt",
    name: "Egypt",
    country: "Egypt",
    image: img.saudi,
    packageCount: 6,
    blurb: "Pyramids and Nile cruises.",
  },
  {
    id: "d9",
    slug: "azerbaijan",
    name: "Azerbaijan",
    country: "Azerbaijan",
    image: img.europe,
    packageCount: 5,
    blurb: "Baku's old city and mountain villages.",
  },
  {
    id: "d10",
    slug: "georgia",
    name: "Georgia",
    country: "Georgia",
    image: img.parallax,
    packageCount: 6,
    blurb: "Caucasus peaks and wine valleys.",
  },
  {
    id: "d11",
    slug: "sri-lanka",
    name: "Sri Lanka",
    country: "Sri Lanka",
    image: img.thailand,
    packageCount: 5,
    blurb: "Tea country and southern beaches.",
  },
];

destinations.push(
  {
    id: "d12",
    slug: "kerala",
    name: "Kerala",
    country: "India",
    image: img.kerala,
    packageCount: 4,
    blurb: "Tea hills, palm-lined backwaters and the Arabian Sea.",
  },
  {
    id: "d13",
    slug: "bali",
    name: "Bali",
    country: "Indonesia",
    image: img.bali,
    packageCount: 1,
    blurb: "Temple trails, rice terraces and island sunsets.",
  },
  {
    id: "d14",
    slug: "singapore",
    name: "Singapore",
    country: "Singapore",
    image: img.singapore,
    packageCount: 1,
    blurb: "Garden-filled skylines and vibrant neighbourhoods.",
  },
);

for (const destination of destinations) {
  destination.packageCount = packages.filter(
    (trip) =>
      trip.destination.toLowerCase().includes(destination.name.toLowerCase()) ||
      trip.country.toLowerCase() === destination.name.toLowerCase() ||
      (destination.name === "Kerala" && trip.country === "India") ||
      (destination.name === "Europe" && trip.country === "Multi-country"),
  ).length;
}

export const gallery: GalleryImage[] = [
  {
    id: "g1",
    image: img.hero,
    title: "Sunrise over the lagoon",
    destination: "Maldives",
    category: "Destinations",
    description: "Warm evening light over the island lagoon.",
  },
  {
    id: "g2",
    image: img.dubai,
    title: "Downtown skyline",
    destination: "Dubai",
    category: "Destinations",
    description: "A city skyline lit up after sunset.",
  },
  {
    id: "g3",
    image: img.turkey,
    title: "Balloon sunrise",
    destination: "Cappadocia",
    category: "Tours",
    description: "Hot-air balloons above Cappadocia at sunrise.",
  },
  {
    id: "g4",
    image: img.saudi,
    title: "Desert giants",
    destination: "AlUla",
    category: "Tours",
    description: "Sandstone formations in the AlUla desert.",
  },
  {
    id: "g5",
    image: img.thailand,
    title: "Longtail morning",
    destination: "Phuket",
    category: "Customer Moments",
    description: "A longtail boat along the Phuket coast.",
  },
  {
    id: "g6",
    image: img.europe,
    title: "Alpine village",
    destination: "Switzerland",
    category: "Hotels",
    description: "A village beneath the Swiss Alps.",
  },
  {
    id: "g7",
    image: img.parallax,
    title: "Above the clouds",
    destination: "Georgia",
    category: "Groups",
    description: "Mountain scenery in the Caucasus.",
  },
  {
    id: "g8",
    image: img.maldives,
    title: "Overwater villas",
    destination: "Maldives",
    category: "Hotels",
    description: "Overwater villas above a clear lagoon.",
  },
  {
    id: "g9",
    image: img.dubai,
    title: "Corporate retreat",
    destination: "Dubai",
    category: "Events",
    description: "A view across Dubai Marina.",
  },
];

gallery.push(
  {
    id: "g10",
    image: img.munnar,
    title: "Munnar tea country",
    destination: "Kerala",
    category: "Destinations",
    description: "Rolling hills in the Western Ghats.",
  },
  {
    id: "g11",
    image: img.kerala,
    title: "Kerala's green horizons",
    destination: "Kerala",
    category: "Destinations",
    description: "A slower journey through southern India.",
  },
  {
    id: "g12",
    image: img.bali,
    title: "Island discoveries",
    destination: "Bali",
    category: "Destinations",
    description: "Temple gardens and tropical light.",
  },
);

export const reviews: Review[] = [
  {
    id: "r1",
    name: "Layla Al-Harbi",
    rating: 5,
    text: "Everything was arranged perfectly — flights, hotel, transfers. The desert safari was the highlight of our trip and the guide was excellent.",
    packageName: "Dubai Escape",
    destination: "Dubai",
    travelDate: "2026-03-14",
    status: "approved",
    featured: true,
    createdAt: "2026-03-22",
  },
  {
    id: "r2",
    name: "Omar & Nour",
    rating: 5,
    text: "Our honeymoon was flawless. The sandbank dinner was a surprise we'll never forget. Communication was fast and honest throughout.",
    packageName: "Maldives Honeymoon Retreat",
    destination: "Maldives",
    travelDate: "2026-02-02",
    status: "approved",
    featured: true,
    createdAt: "2026-02-15",
  },
  {
    id: "r3",
    name: "Faisal Rahman",
    rating: 4,
    text: "Great value for a 7 day tour. Hotels were comfortable and the domestic flight was well timed. Would book again.",
    packageName: "Turkey Grand Tour",
    destination: "Turkey",
    travelDate: "2026-04-09",
    status: "approved",
    createdAt: "2026-04-20",
  },
  {
    id: "r4",
    name: "Hind Al-Otaibi",
    rating: 5,
    text: "Booked AlUla for a family weekend. Very smooth from the first WhatsApp message to the airport pickup on return.",
    packageName: "AlUla Desert Weekend",
    destination: "AlUla",
    travelDate: "2026-01-19",
    status: "approved",
    createdAt: "2026-01-25",
  },
  {
    id: "r5",
    name: "Ahmed Siddiqui",
    rating: 5,
    text: "The ticketing team found us a much better multi-city fare than we could find online. Saved us a lot.",
    packageName: "Flight Ticketing",
    destination: "Bangkok",
    travelDate: "2026-05-30",
    status: "approved",
    createdAt: "2026-06-04",
  },
];
