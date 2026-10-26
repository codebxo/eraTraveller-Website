import { useEffect, useState } from "react";
import {
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { gallery as starterGallery } from "@/data/mock";
import { useCmsCollectionDraft } from "@/hooks/useCmsCollectionDraft";
import { CmsCollectionActions } from "@/components/admin/CmsCollectionActions";
import {
  hasCmsSeededDefaults,
  markCmsDefaultsSeeded,
} from "@/services/cmsSeedState";

type GalleryRow = {
  id: string;
  image: string;
  title: string;
  destination: string;
  category: string;
  description: string;
};
const categories = [
  "Tours",
  "Destinations",
  "Hotels",
  "Groups",
  "Events",
  "Customer Moments",
];

export function GalleryManager() {
  const [uploading, setUploading] = useState(false);
  const loadLiveRows = async () => {
      const { data, error: requestError } = await supabase!
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });
      if (requestError) throw requestError;
      const alreadySeeded = await hasCmsSeededDefaults("gallery");
      if (!alreadySeeded && !data?.length) {
        const starterRows = starterGallery.map((row, index) => ({
          // Stable UUIDs make this initial import safe if development Strict
          // Mode or two admin sessions trigger the empty-state check together.
          id: `90000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
          image: row.image,
          title: row.title,
          destination: row.destination,
          category: row.category,
          description: row.description,
        }));
        const { error: seedError } = await supabase!
          .from("gallery")
          .upsert(starterRows, { onConflict: "id", ignoreDuplicates: true });
        if (seedError) throw seedError;
        await markCmsDefaultsSeeded("gallery");
        const { data: seeded, error: reloadError } = await supabase!
          .from("gallery")
          .select("*")
          .order("created_at", { ascending: false });
        if (reloadError) throw reloadError;
        return (seeded ?? []) as GalleryRow[];
      } else {
        if (!alreadySeeded) await markCmsDefaultsSeeded("gallery");
        return (data ?? []) as GalleryRow[];
      }
  };
  const publishRows = async (nextRows: GalleryRow[]) => {
    const { data: live, error: loadError } = await supabase!
      .from("gallery").select("id,image");
    if (loadError) throw loadError;
    if (nextRows.length) {
      const { error } = await supabase!.from("gallery").upsert(nextRows, { onConflict: "id" });
      if (error) throw error;
    }
    const kept = new Set(nextRows.map((row) => row.id));
    const removed = (live ?? []).filter((row) => !kept.has(row.id));
    for (const row of removed) {
      const { error } = await supabase!.from("gallery").delete().eq("id", row.id);
      if (error) throw error;
      const path = String(row.image).split("/storage/v1/object/public/gallery/")[1];
      if (path) await supabase!.storage.from("gallery").remove([decodeURIComponent(path)]);
    }
  };
  const collectionDraft = useCmsCollectionDraft<GalleryRow>("gallery", loadLiveRows, publishRows);
  const { rows, changeRows, loading, dirty, saving, refresh, saveDraft, publish } = collectionDraft;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function upload(files: File[]) {
    if (!supabase) return;
    setUploading(true);
    try {
      for (const file of files) {
        if (
          !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
            file.type,
          ) ||
          file.size > 5 * 1024 * 1024
        )
          throw new Error(
            `${file.name}: choose a supported image smaller than 5 MB.`,
          );
        const path = `${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
        const { error: uploadError } = await supabase.storage
          .from("gallery")
          .upload(path, file, { contentType: file.type });
        if (uploadError) throw uploadError;
        const image = supabase.storage.from("gallery").getPublicUrl(path)
          .data.publicUrl;
        changeRows((current) => [{
          id: crypto.randomUUID(),
          image,
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
          destination: "",
          category: "Tours",
          description: "",
        }, ...current]);
      }
      toast.success(files.length > 1 ? "Photos added to the draft." : "Photo added to the draft.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload the photo.",
      );
    } finally {
      setUploading(false);
    }
  }
  async function replaceImage(row: GalleryRow, file?: File) {
    if (!supabase || !file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) ||
      file.size > 5 * 1024 * 1024
    ) {
      toast.error(`${file.name}: choose a supported image smaller than 5 MB.`);
      return;
    }

    setUploading(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(path, file, { contentType: file.type });
      if (uploadError) throw uploadError;

      const image = supabase.storage.from("gallery").getPublicUrl(path)
        .data.publicUrl;
      update(row.id, { image });
      toast.success("Photo replaced in the draft. Publish to apply it.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "Could not replace the photo.",
      );
    } finally {
      setUploading(false);
    }
  }
  async function remove(row: GalleryRow) {
    if (!supabase || !confirm("Delete this photo from your gallery?")) return;
    changeRows((current) => current.filter((item) => item.id !== row.id));
    toast.success("Photo removed from the draft. Publish to apply it.");
  }
  function update(id: string, patch: Partial<GalleryRow>) {
    changeRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }
  return (
    <div className="space-y-6">
      <CmsCollectionActions dirty={dirty} saving={saving} onSaveDraft={() => void saveDraft()} onPublish={() => void publish()} />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5">
        <div>
          <h2 className="font-semibold">A collection of beautiful moments</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload photos, tell their story and choose a category.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh gallery"
            disabled={loading}
            onClick={() => void refresh()}
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground ${uploading ? "pointer-events-none opacity-50" : "hover:bg-primary/90"}`}
          >
            <Upload className="size-4" />
            {uploading ? "Uploading…" : "Add photos"}
            <input
              disabled={uploading}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                if (files.length) void upload(files);
              }}
            />
          </label>
        </div>
      </div>
      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading photos…
        </div>
      )}
      {!loading && rows.length === 0 && (
        <div className="rounded-2xl border border-dashed py-20 text-center">
          <ImagePlus className="mx-auto size-9 text-primary/30" />
          <h3 className="mt-4 font-semibold">
            Your story starts with a photo.
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your first destination or traveller moment.
          </p>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.id}
            className="overflow-hidden rounded-2xl border bg-card"
          >
            <div className="relative">
              <img
                src={row.image}
                alt={row.title || "Gallery photograph"}
                loading="lazy"
                className="aspect-[3/2] w-full bg-secondary object-cover"
              />
              <label
                className={`absolute bottom-3 left-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-background/95 px-3 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-background ${uploading ? "pointer-events-none opacity-50" : ""}`}
              >
                <ImagePlus className="size-3.5" />
                Change photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void replaceImage(row, file);
                  }}
                />
              </label>
              <button
                aria-label={`Delete ${row.title || "photo"}`}
                disabled={uploading}
                onClick={() => void remove(row)}
                className="absolute right-3 top-3 rounded-full bg-background/95 p-2.5 text-destructive shadow-sm hover:bg-background disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <label className="block text-xs font-semibold">
                Photo title
                <Input
                  className="mt-1.5"
                  value={row.title}
                  onChange={(event) =>
                    update(row.id, { title: event.target.value })
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold">
                  Destination
                  <Input
                    className="mt-1.5"
                    value={row.destination}
                    onChange={(event) =>
                      update(row.id, { destination: event.target.value })
                    }
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Category
                  <select
                    className="mt-1.5 h-10 w-full rounded-md border bg-background px-2 text-xs font-normal"
                    value={row.category}
                    onChange={(event) =>
                      update(row.id, { category: event.target.value })
                    }
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block text-xs font-semibold">
                Caption
                <Textarea
                  className="mt-1.5"
                  rows={2}
                  value={row.description}
                  onChange={(event) =>
                    update(row.id, { description: event.target.value })
                  }
                />
              </label>
              <p className="text-[11px] text-muted-foreground">Changes are staged. Save draft or publish above.</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
