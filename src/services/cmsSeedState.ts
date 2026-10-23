import { supabase } from "@/lib/supabase";

export const CMS_SEED_STATE_MIGRATION =
  "supabase/migrations/20261024_reviews_admin_policies.sql";

export type SeedCollection = "packages" | "destinations" | "gallery" | "reviews";

export async function hasCmsSeededDefaults(collection: SeedCollection) {
  if (!supabase) throw new Error("Connect Supabase to manage website content.");
  const { data, error } = await supabase
    .from("cms_seed_state")
    .select("id")
    .eq("id", collection)
    .maybeSingle();
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      throw new Error(`Apply ${CMS_SEED_STATE_MIGRATION} in Supabase SQL Editor.`);
    }
    throw error;
  }
  return Boolean(data);
}

export async function markCmsDefaultsSeeded(collection: SeedCollection) {
  if (!supabase) throw new Error("Connect Supabase to manage website content.");
  const { error } = await supabase
    .from("cms_seed_state")
    .upsert({ id: collection }, { onConflict: "id" });
  if (error) throw error;
}
