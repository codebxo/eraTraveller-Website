import {
  BriefcaseBusiness,
  BusFront,
  Camera,
  Compass,
  HeartHandshake,
  ImagePlus,
  Map,
  MapPin,
  MessageSquareText,
  Package,
  Plane,
  Phone,
  Sun,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

const iconsBySection: Record<string, LucideIcon> = {
  saudi: MapPin,
  umrah: HeartHandshake,
  international: Plane,
  kerala: Map,
  destinations: MapPin,
  "day-tours": Sun,
  wellness: HeartHandshake,
  transport: BusFront,
  about: UsersRound,
  gallery: ImagePlus,
  reviews: MessageSquareText,
};

export function sectionIcon(value: string): LucideIcon {
  const key = value.trim().toLowerCase();
  const exact = iconsBySection[key];
  if (exact) return exact;
  if (/review|traveller stor/.test(key)) return MessageSquareText;
  if (/gallery|photo|postcard/.test(key)) return ImagePlus;
  if (/destination|kingdom|place/.test(key)) return MapPin;
  if (/flight|ticket|international|journey/.test(key)) return Plane;
  if (/package|tour|holiday|service/.test(key)) return Package;
  if (/umrah|faith|wellness|health|about|compan/.test(key))
    return HeartHandshake;
  if (/transport|transfer|coach/.test(key)) return BusFront;
  if (/contact|talk|enquir|plan/.test(key)) return Phone;
  if (/memory|experience/.test(key)) return Camera;
  if (/day|escape/.test(key)) return Sun;
  if (/people|team/.test(key)) return UsersRound;
  if (/world|global/.test(key)) return Compass;
  if (/story/.test(key)) return UsersRound;
  if (/company|business/.test(key)) return BriefcaseBusiness;
  return Compass;
}
