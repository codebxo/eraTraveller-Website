import { API_BASE_URL } from "@/config/site";
import { destinations, gallery, packages, reviews } from "@/data/mock";
import { supabase } from "@/lib/supabase";
import type { Destination, Enquiry, GalleryImage, Review, TicketRequest, TourPackage } from "@/types";

const useRestApi = Boolean(API_BASE_URL);
const useSupabase = Boolean(supabase) && !useRestApi;

async function notifyAdmin(type: "review" | "quote" | "ticket", payload: Record<string, unknown>) {
  if (!useSupabase || !supabase) return;
  try {
    const { error } = await supabase.functions.invoke("notify-admin", {
      body: { type, payload },
    });
    if (error) console.warn("Admin email notification failed:", error.message);
  } catch (error) {
    // Notification failure must never prevent the customer's request from being saved.
    console.warn("Admin email notification failed:", error);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
    ...init,
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

const delay = <T>(value: T, ms = 180) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

function mapPackage(row: any): TourPackage {
  return {
    id: row.id, slug: row.slug, title: row.title, destination: row.destination, country: row.country,
    categories: row.categories ?? [], days: row.days, nights: row.nights, price: Number(row.price),
    discountPrice: row.discount_price == null ? undefined : Number(row.discount_price), rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0, popularity: row.popularity ?? 0, createdAt: row.created_at,
    shortDescription: row.short_description ?? "", overview: row.overview ?? "", highlights: row.highlights ?? [],
    images: row.images ?? [], itinerary: row.itinerary ?? [], hotel: row.hotel ?? "", transportation: row.transportation ?? "",
    flightInfo: row.flight_info ?? "", availability: row.availability ?? "", included: row.included ?? [], excluded: row.excluded ?? [],
    importantInfo: row.important_info ?? [], terms: row.terms ?? [], cancellationPolicy: row.cancellation_policy ?? [],
    faq: row.faq ?? [], featured: Boolean(row.featured), published: Boolean(row.published),
  };
}

function mapDestination(row: any): Destination {
  return { id: row.id, slug: row.slug, name: row.name, country: row.country ?? "", image: row.image ?? "", packageCount: row.package_count ?? 0, blurb: row.blurb ?? "" };
}

function mapGallery(row: any): GalleryImage {
  return { id: row.id, image: row.image, title: row.title ?? "", destination: row.destination ?? "", category: row.category, description: row.description ?? "" };
}

function destinationsFromPackages(rows: TourPackage[]): Destination[] {
  const map = new Map<string, Destination>();
  for (const pkg of rows) {
    if (!pkg.destination || !pkg.images?.[0]) continue;
    const key = `${pkg.destination}|${pkg.country}`.toLowerCase();
    const current = map.get(key);
    if (current) current.packageCount += 1;
    else map.set(key, {
      id: `package-destination-${pkg.id}`,
      slug: pkg.destination.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      name: pkg.destination,
      country: pkg.country,
      image: pkg.images[0],
      packageCount: 1,
      blurb: pkg.shortDescription || `Explore our ${pkg.destination} travel packages.`,
    });
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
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
  featured: async () => (await packagesService.list()).filter((p) => p.featured),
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
      const [destinationResult, packageRows] = await Promise.all([
        supabase!.from("destinations").select("*").order("name"),
        packagesService.list(),
      ]);
      const stored = destinationResult.error ? [] : (destinationResult.data ?? []).map(mapDestination).filter((d) => d.name && d.image);
      const derived = destinationsFromPackages(packageRows);
      const merged = new Map<string, Destination>();
      for (const d of derived) merged.set(`${d.name}|${d.country}`.toLowerCase(), d);
      for (const d of stored) merged.set(`${d.name}|${d.country}`.toLowerCase(), d);
      return Array.from(merged.values()).sort((a, b) => a.name.localeCompare(b.name));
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
    if (useRestApi) {
      const data = await request<Review[]>("/api/reviews");

      return data.filter(
        (r) => r.status === "approved"
      );
    }

    if (useSupabase) {
      const { data, error } = await supabase!
        .from("reviews")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Reviews fetch error:", error);
        throw error;
      }

      return (data ?? []).map((r: any) => ({
        ...r,
        profilePhoto:
          r.profile_photo_url ??
          r.profile_photo ??
          null,
        packageName: r.package_name,
        travelDate: r.travel_date,
        createdAt: r.created_at,
      }));
    }

    return delay(
      reviews.filter((r) => r.status === "approved")
    );
  },

  submit: async (
    review: Omit<Review, "id" | "status" | "createdAt">
  ): Promise<Review> => {
    /* REST API */
    if (useRestApi) {
      return request<Review>("/api/reviews", {
        method: "POST",
        body: JSON.stringify(review),
      });
    }

    /* SUPABASE */
    if (useSupabase && supabase) {
      const payload = {
        name: review.name,
        email: review.email ?? null,
        phone: review.phone ?? null,

        // IMPORTANT: Supabase column
        profile_photo_url: review.profilePhoto ?? null,

        rating: Number(review.rating),
        text: review.text,

        package_name: review.packageName ?? null,
        destination: review.destination ?? null,
        travel_date: review.travelDate ?? null,

        // New reviews require admin approval
        status: "pending",

        featured: Boolean(review.featured),
      };

      console.log("Submitting review:", payload);

      const { data, error } = await supabase
        .from("reviews")
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.error("Review submission error:", error);
        throw new Error(
          Review submission failed: ${error.message}
        );
      }

      // Notify admin only after successful database insert.
      await notifyAdmin(
        "review",
        {
          ...review,
          id: data.id,
        } as unknown as Record<string, unknown>
      );

      return {
        ...review,
        id: data.id,
        status: "pending",
        createdAt: data.created_at,
      };
    }

    /* MOCK DATA */
    return delay({
      ...review,
      id: r-${Date.now()},
      status: "pending",
      createdAt: new Date().toISOString(),
    });
  },
};

export const enquiriesService = {
  submit: async (enquiry: Enquiry) => {
    if (useRestApi) return request<{ ok: true }>("/api/enquiries", { method: "POST", body: JSON.stringify(enquiry) });
    if (useSupabase) {
      const { error } = await supabase!.from("enquiries").insert({ ...enquiry, status: enquiry.status ?? "New" });
      if (error) throw error;
      await notifyAdmin("quote", enquiry as unknown as Record<string, unknown>);
      return { ok: true as const };
    }
    return delay({ ok: true as const });
  },
};

export const ticketService = {
submit: async (payload) => {
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      name: payload.name,
      email: payload.email,
      phone: payload.phone || null,
      package_name: payload.packageName,
      destination: payload.destination,
      text: payload.text,
      rating: payload.rating,
      travel_date: payload.travelDate,
      profile_photo_url: payload.profilePhoto || null,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    console.error("Review submission error:", error);
    throw error;
  }

  return data;
},
};
