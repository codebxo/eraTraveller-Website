import { API_BASE_URL } from "@/config/site";
import { destinations, gallery, packages, reviews } from "@/data/mock";
import { supabase } from "@/lib/supabase";
import { resolveMediaReferences } from "@/lib/media";
import type { Destination, Enquiry, GalleryImage, Review, TicketRequest, TourPackage } from "@/types";

const useRestApi = Boolean(API_BASE_URL);
const useSupabase = Boolean(supabase) && !useRestApi;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
    ...init,
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return resolveMediaReferences((await res.json()) as T);
}

const delay = <T>(value: T, ms = 180) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

function featuredReviewsFirst(reviews: Review[]) {
  return [...reviews].sort(
    (a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

type NotificationType = "quote" | "ticket";

async function notifyAdmin(type: NotificationType, payload: Record<string, unknown>) {
  if (!useSupabase) return;

  const { data, error } = await supabase!.functions.invoke("notify-admin", {
    body: { type, payload },
  });
  if (error) {
    const response = (error as { context?: Response }).context;
    const detail = response ? await response.clone().json().catch(() => null) : null;
    throw new Error(detail?.error || "The email notification service is unavailable. Please try again shortly.");
  }
  if (!data?.ok) throw new Error(data?.error || "Unable to send the notification email.");
}

function mapPackage(row: any): TourPackage {
  return resolveMediaReferences({
    ...(row.homepage_placements == null ? {} : { homepagePlacements: row.homepage_placements }),
    id: row.id, slug: row.slug, title: row.title, destination: row.destination, country: row.country,
    categories: row.categories ?? [], days: row.days, nights: row.nights, price: Number(row.price),
    ...(row.discount_price == null ? {} : { discountPrice: Number(row.discount_price) }), rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0, popularity: row.popularity ?? 0, createdAt: row.created_at,
    shortDescription: row.short_description ?? "", overview: row.overview ?? "", highlights: row.highlights ?? [],
    images: row.images ?? [], itinerary: row.itinerary ?? [], hotel: row.hotel ?? "", transportation: row.transportation ?? "",
    flightInfo: row.flight_info ?? "", availability: row.availability ?? "", included: row.included ?? [], excluded: row.excluded ?? [],
    importantInfo: row.important_info ?? [], terms: row.terms ?? [], cancellationPolicy: row.cancellation_policy ?? [],
    faq: row.faq ?? [], featured: Boolean(row.featured), published: Boolean(row.published),
  });
}

function mapDestination(row: any): Destination {
  return resolveMediaReferences({ id: row.id, slug: row.slug, name: row.name, country: row.country ?? "", image: row.image ?? "", packageCount: row.package_count ?? 0, blurb: row.blurb ?? "" });
}

function mapGallery(row: any): GalleryImage {
  return resolveMediaReferences({ id: row.id, image: row.image, title: row.title ?? "", destination: row.destination ?? "", category: row.category, description: row.description ?? "" });
}

export const packagesService = {
  list: async (): Promise<TourPackage[]> => {
    if (useRestApi) return request("/api/packages");
    if (useSupabase) {
      const { data, error } = await supabase!.from("packages").select("*").eq("published", true).order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(mapPackage);
    }
    return delay(packages.filter((p) => p.published));
  },
  bySlug: async (slug: string) => {
    if (useRestApi) return request<TourPackage>(`/api/packages/${encodeURIComponent(slug)}`);
    if (useSupabase) {
      const { data, error } = await supabase!.from("packages").select("*").eq("slug", slug).eq("published", true).maybeSingle();
      if (error) throw error;
      return data ? mapPackage(data) : undefined;
    }
    return (await packagesService.list()).find((p) => p.slug === slug);
  },
};

export const destinationsService = {
  list: async (): Promise<Destination[]> => {
    if (useRestApi) return request("/api/destinations");
    if (useSupabase) {
      const { data, error } = await supabase!.from("destinations").select("*").order("name");
      if (error) throw error;
      return (data ?? []).map(mapDestination).filter((destination) => destination.name && destination.image);
    }
    return delay(destinations);
  },
};

export const galleryService = {
  list: async (): Promise<GalleryImage[]> => {
    if (useRestApi) return request("/api/gallery");
    if (useSupabase) {
      const { data, error } = await supabase!.from("gallery").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(mapGallery);
    }
    return delay(gallery);
  },
};

export const reviewsService = {
  listApproved: async (): Promise<Review[]> => {
    if (useRestApi) return featuredReviewsFirst((await request<Review[]>("/api/reviews")).filter((r) => r.status === "approved"));
    if (useSupabase) {
      const { data, error } = await supabase!.from("reviews").select("*").eq("status", "approved").order("created_at", { ascending: false });
      if (error) throw error;
      return featuredReviewsFirst(resolveMediaReferences((data ?? []).map((r: any) => ({ ...r, profilePhoto: r.profile_photo_url, packageName: r.package_name, travelDate: r.travel_date, createdAt: r.created_at }))));
    }
    return delay(featuredReviewsFirst(reviews.filter((r) => r.status === "approved")));
  },
  submit: async (review: Omit<Review, "id" | "status" | "createdAt">): Promise<Review> => {
    if (useRestApi) return request("/api/reviews", { method: "POST", body: JSON.stringify(review) });
    if (useSupabase) {
      const payload = {
        name: review.name, email: review.email ?? null, phone: review.phone ?? null, profile_photo_url: review.profilePhoto ?? null,
        rating: review.rating, text: review.text, package_name: review.packageName, destination: review.destination,
        travel_date: review.travelDate, status: "pending", featured: Boolean(review.featured),
      };
      // Pending reviews are deliberately not publicly readable, so do not ask
      // Supabase to return the inserted row after this public insert.
      const { error } = await supabase!.from("reviews").insert(payload);
      if (error) throw error;
      return { ...review, id: `pending-${Date.now()}`, status: "pending", createdAt: new Date().toISOString() };
    }
    return delay({ ...review, id: `r-${Date.now()}`, status: "pending" as const, createdAt: new Date().toISOString() });
  },
};

export const enquiriesService = {
  submit: async (enquiry: Enquiry) => {
    if (useRestApi) return request<{ ok: true }>("/api/enquiries", { method: "POST", body: JSON.stringify(enquiry) });
    if (useSupabase) {
      const { error } = await supabase!.from("enquiries").insert({
        type: enquiry.type, name: enquiry.name, phone: enquiry.phone, email: enquiry.email,
        request: enquiry.request, payload: enquiry.payload ?? null, status: "New",
      });
      if (error) throw error;
      try { await notifyAdmin("quote", enquiry as unknown as Record<string, unknown>); }
      catch (notificationError) { console.warn("Enquiry saved; email notification could not be delivered.", notificationError); }
      return { ok: true as const };
    }
    throw new Error("Online enquiries are temporarily unavailable. Please contact us by phone or WhatsApp.");
  },
};

export const ticketService = {
  submit: async (payload: TicketRequest) => {
    if (useRestApi) return request<{ ok: true }>("/api/ticket-requests", { method: "POST", body: JSON.stringify(payload) });
    if (useSupabase) {
      const { error } = await supabase!.from("ticket_requests").insert({
        from_city: payload.from, to_city: payload.to, departure_date: payload.departureDate,
        return_date: payload.returnDate ?? null, adults: payload.adults, children: payload.children,
        infants: payload.infants, trip_type: payload.tripType, name: payload.name, phone: payload.phone,
        email: payload.email, special_request: payload.specialRequest ?? null, status: "New",
      });
      if (error) throw error;
      try { await notifyAdmin("ticket", payload as unknown as Record<string, unknown>); }
      catch (notificationError) { console.warn("Flight request saved; email notification could not be delivered.", notificationError); }
      return { ok: true as const };
    }
    throw new Error("Online flight requests are temporarily unavailable. Please contact us by phone or WhatsApp.");
  },
};
