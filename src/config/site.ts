/**
 * Central site configuration.
 * Replace these placeholders with real company details — nothing else needs to change.
 */
export const siteConfig = {
  name: "eraTraveller",
  legalName: "eraTraveller",
  tagline: "Explore. Travel. Experience.",
  description:
    "Discover unforgettable destinations, carefully designed tour packages, and seamless travel experiences.",
  currency: "SAR",
  contact: {
    phone: "+966-530986685",
    whatsapp: "966530986685",
    email: "sales@eratraveller.com",
    address: "Farzdaq Street,Malaz Riyadh-KSA",
  },
  social: {
    instagram: "https://www.instagram.com/eratraveller.sa",
    facebook: "https://www.facebook.com/Eratraveller.sa/",
    tiktok: "https://tiktok.com/",
    youtube: "https://youtube.com/",
  },
  /** Editable later from the admin system. */
  stats: [
    { label: "Happy Clients", value: 500, suffix: "+" },
    { label: "Tour Packages", value: 100, suffix: "+" },
    { label: "Destinations", value: 25, suffix: "+" },
    { label: "Years Experience", value: 5, suffix: "+" },
  ],
} as const;

/** Backend base URL — configured through the environment, never hard-coded secrets. */
export const API_BASE_URL = import.meta.env["VITE_API_BASE_URL"] ?? "";

export const uploadRules = {
  maxSizeMB: 5,
  maxFiles: 1,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
};

export const whatsappLink = (message = "Hello! I'd like to enquire about a tour package.") =>
  `https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
