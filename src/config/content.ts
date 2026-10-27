import { z } from "zod";
import { siteConfig } from "@/config/site";
import aboutImage from "@/assets/parallax.jpg";
import { resolveMediaReferences } from "@/lib/media";

const sectionSchema = z.object({
  id: z.string().min(1),
  eyebrow: z.string(),
  title: z.string().min(1),
  description: z.string(),
  enabled: z.boolean(),
});
const serviceSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["umrah", "wellness", "transport"]),
  title: z.string().min(1),
  description: z.string(),
  image: z.string(),
  price: z.string(),
  detail: z.string(),
  features: z.array(z.string()),
});
export const siteContentSchema = z.object({
  translations: z
    .object({ ar: z.record(z.string(), z.string()).default({}) })
    .default({}),
  tagline: z.string().min(1),
  hero: z
    .object({
      enabled: z.boolean().default(true),
      eyebrow: z.string().default("Thoughtful travel, beautifully handled"),
      title: z.string().min(1).default("Journeys worth remembering"),
      description: z
        .string()
        .default(
          "Discover places that stay with you. We plan the details, so you can be there for every moment.",
        ),
      video: z.string().default("/hero.mp4"),
      poster: z.string().default(""),
      primaryLabel: z.string().default("Explore holidays"),
      secondaryLabel: z.string().default("Plan your journey"),
      primaryHref: z.string().default("/tours"),
      secondaryHref: z.string().default("/contact"),
    })
    .default({}),
  stats: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.number().nonnegative(),
        suffix: z.string(),
      }),
    )
    .max(8)
    .default(siteConfig.stats.map((stat) => ({ ...stat }))),
  contact: z.object({
    phone: z.string(),
    whatsapp: z.string(),
    email: z.string().email(),
    address: z.string(),
  }),
  social: z.object({
    instagram: z.string(),
    facebook: z.string(),
    tiktok: z.string(),
    youtube: z.string(),
  }),
  about: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    paragraphs: z.array(z.string()),
    image: z.string(),
  }),
  sections: z.array(sectionSchema),
  services: z.array(serviceSchema),
});
export type SiteContent = z.infer<typeof siteContentSchema>;
export type ContentSection = SiteContent["sections"][number];
export type ContentService = SiteContent["services"][number];

const image = (id: string, width = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const defaultSiteContent: SiteContent = {
  translations: { ar: {} },
  tagline: siteConfig.tagline,
  hero: {
    enabled: true,
    eyebrow: "Thoughtful travel, beautifully handled",
    title: "Journeys worth remembering",
    description:
      "Discover places that stay with you. We plan the details, so you can be there for every moment.",
    video: "/hero.mp4",
    poster: "",
    primaryLabel: "Explore holidays",
    secondaryLabel: "Plan your journey",
    primaryHref: "/tours",
    secondaryHref: "/contact",
  },
  stats: siteConfig.stats.map((stat) => ({ ...stat })),
  contact: { ...siteConfig.contact },
  social: { ...siteConfig.social },
  about: {
    eyebrow: "A little about us",
    title: "A travel partner, not a booking form",
    image: aboutImage,
    paragraphs: [
      "eraTraveller started with a simple frustration: travel should not feel like paperwork. We built a small team of consultants who each own their destinations — they've walked the itineraries, negotiated with the hotels and know which day trips are worth the early alarm.",
      "Today we handle everything from a two-night desert weekend to nine-day multi-country rail journeys, plus the flight ticketing that holds it all together. Group, honeymoon, family or corporate — the process is the same: you tell us the shape of the trip, we handle the rest.",
      'No inflated "was" prices, no hidden supplements at the airport. Just a clear quotation and a phone number that gets answered.',
    ],
  },
  sections: [
    {
      id: "saudi",
      eyebrow: "Discover the kingdom",
      title: "Saudi Arabia, beyond the expected.",
      description:
        "Ancient landscapes, mountain escapes and cities with a story to tell. Find your next Saudi adventure.",
      enabled: true,
    },
    {
      id: "umrah",
      eyebrow: "A journey of faith",
      title: "Your spiritual journey. Thoughtfully arranged.",
      description:
        "Make room for what matters. Let us help with the details of your Umrah journey.",
      enabled: true,
    },
    {
      id: "international",
      eyebrow: "Your next chapter",
      title: "A world of wonderful possibilities.",
      description:
        "Island days, iconic cities and somewhere entirely new. Explore our international escapes.",
      enabled: true,
    },
    {
      id: "kerala",
      eyebrow: "Closer to nature",
      title: "Find your kind of Kerala.",
      description:
        "Slow mornings in the hills, quiet backwaters and a little more time for yourself.",
      enabled: true,
    },
    {
      id: "destinations",
      eyebrow: "Where to next?",
      title: "Some places just stay with you.",
      description:
        "Follow your curiosity. We'll help turn your favourite destination into a journey worth remembering.",
      enabled: true,
    },
    {
      id: "day-tours",
      eyebrow: "Make a day of it",
      title: "Little escapes. Lasting memories.",
      description:
        "Desert adventures, city discoveries and extraordinary experiences, all in a day.",
      enabled: true,
    },
    {
      id: "wellness",
      eyebrow: "Travel, feel renewed",
      title: "A little time to come back to yourself.",
      description:
        "Explore restorative retreats and wellness stays with a travel consultant by your side.",
      enabled: true,
    },
    {
      id: "transport",
      eyebrow: "Enjoy the journey",
      title: "Every mile, taken care of.",
      description:
        "Airport arrivals, family outings and group journeys. Find a comfortable ride for your plans.",
      enabled: true,
    },
    {
      id: "about",
      eyebrow: "Meet eraTraveller",
      title: "Good journeys begin with good people.",
      description:
        "A thoughtful itinerary. A helpful conversation. A travel partner who takes care of the details.",
      enabled: true,
    },
    {
      id: "gallery",
      eyebrow: "Postcards from our world",
      title: "Moments worth travelling for.",
      description:
        "A little inspiration from the places, people and experiences that make every journey special.",
      enabled: true,
    },
    {
      id: "reviews",
      eyebrow: "From our travellers",
      title: "The best stories are yours.",
      description:
        "Travel experiences shared by the people who have explored with us.",
      enabled: true,
    },
  ],
  services: [
    {
      id: "umrah-journey",
      kind: "umrah",
      title: "Umrah, with peace of mind",
      description:
        "Accommodation, transport and guidance arranged around your spiritual journey.",
      image: image("photo-1565552645632-d725f8bfc19a"),
      price: "Request a quote",
      detail: "Tailored to your departure dates",
      features: [
        "Accommodation assistance",
        "Comfortable transfers",
        "Visa and travel guidance",
      ],
    },
    {
      id: "ayurveda",
      kind: "wellness",
      title: "Ayurveda & rejuvenation",
      description:
        "Take a slower path with traditional therapies and tranquil stays in Kerala.",
      image: image("photo-1540555700478-4be289fbecef"),
      price: "Request a quote",
      detail: "Restorative retreats",
      features: ["Personalised retreat options", "Peaceful resort stays"],
    },
    {
      id: "wellness-stay",
      kind: "wellness",
      title: "Wellness & recovery stays",
      description:
        "Comfortable accommodation and travel support for your health and wellness visit.",
      image: image("photo-1544161515-4ab6ce6db874"),
      price: "Request a quote",
      detail: "Travel with support",
      features: [
        "Stay and transfer coordination",
        "Flexible travel arrangements",
      ],
    },
    {
      id: "yoga-retreat",
      kind: "wellness",
      title: "Yoga, nature & a fresh start",
      description:
        "Reconnect with unhurried mornings, mindful movement and beautiful surroundings.",
      image: image("photo-1506126613408-eca07ce68773"),
      price: "Request a quote",
      detail: "Time for yourself",
      features: ["Nature-led experiences", "Customisable stays"],
    },
    {
      id: "coach",
      kind: "transport",
      title: "Premium group coach",
      description:
        "Comfortable group travel for tours, events and longer journeys.",
      image: image("photo-1544620347-c4fd4a3d5957"),
      price: "Request a quote",
      detail: "For groups & events",
      features: ["Air-conditioned coaches", "Group itinerary support"],
    },
    {
      id: "minivan",
      kind: "transport",
      title: "Family & group transfers",
      description:
        "Room for your people, your luggage and a relaxed start to the trip.",
      image: image("photo-1464219789935-c2d9d9aba644"),
      price: "Request a quote",
      detail: "Airport & hotel transfers",
      features: ["Flexible pickup options", "Family-friendly arrangements"],
    },
    {
      id: "suv",
      kind: "transport",
      title: "Private SUV journeys",
      description:
        "See the city or head further afield with a private vehicle for your group.",
      image: image("photo-1519641471654-76ce0107ad1b"),
      price: "Request a quote",
      detail: "Private sightseeing",
      features: ["Your own schedule", "Comfortable day trips"],
    },
    {
      id: "sedan",
      kind: "transport",
      title: "Executive city transfers",
      description:
        "A convenient, comfortable connection for meetings, arrivals and departures.",
      image: image("photo-1552519507-da3b142c6e3d"),
      price: "Request a quote",
      detail: "Business & city travel",
      features: [
        "Airport pickup coordination",
        "Private point-to-point transfers",
      ],
    },
    {
      id: "vip-coach",
      kind: "transport",
      title: "VIP touring coach",
      description:
        "A spacious group option for longer tours and special occasions.",
      image: image("photo-1570125909232-eb263c188f7e"),
      price: "Request a quote",
      detail: "Premium group journeys",
      features: ["Comfortable group seating", "Tailored travel schedules"],
    },
    {
      id: "coaster",
      kind: "transport",
      title: "Private mini coach",
      description:
        "An easy way to bring your smaller group together for a day of exploring.",
      image: image("photo-1544620347-c4fd4a3d5957"),
      price: "Request a quote",
      detail: "Small group excursions",
      features: ["Private group arrangements", "Hotel pickup coordination"],
    },
    {
      id: "family-mpv",
      kind: "transport",
      title: "Family day-trip vehicle",
      description:
        "Keep the family together on city outings and journeys beyond the hotel.",
      image: image("photo-1519641471654-76ce0107ad1b"),
      price: "Request a quote",
      detail: "Family & sightseeing",
      features: ["Room for your group", "Flexible day itineraries"],
    },
    {
      id: "vip-minivan",
      kind: "transport",
      title: "Premium private minivan",
      description:
        "A private ride for your next arrival, special event or executive visit.",
      image: image("photo-1464219789935-c2d9d9aba644"),
      price: "Request a quote",
      detail: "Private & executive travel",
      features: ["Convenient private transfers", "Personalised travel support"],
    },
  ],
};

export function parseSiteContent(value: unknown): SiteContent {
  return resolveMediaReferences(siteContentSchema.parse(value));
}
