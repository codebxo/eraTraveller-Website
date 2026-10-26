import {
  defaultSiteContent,
  parseSiteContent,
  type SiteContent,
} from "@/config/content";
import { supabase } from "@/lib/supabase";
import { cleanupUnreferencedStorageAssets } from "@/services/storageCleanup";

export const CONTENT_MIGRATION =
  "supabase/migrations/20261023_site_content.sql";
export class ContentSetupError extends Error {
  constructor() {
    super(
      `Website content editing needs the database update in ${CONTENT_MIGRATION}.`,
    );
    this.name = "ContentSetupError";
  }
}
const missingTable = (error: { code?: string }) =>
  error.code === "42P01" || error.code === "PGRST205";

export const contentService = {
  published: async (): Promise<SiteContent> => {
    if (!supabase) return structuredClone(defaultSiteContent);
    const { data, error } = await supabase
      .from("site_content")
      .select("body")
      .eq("id", "published")
      .maybeSingle();
    if (error) {
      if (missingTable(error)) return structuredClone(defaultSiteContent);
      throw error;
    }
    return data ? parseSiteContent(data.body) : structuredClone(defaultSiteContent);
  },
  draft: async (): Promise<{
    content: SiteContent;
    updatedAt: string | null;
  }> => {
    if (!supabase) throw new Error("Connect Supabase to edit website content.");
    const { data, error } = await supabase
      .from("site_content")
      .select("id,body,updated_at")
      .in("id", ["draft", "published"]);
    if (error) {
      if (missingTable(error)) throw new ContentSetupError();
      throw error;
    }
    const row =
      data?.find((r) => r.id === "draft") ??
      data?.find((r) => r.id === "published");
    return {
      content: row ? parseSiteContent(row.body) : structuredClone(defaultSiteContent),
      updatedAt: row?.updated_at ?? null,
    };
  },
  save: async (content: SiteContent, publish = false): Promise<void> => {
    if (!supabase) throw new Error("Connect Supabase to save website content.");
    const body = parseSiteContent(content);
    const previous = await supabase
      .from("site_content")
      .select("body")
      .in("id", ["draft", "published"]);
    const rows = publish
      ? [
          { id: "draft", body },
          { id: "published", body },
        ]
      : [{ id: "draft", body }];
    const { error } = await supabase.from("site_content").upsert(rows);
    if (error) {
      if (missingTable(error)) throw new ContentSetupError();
      throw error;
    }
    if (!previous.error) {
      await cleanupUnreferencedStorageAssets(
        (previous.data ?? []).map((row) => row.body),
      );
    }
  },
};
