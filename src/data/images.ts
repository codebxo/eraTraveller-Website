import dubai from "@/assets/dubai.jpg";
import maldives from "@/assets/maldives.jpg";
import turkey from "@/assets/turkey.jpg";
import saudi from "@/assets/saudi.jpg";
import thailand from "@/assets/thailand.jpg";
import europe from "@/assets/europe.jpg";
import parallax from "@/assets/parallax.jpg";
import hero from "@/assets/hero.jpg";

const travelPhoto = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

export const bundledImages: Record<string, string> = {
  "dubai.jpg": dubai,
  "maldives.jpg": maldives,
  "turkey.jpg": turkey,
  "saudi.jpg": saudi,
  "thailand.jpg": thailand,
  "europe.jpg": europe,
  "parallax.jpg": parallax,
  "hero.jpg": hero,
};

export const img = {
  dubai,
  maldives,
  turkey,
  saudi,
  thailand,
  europe,
  parallax,
  hero,
  kerala: travelPhoto("photo-1602216056096-3b40cc0c9944"),
  munnar: travelPhoto("photo-1593693397690-362cb9666fc2"),
  bali: travelPhoto("photo-1537996194471-e657df975ab4"),
  singapore: travelPhoto("photo-1525625293386-3f8f99389edd"),
  beach: travelPhoto("photo-1512343879784-a960bf40e7f2"),
};
