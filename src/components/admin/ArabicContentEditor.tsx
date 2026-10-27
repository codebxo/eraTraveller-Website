import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw, Search } from "lucide-react";
import type { SiteContent } from "@/config/content";
import { supabase } from "@/lib/supabase";
import {
  readCollectionDraft,
  type CmsCollection,
} from "@/services/collectionDrafts";
import { arabic } from "@/i18n/ar";
import { arabicUI } from "@/i18n/ar-ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type SourceRow = {
  id: string;
  title?: string;
  name?: string;
  text?: string;
} & Record<string, unknown>;
const fields = new Set([
  "title",
  "name",
  "destination",
  "country",
  "short_description",
  "overview",
  "highlights",
  "included",
  "excluded",
  "important_info",
  "terms",
  "cancellation_policy",
  "itinerary",
  "faq",
  "question",
  "answer",
  "description",
  "hotel",
  "transportation",
  "flight_info",
  "availability",
  "blurb",
  "text",
  "package_name",
  "eyebrow",
  "primaryLabel",
  "secondaryLabel",
  "paragraphs",
  "tagline",
  "address",
  "label",
  "detail",
  "features",
  "price",
]);
function sourceTexts(value: unknown): string[] {
  const result = new Set<string>();
  const visit = (entry: unknown) => {
    if (typeof entry === "string") {
      const text = entry.replace(/\s+/g, " ").trim();
      if (/[A-Za-z]/.test(text) && !/^https?:|^\//.test(text)) result.add(text);
    } else if (Array.isArray(entry)) entry.forEach(visit);
    else if (entry && typeof entry === "object") {
      for (const [key, item] of Object.entries(entry)) {
        if (fields.has(key)) visit(item);
        else if (
          [
            "hero",
            "about",
            "contact",
            "sections",
            "services",
            "stats",
          ].includes(key)
        )
          visit(item);
      }
    }
  };
  visit(value);
  return [...result];
}

export function ArabicContentEditor({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (translations: Record<string, string>) => void;
}) {
  const [group, setGroup] = useState("homepage");
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const source = useQuery({
    queryKey: ["admin-arabic-sources"],
    queryFn: async () => {
      const client = supabase;
      if (!client) throw new Error("Connect Supabase to load your content.");
      const results = await Promise.all(
        (
          ["packages", "destinations", "gallery", "reviews"] as CmsCollection[]
        ).map(async (table) => {
          const [{ data, error }, savedDraft] = await Promise.all([
            client.from(table).select("*"),
            readCollectionDraft<SourceRow[]>(table),
          ]);
          if (error) throw error;
          return [table, savedDraft ?? ((data ?? []) as SourceRow[])] as const;
        }),
      );
      return Object.fromEntries(results);
    },
    refetchOnWindowFocus: false,
  });
  const rows = source.data?.[group] ?? [];
  const chosen = rows.find((row) => row.id === selected) ?? rows[0];
  const overrides = content.translations.ar;
  const translation = (text: string) =>
    Object.hasOwn(overrides, text)
      ? (overrides[text] ?? "")
      : Object.hasOwn(arabic, text)
        ? (arabic[text] ?? "")
        : "";
  const texts = useMemo(
    () =>
      group === "homepage"
        ? sourceTexts(content)
        : group === "labels"
          ? Object.keys(arabicUI)
          : chosen
            ? sourceTexts(chosen)
            : [],
    [group, content, chosen],
  );
  const missing = texts.filter((text) =>
    Object.hasOwn(overrides, text)
      ? !overrides[text]?.trim()
      : !Object.hasOwn(arabic, text),
  );
  const filtered = texts.filter(
    (text) =>
      (!missingOnly || missing.includes(text)) &&
      (!search ||
        `${text} ${translation(text)}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const change = (text: string, value: string) =>
    onChange({ ...overrides, [text]: value });
  return (
    <section className="space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div>
        <h3 className="text-lg font-bold">Arabic website content</h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Edit Arabic wording beside its English source. Use Save draft or
          Publish above when you finish. New English content appears here after
          saving it as a draft or publishing; add its Arabic wording before
          sharing it with Arabic visitors. Blank Arabic fields use the English
          text.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">
          Website area
          <select
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              setSelected("");
              setSearch("");
            }}
            className="h-11 rounded-xl border bg-background px-3 font-normal"
          >
            <option value="homepage">Homepage, company & services</option>
            <option value="packages">Tour packages</option>
            <option value="destinations">Destinations</option>
            <option value="gallery">Photo gallery</option>
            <option value="reviews">Traveller reviews</option>
            <option value="labels">Website buttons & labels</option>
          </select>
        </label>
        {!["homepage", "labels"].includes(group) && (
          <label className="grid gap-2 text-sm font-semibold">
            Choose content
            <select
              value={chosen?.id ?? ""}
              onChange={(event) => setSelected(event.target.value)}
              className="h-11 rounded-xl border bg-background px-3 font-normal"
            >
              <option value="" disabled>
                {source.isLoading ? "Loading…" : "Choose an item"}
              </option>
              {rows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.title ||
                    row.name ||
                    row.text?.slice(0, 70) ||
                    "Untitled"}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find English or Arabic text"
            className="pl-9"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={missingOnly}
            onChange={(event) => setMissingOnly(event.target.checked)}
          />
          Needs Arabic only ({missing.length})
        </label>
      </div>
      {source.isError && (
        <div role="alert" className="rounded-xl bg-accent/10 p-4 text-sm">
          Could not load content.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => void source.refetch()}
          >
            Try again
          </button>
        </div>
      )}
      <div className="space-y-4">
        {filtered.map((text) => {
          const custom =
            Object.hasOwn(overrides, text) && Boolean(overrides[text]?.trim());
          const edited = Object.hasOwn(overrides, text);
          return (
            <div
              key={text}
              className="grid gap-4 rounded-2xl border p-4 lg:grid-cols-2"
            >
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  English source
                </p>
                <p className="whitespace-pre-wrap text-sm leading-7" dir="auto">
                  {text}
                </p>
              </div>
              <label className="block">
                <span className="mb-2 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <span>
                    Arabic ·{" "}
                    {custom
                      ? "Your translation"
                      : !edited && Object.hasOwn(arabic, text)
                        ? "Starter translation"
                        : "Needs translation"}
                  </span>
                  {edited && (
                    <button
                      type="button"
                      aria-label={`Reset Arabic for ${text}`}
                      className="flex items-center gap-1 text-primary"
                      onClick={() => {
                        const next = { ...overrides };
                        delete next[text];
                        onChange(next);
                      }}
                    >
                      <RotateCcw className="size-3" />
                      Reset
                    </button>
                  )}
                </span>
                <Textarea
                  dir="rtl"
                  lang="ar"
                  value={translation(text)}
                  onChange={(event) => change(text, event.target.value)}
                  placeholder="أضف الترجمة العربية هنا"
                  className="min-h-24 font-arabic text-sm leading-7"
                />
              </label>
            </div>
          );
        })}
      </div>
      {!filtered.length && (
        <p className="rounded-xl bg-secondary/40 p-5 text-sm text-muted-foreground">
          {source.isLoading && !["homepage", "labels"].includes(group)
            ? "Loading your content…"
            : missingOnly
              ? "All text in this selection has Arabic wording."
              : "No matching text in this selection."}
        </p>
      )}
    </section>
  );
}
