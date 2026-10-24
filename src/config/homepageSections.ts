import type {
  HomepagePackageSection,
  HomepagePlacements,
  TourPackage,
} from "@/types";

export const packageSections: {
  id: HomepagePackageSection;
  label: string;
  anchor: string;
  limit?: number;
}[] = [
  { id: "saudi", label: "Saudi Arabia tours", anchor: "saudi-packages" },
  {
    id: "international",
    label: "International holidays",
    anchor: "international-packages",
    limit: 4,
  },
  {
    id: "kerala",
    label: "Kerala holidays",
    anchor: "kerala-packages",
    limit: 4,
  },
  { id: "day-tours", label: "Day experiences", anchor: "day-tours" },
];

export const sectionSources: Record<
  string,
  {
    label: string;
    module: string;
    action: string;
    description: string;
    anchor: string;
  }
> = {
  ...Object.fromEntries(
    packageSections.map((section) => [
      section.id,
      {
        label: section.label,
        module: "packages",
        action: "Manage tour cards",
        description: section.limit
          ? `Choose and order up to ${section.limit} published photo cards in Tour packages.`
          : "Choose and order the published tour cards in Tour packages.",
        anchor: section.anchor,
      },
    ]),
  ),
  umrah: {
    label: "Umrah service",
    module: "services",
    action: "Edit Umrah service",
    description: "The Umrah card comes from Services.",
    anchor: "umrah",
  },
  destinations: {
    label: "Destinations",
    module: "destinations",
    action: "Manage destinations",
    description: "Destination cards come from the Destinations collection.",
    anchor: "destinations",
  },
  wellness: {
    label: "Wellness services",
    module: "services",
    action: "Manage services",
    description: "Cards marked Wellness in Services appear here.",
    anchor: "wellness",
  },
  transport: {
    label: "Transport services",
    module: "services",
    action: "Manage services",
    description: "Cards marked Transport in Services appear here.",
    anchor: "transport",
  },
  about: {
    label: "About the company",
    module: "about",
    action: "Edit company story",
    description: "The image and company story come from About your company.",
    anchor: "about",
  },
  gallery: {
    label: "Photo gallery",
    module: "gallery",
    action: "Manage gallery photos",
    description: "Photos come from Photo gallery.",
    anchor: "gallery",
  },
  reviews: {
    label: "Traveller reviews",
    module: "reviews",
    action: "Manage reviews",
    description: "Approved reviews come from Traveller reviews.",
    anchor: "reviews",
  },
};

// Used only for records created before the placement database update.
export function legacyPackagePlacements(
  pkg: Pick<TourPackage, "country" | "title" | "destination" | "days">,
): HomepagePlacements {
  const placements: HomepagePlacements = {};
  if (/saudi/i.test(pkg.country)) placements.saudi = 1;
  if (!/saudi|india/i.test(pkg.country) && pkg.days > 1)
    placements.international = 1;
  if (
    /kerala|munnar|wayanad|kumarakom|varkala|alleppey/i.test(
      `${pkg.destination} ${pkg.title}`,
    )
  )
    placements.kerala = 1;
  if (pkg.days <= 1) placements["day-tours"] = 1;
  return placements;
}

export function packagePlacements(pkg: TourPackage): HomepagePlacements {
  return pkg.homepagePlacements ?? legacyPackagePlacements(pkg);
}

export function packagesForSection(
  packages: TourPackage[],
  section: HomepagePackageSection,
): TourPackage[] {
  return packages
    .filter(
      (pkg) => pkg.published && packagePlacements(pkg)[section] !== undefined,
    )
    .sort(
      (a, b) =>
        (packagePlacements(a)[section] ?? 0) -
        (packagePlacements(b)[section] ?? 0),
    );
}

export function starterPackagePlacements(
  packages: TourPackage[],
): Map<string, HomepagePlacements> {
  const counts: Partial<Record<HomepagePackageSection, number>> = {};
  return new Map(
    packages.map((pkg) => {
      const placements: HomepagePlacements = {};
      for (const section of packageSections) {
        if (legacyPackagePlacements(pkg)[section.id] === undefined) continue;
        const position = (counts[section.id] ?? 0) + 1;
        if (section.limit && position > section.limit) continue;
        placements[section.id] = position;
        counts[section.id] = position;
      }
      return [pkg.slug, placements];
    }),
  );
}

export const PACKAGE_PLACEMENT_MIGRATION =
  "supabase/migrations/20261026_package_homepage_placements.sql";

export function applyPackagePlacementOrder<
  T extends { id: string; homepage_placements: HomepagePlacements },
>(rows: T[], edited: T): T[] {
  let next = rows.some((row) => row.id === edited.id)
    ? rows.map((row) => (row.id === edited.id ? edited : row))
    : [edited, ...rows];
  for (const section of packageSections) {
    const requestedPosition = edited.homepage_placements[section.id];
    if (requestedPosition === undefined) continue;
    const ordered = next
      .filter(
        (row) =>
          row.id !== edited.id &&
          row.homepage_placements[section.id] !== undefined,
      )
      .sort(
        (a, b) =>
          (a.homepage_placements[section.id] ?? 0) -
          (b.homepage_placements[section.id] ?? 0),
      );
    ordered.splice(
      Math.max(0, Math.min(ordered.length, requestedPosition - 1)),
      0,
      edited,
    );
    const positions = new Map(ordered.map((row, index) => [row.id, index + 1]));
    next = next.map((row) =>
      positions.has(row.id)
        ? {
            ...row,
            homepage_placements: {
              ...row.homepage_placements,
              [section.id]: positions.get(row.id)!,
            },
          }
        : row,
    );
  }
  return next;
}
