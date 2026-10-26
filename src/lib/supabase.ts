import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as
  string | undefined;
const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export const supabase =
  supabaseUrl && anonKey ? createClient(supabaseUrl, anonKey) : null;

export const isSupabaseConfigured = Boolean(supabase);

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the deployment environment.",
    );
  }
  return supabase;
}
