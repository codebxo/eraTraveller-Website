import { supabase, supabaseUrl } from "@/lib/supabase";

export type StoredAsset = { bucket: string; path: string };

const buckets = ["gallery", "package-images", "review-photos"] as const;

function assetFromUrl(value: string): StoredAsset | null {
  if (!supabaseUrl) return null;
  try {
    if (new URL(value).origin !== new URL(supabaseUrl).origin) return null;
  } catch {
    return null;
  }
  for (const bucket of buckets) {
    const marker = `/storage/v1/object/public/${bucket}/`;
    const start = value.indexOf(marker);
    if (start < 0) continue;
    const encodedPath =
      value.slice(start + marker.length).split(/[?#]/, 1)[0] ?? "";
    try {
      const path = decodeURIComponent(encodedPath);
      return path ? { bucket, path } : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function findStoredAssets(value: unknown): StoredAsset[] {
  const assets: StoredAsset[] = [];
  const visit = (entry: unknown) => {
    if (typeof entry === "string") {
      const asset = assetFromUrl(entry);
      if (asset) assets.push(asset);
    } else if (Array.isArray(entry)) {
      entry.forEach(visit);
    } else if (entry && typeof entry === "object") {
      const record = entry as Record<string, unknown>;
      const bucket = record["bucket"];
      const path = record["path"];
      if (
        typeof bucket === "string" &&
        buckets.includes(bucket as (typeof buckets)[number]) &&
        typeof path === "string"
      ) {
        assets.push({ bucket, path });
      } else {
        Object.values(record).forEach(visit);
      }
    }
  };
  visit(value);
  return assets;
}

const assetKey = ({ bucket, path }: StoredAsset) => `${bucket}/${path}`;

/** Delete candidate files only when no live page, record, or saved draft uses them. */
export async function cleanupUnreferencedStorageAssets(candidates: unknown[]) {
  const client = supabase;
  if (!client || !candidates.length) return;
  try {
    const uniqueCandidates = new Map(
      candidates.flatMap((value) =>
        findStoredAssets(value).map(
          (asset) => [assetKey(asset), asset] as const,
        ),
      ),
    );
    if (!uniqueCandidates.size) return;

    const results = await Promise.all([
      client.from("site_content").select("body"),
      client.from("packages").select("images"),
      client.from("destinations").select("image"),
      client.from("gallery").select("image"),
      client.from("reviews").select("profile_photo_url"),
      client.from("cms_collection_drafts").select("body"),
    ]);
    const failed = results.find((result) => result.error);
    if (failed?.error) {
      console.warn(
        "Storage cleanup skipped because content references could not be checked.",
        failed.error,
      );
      return;
    }

    const referenced = new Set<string>();
    for (const result of results) {
      for (const row of result.data ?? []) {
        for (const asset of findStoredAssets(row))
          referenced.add(assetKey(asset));
      }
    }

    const removable = [...uniqueCandidates.values()].filter(
      (asset) => !referenced.has(assetKey(asset)),
    );
    await Promise.all(
      buckets.map(async (bucket) => {
        const paths = removable
          .filter((asset) => asset.bucket === bucket)
          .map((asset) => asset.path);
        if (!paths.length) return;
        const { error } = await client.storage.from(bucket).remove(paths);
        if (error)
          console.warn(`Could not remove unused ${bucket} assets.`, error);
      }),
    );
  } catch (error) {
    console.warn(
      "Storage cleanup failed; media content was left untouched.",
      error,
    );
  }
}
