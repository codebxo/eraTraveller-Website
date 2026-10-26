export type PackageCategory =
  | "International"
  | "Domestic"
  | "Family"
  | "Honeymoon"
  | "Adventure"
  | "Luxury"
  | "Budget"
  | "Weekend";

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export type HomepagePackageSection =
  "saudi" | "international" | "kerala" | "day-tours";
export type HomepagePlacements = Partial<
  Record<HomepagePackageSection, number>
>;

export interface TourPackage {
  homepagePlacements?: HomepagePlacements;
  id: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  categories: PackageCategory[];
  days: number;
  nights: number;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  createdAt: string;
  shortDescription: string;
  overview: string;
  highlights: string[];
  images: string[];
  itinerary: ItineraryDay[];
  included: string[];
  excluded: string[];
  hotel: string;
  transportation: string;
  flightInfo: string;
  availability: string;
  importantInfo: string[];
  terms: string[];
  cancellationPolicy: string[];
  faq: { question: string; answer: string }[];
  featured: boolean;
  published: boolean;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  image: string;
  packageCount: number;
  blurb: string;
}

export type GalleryCategory =
  | "Tours"
  | "Destinations"
  | "Hotels"
  | "Groups"
  | "Events"
  | "Customer Moments";

export interface GalleryImage {
  id: string;
  image: string;
  title: string;
  destination: string;
  category: GalleryCategory;
  description: string;
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  profilePhoto?: string;
  rating: number;
  text: string;
  packageName: string;
  destination: string;
  travelDate: string;
  status: ReviewStatus;
  featured?: boolean;
  createdAt: string;
}

export type EnquiryType = "tour" | "ticket" | "contact";
export type EnquiryStatus =
  "New" | "Contacted" | "Processing" | "Completed" | "Cancelled";

export interface Enquiry {
  id?: string;
  type: EnquiryType;
  name: string;
  phone: string;
  email: string;
  request: string;
  payload?: Record<string, unknown>;
  status?: EnquiryStatus;
  createdAt?: string;
}

export interface TicketRequest {
  from: string;
  to: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripType: "One Way" | "Return" | "Multi-City";
  name: string;
  phone: string;
  email: string;
  specialRequest?: string;
}
