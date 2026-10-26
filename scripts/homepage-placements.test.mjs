import test from "node:test";
import assert from "node:assert/strict";
import {
  packagesForSection,
  packagePlacements,
  applyPackagePlacementOrder,
  starterPackagePlacements,
} from "../src/config/homepageSections.ts";

const trip = (id, placements, published = true) => ({
  id,
  slug: id,
  title: id,
  country: "Saudi Arabia",
  destination: "AlUla",
  days: 1,
  published,
  homepagePlacements: placements,
});

test("explicit placement overrides country and duration, and an empty selection stays catalogue-only", () => {
  const manual = trip("manual", { international: 2 });
  const catalogueOnly = trip("catalogue", {});
  assert.deepEqual(packagesForSection([manual, catalogueOnly], "saudi"), []);
  assert.deepEqual(
    packagesForSection([manual, catalogueOnly], "day-tours"),
    [],
  );
  assert.deepEqual(
    packagesForSection([manual, catalogueOnly], "international"),
    [manual],
  );
});

test("published cards follow the saved order; hidden cards and removed memberships stay out", () => {
  const later = trip("later", { kerala: 3 });
  const first = trip("first", { kerala: 1 });
  const hidden = trip("hidden", { kerala: 2 }, false);
  assert.deepEqual(
    packagesForSection(
      [later, hidden, first, trip("removed", {})],
      "kerala",
    ).map((p) => p.id),
    ["first", "later"],
  );
});

test("moving a package to a requested slot shifts other cards and preserves unrelated assignments", () => {
  const rows = [
    { id: "a", homepage_placements: { saudi: 1, kerala: 2 } },
    { id: "b", homepage_placements: { saudi: 2 } },
  ];
  const result = applyPackagePlacementOrder(rows, {
    id: "c",
    homepage_placements: { saudi: 1 },
  });
  assert.equal(result.find((p) => p.id === "c").homepage_placements.saudi, 1);
  assert.equal(result.find((p) => p.id === "a").homepage_placements.saudi, 2);
  assert.equal(result.find((p) => p.id === "b").homepage_placements.saudi, 3);
  assert.equal(result.find((p) => p.id === "a").homepage_placements.kerala, 2);
  assert.deepEqual(rows[0].homepage_placements, { saudi: 1, kerala: 2 });
});

test("replacing an assignment removes the old membership instead of inferring it again", () => {
  const rows = [{ id: "a", homepage_placements: { saudi: 1 } }];
  const result = applyPackagePlacementOrder(rows, {
    id: "a",
    homepage_placements: { international: 1 },
  });
  assert.deepEqual(result[0].homepage_placements, { international: 1 });
});

test("legacy records retain their old placement only until explicit metadata exists", () => {
  const legacy = trip("legacy", undefined);
  assert.deepEqual(packagePlacements(legacy), { saudi: 1, "day-tours": 1 });
  assert.deepEqual(
    packagePlacements({ ...legacy, homepagePlacements: {} }),
    {},
  );
});

test("starter imports choose at most four cards for each photo board", () => {
  const starters = Array.from({ length: 7 }, (_, i) => ({
    ...trip(`trip-${i}`, undefined),
    country: "Thailand",
    days: 4,
  }));
  const assignments = starterPackagePlacements(starters);
  assert.equal(
    [...assignments.values()].filter((p) => p.international !== undefined)
      .length,
    4,
  );
  assert.deepEqual(assignments.get("trip-6"), {});
});
