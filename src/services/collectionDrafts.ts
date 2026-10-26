import { supabase } from "@/lib/supabase";

export type CmsCollection = "packages" | "destinations" | "gallery" | "reviews";
export const COLLECTION_DRAFTS_MIGRATION =
  "supabase/migrations/20261025_collection_drafts.sql";

export async function readCollectionDraft<T>(collection: CmsCollection) {
  if (!supabase) throw new Error("Connect Supabase to edit website content.");
  const { data, error } = await supabase
    .from("cms_collection_drafts")
    .select("body,updated_at")
    .eq("collection", collection)
    .maybeSingle();
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      throw new Error(`Apply ${COLLECTION_DRAFTS_MIGRATION} in Supabase SQL Editor.`);
    }
    throw error;
  }
  return (data?.body as T | undefined) ?? null;
}

export async function saveCollectionDraft(
  collection: CmsCollection,
  body: unknown,
) {
  if (!supabase) throw new Error("Connect Supabase to edit website content.");
  const { error } = await supabase
    .from("cms_collection_drafts")
    .upsert({ collection, body }, { onConflict: "collection" });
  if (error) throw error;
}

export async function deleteCollectionDraft(collection: CmsCollection) {
  if (!supabase) throw new Error("Connect Supabase to edit website content.");
  const { error } = await supabase
    .from("cms_collection_drafts")
    .delete()
    .eq("collection", collection);
  if (error) throw error;
}
