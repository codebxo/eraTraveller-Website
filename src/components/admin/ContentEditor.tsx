import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CircleAlert,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  PanelTop,
  BriefcaseBusiness,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  siteContentSchema,
  type ContentService,
  type SiteContent,
} from "@/config/content";
import { contentService, ContentSetupError } from "@/services/content";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { sectionSources } from "@/config/homepageSections";
import { cleanupUnreferencedStorageAssets } from "@/services/storageCleanup";

import { ArabicContentEditor } from "@/components/admin/ArabicContentEditor";

export type ContentView = "homepage" | "about" | "services" | "settings" | "arabic";

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-bold tracking-wide text-foreground">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-xs leading-relaxed text-muted-foreground">
          {hint}
        </span>
      )}
    </label>
  );
}

export function ImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  function changeImage(next: string) {
    if (value && value !== next) {
      void cleanupUnreferencedStorageAssets([value]);
    }
    onChange(next);
  }
  async function upload(file: File) {
    if (!supabase) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) ||
      file.size > 5 * 1024 * 1024
    ) {
      toast.error("Choose a JPG, PNG, WebP or AVIF image smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const path = `site-content/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
      const { error } = await supabase.storage
        .from("gallery")
        .upload(path, file, { contentType: file.type });
      if (error) throw error;
      changeImage(
        supabase.storage.from("gallery").getPublicUrl(path).data.publicUrl,
      );
      toast.success("Image uploaded. Save or publish to use it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt="Selected image preview"
            className="size-16 shrink-0 rounded-xl bg-muted object-cover"
          />
        )}
        <Input
          aria-label="Image URL"
          value={value}
          onChange={(event) => changeImage(event.target.value)}
          placeholder="Image URL"
        />
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs font-semibold hover:bg-secondary">
        <Upload className="size-3.5" />
        {uploading ? "Uploading…" : "Upload image"}
        <input
          disabled={uploading}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void upload(file);
            event.currentTarget.value = "";
          }}
        />
      </label>
    </div>
  );
}

function VideoField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  function changeVideo(next: string) {
    if (value && value !== next) {
      void cleanupUnreferencedStorageAssets([value]);
    }
    onChange(next);
  }
  async function upload(file: File) {
    if (!supabase) return;
    if (file.type !== "video/mp4" || file.size > 50 * 1024 * 1024) {
      toast.error("Choose an MP4 video smaller than 50 MB.");
      return;
    }
    setUploading(true);
    try {
      const path = `site-content/hero-${crypto.randomUUID()}.mp4`;
      const { error } = await supabase.storage
        .from("gallery")
        .upload(path, file, { contentType: file.type, cacheControl: "3600" });
      if (error) throw error;
      changeVideo(supabase.storage.from("gallery").getPublicUrl(path).data.publicUrl);
      toast.success("Hero video uploaded. Save or publish to use it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Video upload failed.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="space-y-3">
      <Input
        aria-label="Background video URL"
        value={value}
        onChange={(event) => changeVideo(event.target.value)}
        placeholder="/hero.mp4 or https://…"
      />
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs font-semibold hover:bg-secondary">
        <Upload className="size-3.5" />
        {uploading ? "Uploading…" : "Upload MP4 video"}
        <input
          disabled={uploading}
          type="file"
          accept="video/mp4,.mp4"
          className="sr-only"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void upload(file);
            event.currentTarget.value = "";
          }}
        />
      </label>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Upload an MP4 up to 50 MB or use a video already in the public folder.
      </p>
    </div>
  );
}

const titles: Record<ContentView, { title: string; description: string }> = {
  arabic: {
    title: "Speak to your Arabic travellers.",
    description: "Manage the Arabic wording used across your website.",
  },
  homepage: {
    title: "Make a great first impression.",
    description:
      "Edit section headings, choose what appears and arrange the homepage.",
  },
  about: {
    title: "Tell your story.",
    description: "The company story used on your homepage and About Us page.",
  },
  services: {
    title: "More ways to explore.",
    description:
      "Manage your Umrah, wellness and transportation service cards.",
  },
  settings: {
    title: "Keep the details up to date.",
    description:
      "Update the public contact information and social accounts across your website.",
  },
};

export function ContentEditor({
  view,
  onDirtyChange,
  initialSection = "saudi",
  initialServiceKind,
  onManageContent,
}: {
  view: ContentView;
  onDirtyChange?: (dirty: boolean) => void;
  initialSection?: string;
  initialServiceKind?: string;
  onManageContent?: (module: string, section?: string) => void;
}) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-site-content"],
    queryFn: contentService.draft,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);
  const [activeSection, setActiveSection] = useState(initialSection);
  useEffect(() => setActiveSection(initialSection), [initialSection]);
  const [activeService, setActiveService] = useState("umrah-journey");
  const editorPanelRef = useRef<HTMLDivElement>(null);
  function scrollToEditor() {
    requestAnimationFrame(() => {
      editorPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  useEffect(() => {
    if (!initialServiceKind || !query.data) return;
    const selected = query.data.content.services.find(
      (item) => item.kind === initialServiceKind,
    );
    if (selected) setActiveService(selected.id);
  }, [initialServiceKind, query.data]);
  useEffect(() => {
    if (query.data && !dirty) setDraft(structuredClone(query.data.content));
  }, [query.data, dirty]);
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    const protectDraft = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", protectDraft);
    return () => window.removeEventListener("beforeunload", protectDraft);
  }, [dirty]);

  function change(update: (content: SiteContent) => SiteContent) {
    setDraft((previous) => (previous ? update(previous) : previous));
    setDirty(true);
  }
  async function save(publish: boolean) {
    if (!draft) return;
    const parsed = siteContentSchema.safeParse(draft);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      toast.error(
        `${issue?.path.join(" → ") || "Content"}: ${issue?.message || "Please check the fields."}`,
      );
      return;
    }
    setSaving(publish ? "publish" : "draft");
    try {
      await contentService.save(parsed.data, publish);
      setDirty(false);
      queryClient.setQueryData(["admin-site-content"], {
        content: parsed.data,
        updatedAt: new Date().toISOString(),
      });
      if (publish) {
        queryClient.setQueryData(["site-content"], parsed.data);
        await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      }
      toast.success(
        publish
          ? "Your website content is published."
          : "Draft saved. The live website has not changed.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save your changes.",
      );
    } finally {
      setSaving(null);
    }
  }
  if (query.isLoading)
    return (
      <div className="flex items-center gap-3 rounded-2xl border bg-card p-8 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading website content…
      </div>
    );
  if (query.error)
    return (
      <div className="rounded-2xl border border-accent/20 bg-accent/5 p-7">
        <CircleAlert className="mb-4 size-7 text-accent" />
        <h2 className="font-display text-xl font-bold">
          {query.error instanceof ContentSetupError
            ? "One database update to get started"
            : "We couldn't load your content"}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {query.error instanceof Error
            ? query.error.message
            : "Check your Supabase connection and try again."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Your current website continues to use its existing content. See
          CMS_UPGRADE_SETUP.md for the setup steps.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          <RefreshCw
            className={`mr-2 size-4 ${query.isFetching ? "animate-spin" : ""}`}
          />
          Refresh content
        </Button>
      </div>
    );
  if (!draft) return null;

  const section =
    draft.sections.find((item) => item.id === activeSection) ??
    draft.sections[0];
  const service =
    draft.services.find((item) => item.id === activeService) ??
    draft.services[0];
  const updateService = (patch: Partial<ContentService>) => {
    if (service)
      change((current) => ({
        ...current,
        services: current.services.map((item) =>
          item.id === service.id ? { ...item, ...patch } : item,
        ),
      }));
  };
  const sectionIndex = draft.sections.findIndex(
    (item) => item.id === section?.id,
  );
  function moveSection(direction: number) {
    change((current) => {
      const sections = [...current.sections];
      const other = sectionIndex + direction;
      if (sectionIndex < 0 || other < 0 || other >= sections.length)
        return current;
      [sections[sectionIndex], sections[other]] = [
        sections[other]!,
        sections[sectionIndex]!,
      ];
      return { ...current, sections };
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            Website editor
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {titles[view].title}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {titles[view].description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={`size-1.5 rounded-full ${dirty ? "bg-accent" : "bg-primary"}`}
            />
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
          <Button
            variant="outline"
            disabled={saving !== null || query.isFetching}
            onClick={() => {
              if (
                dirty &&
                !confirm("Discard unsaved changes and reload the saved draft?")
              )
                return;
              setDirty(false);
              void queryClient.invalidateQueries({ queryKey: ["admin-arabic-sources"] });
              void query.refetch();
            }}
          >
            <RefreshCw
              className={`size-4 ${query.isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            variant="outline"
            disabled={saving !== null}
            onClick={() => void save(false)}
          >
            {saving === "draft" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save draft
          </Button>
          <Button
            disabled={saving !== null}
            className="rounded-full px-5"
            onClick={() => void save(true)}
          >
            {saving === "publish" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Globe className="size-4" />
            )}
            Publish
          </Button>
        </div>
      </div>

      {view === "arabic" && (
        <ArabicContentEditor
          content={draft}
          onChange={(ar) =>
            change((previous) => ({
              ...previous,
              translations: { ...previous.translations, ar },
            }))
          }
        />
      )}
      {view === "homepage" && (
        <div className="grid gap-5 xl:grid-cols-[15.625rem_1fr]">
          <div className="space-y-1 rounded-2xl border bg-card p-3">
            <button
              type="button"
              onClick={() => {
                setActiveSection("hero");
                scrollToEditor();
              }}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-colors ${activeSection === "hero" ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
            >
              <PanelTop className="size-4" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Homepage hero</span>
                <span className="mt-1 block text-xs opacity-75">
                  Main banner and video
                </span>
                {!draft.hero.enabled && (
                  <span className="mt-1 block text-[10px]">Hidden on website</span>
                )}
              </span>
            </button>
            {draft.sections.map((item, index) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  scrollToEditor();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-colors ${item.id === activeSection ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
              >
                <span className="text-[10px] opacity-50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {sectionSources[item.id]?.label ?? item.id}
                  </span>
                  <span className="mt-1 block text-xs leading-5 opacity-75">
                    {item.title}
                  </span>
                  {!item.enabled && (
                    <span className="mt-1 block text-[10px]">
                      Hidden on website
                    </span>
                  )}
                </span>
                <span
                  className={`size-1.5 rounded-full ${item.enabled ? "bg-accent" : "bg-muted-foreground/30"}`}
                />
              </button>
            ))}
          </div>
          {activeSection === "hero" ? (
          <div ref={editorPanelRef} className="scroll-mt-6 space-y-5 rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between gap-4 border-b pb-5">
              <div>
                <h3 className="font-semibold">Homepage hero</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Control the first section visitors see on the homepage.
                </p>
              </div>
              <Switch
                aria-label="Show homepage hero"
                checked={draft.hero.enabled}
                onCheckedChange={(enabled) =>
                  change((current) => ({ ...current, hero: { ...current.hero, enabled } }))
                }
              />
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Small heading">
                <Input value={draft.hero.eyebrow} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, eyebrow: event.target.value } }))} />
              </Field>
              <Field label="Main heading">
                <Input value={draft.hero.title} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, title: event.target.value } }))} />
              </Field>
              <div className="lg:col-span-2">
                <Field label="Introduction">
                  <Textarea rows={3} value={draft.hero.description} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, description: event.target.value } }))} />
                </Field>
              </div>
              <Field label="Background video" hint="The video replaces the current hero video after publishing.">
                <VideoField value={draft.hero.video} onChange={(video) => change((current) => ({ ...current, hero: { ...current.hero, video } }))} />
              </Field>
              <Field label="Video poster image">
                <ImageField value={draft.hero.poster} onChange={(poster) => change((current) => ({ ...current, hero: { ...current.hero, poster } }))} />
              </Field>
              <Field label="Primary button label">
                <Input value={draft.hero.primaryLabel} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, primaryLabel: event.target.value } }))} />
              </Field>
              <Field label="Primary button link" hint="For example: /tours">
                <Input value={draft.hero.primaryHref} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, primaryHref: event.target.value } }))} />
              </Field>
              <Field label="Secondary button label">
                <Input value={draft.hero.secondaryLabel} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, secondaryLabel: event.target.value } }))} />
              </Field>
              <Field label="Secondary button link" hint="For example: /contact">
                <Input value={draft.hero.secondaryHref} onChange={(event) => change((current) => ({ ...current, hero: { ...current.hero, secondaryHref: event.target.value } }))} />
              </Field>
            </div>
          </div>
          ) : section && (
          <div ref={editorPanelRef} className="scroll-mt-6 space-y-5 rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold capitalize">
                  {sectionSources[section.id]?.label ?? section.id}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Edit the heading below. Use the content button to choose the
                  cards or photos in this section.
                </p>
              </div>
              <Switch
                aria-label="Show section on homepage"
                checked={section.enabled}
                onCheckedChange={(enabled) =>
                  change((current) => ({
                    ...current,
                    sections: current.sections.map((item) =>
                      item.id === section.id ? { ...item, enabled } : item,
                    ),
                  }))
                }
              />
            </div>
            {sectionSources[section.id] && (
              <div className="space-y-3 rounded-xl border bg-secondary/30 p-4">
                <p className="text-xs font-semibold">
                  Cards and content in this section
                </p>
                <p className="text-sm text-muted-foreground">
                  {sectionSources[section.id]!.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {onManageContent && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        onManageContent(
                          sectionSources[section.id]!.module,
                          section.id,
                        )
                      }
                    >
                      {sectionSources[section.id]!.action}
                    </Button>
                  )}
                  <Button asChild variant="outline" size="sm">
                    <a
                      href={`/#${sectionSources[section.id]!.anchor}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View section on website
                    </a>
                  </Button>
                </div>
              </div>
            )}
            {(
              [
                ["eyebrow", "Small heading"],
                ["title", "Main heading"],
                ["description", "Introduction"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                {key === "description" ? (
                  <Textarea
                    rows={3}
                    value={section[key]}
                    onChange={(event) =>
                      change((current) => ({
                        ...current,
                        sections: current.sections.map((item) =>
                          item.id === section.id
                            ? { ...item, [key]: event.target.value }
                            : item,
                        ),
                      }))
                    }
                  />
                ) : (
                  <Input
                    value={section[key]}
                    onChange={(event) =>
                      change((current) => ({
                        ...current,
                        sections: current.sections.map((item) =>
                          item.id === section.id
                            ? { ...item, [key]: event.target.value }
                            : item,
                        ),
                      }))
                    }
                  />
                )}
              </Field>
            ))}
            <div className="flex gap-2 border-t pt-5">
              <Button
                variant="outline"
                size="sm"
                disabled={sectionIndex <= 0}
                onClick={() => moveSection(-1)}
              >
                <ArrowUp className="size-3.5" />
                Move up
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={sectionIndex >= draft.sections.length - 1}
                onClick={() => moveSection(1)}
              >
                <ArrowDown className="size-3.5" />
                Move down
              </Button>
            </div>
          </div>
          )}
        </div>
      )}

      {view === "about" && (
        <div className="grid gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[1fr_18.75rem]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input
                value={draft.about.eyebrow}
                onChange={(event) =>
                  change((current) => ({
                    ...current,
                    about: { ...current.about, eyebrow: event.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Main heading">
              <Input
                value={draft.about.title}
                onChange={(event) =>
                  change((current) => ({
                    ...current,
                    about: { ...current.about, title: event.target.value },
                  }))
                }
              />
            </Field>
            {draft.about.paragraphs.map((paragraph, index) => (
              <Field key={index} label={`Paragraph ${index + 1}`}>
                <div className="flex gap-2">
                  <Textarea
                    rows={4}
                    value={paragraph}
                    onChange={(event) =>
                      change((current) => ({
                        ...current,
                        about: {
                          ...current.about,
                          paragraphs: current.about.paragraphs.map(
                            (value, i) =>
                              i === index ? event.target.value : value,
                          ),
                        },
                      }))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove paragraph ${index + 1}`}
                    onClick={() =>
                      change((current) => ({
                        ...current,
                        about: {
                          ...current.about,
                          paragraphs: current.about.paragraphs.filter(
                            (_, i) => i !== index,
                          ),
                        },
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Field>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                change((current) => ({
                  ...current,
                  about: {
                    ...current.about,
                    paragraphs: [...current.about.paragraphs, ""],
                  },
                }))
              }
            >
              <Plus className="size-4" />
              Add paragraph
            </Button>
          </div>
          <Field label="Company story image">
            <ImageField
              value={draft.about.image}
              onChange={(image) =>
                change((current) => ({
                  ...current,
                  about: { ...current.about, image },
                }))
              }
            />
          </Field>
        </div>
      )}

      {view === "settings" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5 rounded-2xl border bg-card p-6">
            <h3 className="font-semibold">Company & contact</h3>
            <Field label="Brand tagline">
              <Input
                value={draft.tagline}
                onChange={(event) =>
                  change((current) => ({
                    ...current,
                    tagline: event.target.value,
                  }))
                }
              />
            </Field>
            {Object.entries(draft.contact).map(([key, value]) => (
              <Field
                key={key}
                label={
                  key === "whatsapp"
                    ? "WhatsApp number (country code, digits only)"
                    : key.charAt(0).toUpperCase() + key.slice(1)
                }
              >
                <Input
                  value={value}
                  onChange={(event) =>
                    change((current) => ({
                      ...current,
                      contact: {
                        ...current.contact,
                        [key]: event.target.value,
                      },
                    }))
                  }
                />
              </Field>
            ))}
          </div>
          <div className="space-y-5 rounded-2xl border bg-card p-6">
            <h3 className="font-semibold">Social profiles</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use full links to your company's profiles. Leave unused channels
              empty.
            </p>
            {Object.entries(draft.social).map(([key, value]) => (
              <Field
                key={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
              >
                <Input
                  value={value}
                  type="url"
                  placeholder="https://"
                  onChange={(event) =>
                    change((current) => ({
                      ...current,
                      social: { ...current.social, [key]: event.target.value },
                    }))
                  }
                />
              </Field>
            ))}
          </div>
          <div className="space-y-5 rounded-2xl border bg-card p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold">Company highlights</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  The statistics shown with your company story. Use figures you
                  can confirm.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={draft.stats.length >= 8}
                onClick={() =>
                  change((current) => ({
                    ...current,
                    stats: [
                      ...current.stats,
                      { label: "New highlight", value: 0, suffix: "+" },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" />
                Add highlight
              </Button>
            </div>
            {draft.stats.length === 0 && (
              <p className="rounded-xl bg-secondary/40 p-4 text-sm text-muted-foreground">
                No company highlights. Add one to display it with your company
                story.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {draft.stats.map((stat, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-xl border bg-background p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Highlight {index + 1}
                    </span>
                    <Button
                      aria-label={`Remove highlight ${index + 1}`}
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() =>
                        change((current) => ({
                          ...current,
                          stats: current.stats.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                  <Field label="Label">
                    <Input
                      value={stat.label}
                      onChange={(event) =>
                        change((current) => ({
                          ...current,
                          stats: current.stats.map((item, i) =>
                            i === index
                              ? { ...item, label: event.target.value }
                              : item,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Value">
                      <Input
                        type="number"
                        min="0"
                        step="any"
                        value={stat.value}
                        onChange={(event) =>
                          change((current) => ({
                            ...current,
                            stats: current.stats.map((item, i) =>
                              i === index
                                ? { ...item, value: Number(event.target.value) }
                                : item,
                            ),
                          }))
                        }
                      />
                    </Field>
                    <Field label="Suffix (e.g. + or %)">
                      <Input
                        value={stat.suffix}
                        onChange={(event) =>
                          change((current) => ({
                            ...current,
                            stats: current.stats.map((item, i) =>
                              i === index
                                ? { ...item, suffix: event.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "services" && (
        <div className="grid gap-5 xl:grid-cols-[15.625rem_1fr]">
          <div className="space-y-2 rounded-2xl border bg-card p-3">
            {draft.services.map((item) => (
              <button
                key={item.id}
                className={`w-full rounded-xl px-3 py-3 text-left ${item.id === service?.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
                onClick={() => {
                  setActiveService(item.id);
                  scrollToEditor();
                }}
              >
                <span className="block text-[9px] font-bold uppercase tracking-widest opacity-60">
                  {item.kind}
                </span>
                <span className="mt-1 block text-xs font-semibold">
                  {item.title}
                </span>
              </button>
            ))}
            <Button
              variant="outline"
              className="mt-3 w-full"
              onClick={() => {
                const id = `service-${crypto.randomUUID()}`;
                change((current) => ({
                  ...current,
                  services: [
                    ...current.services,
                    {
                      id,
                      kind: "wellness",
                      title: "New service",
                      description: "",
                      image: "",
                      price: "Request a quote",
                      detail: "",
                      features: [],
                    },
                  ],
                }));
                setActiveService(id);
                scrollToEditor();
              }}
            >
              <Plus className="size-4" />
              Add service
            </Button>
          </div>
          {service ? (
            <div ref={editorPanelRef} className="scroll-mt-6 space-y-5 rounded-2xl border bg-card p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold">Service details</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => {
                    if (
                      confirm(
                        "Remove this service? Publish your changes to remove it from the website.",
                      )
                    )
                      change((current) => ({
                        ...current,
                        services: current.services.filter(
                          (item) => item.id !== service.id,
                        ),
                      }));
                  }}
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Service group">
                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    value={service.kind}
                    onChange={(event) =>
                      updateService({
                        kind: event.target.value as ContentService["kind"],
                      })
                    }
                  >
                    <option value="umrah">Umrah</option>
                    <option value="wellness">Medical & wellness</option>
                    <option value="transport">Transportation</option>
                  </select>
                </Field>
                <Field label="Title">
                  <Input
                    value={service.title}
                    onChange={(event) =>
                      updateService({ title: event.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Description">
                <Textarea
                  rows={3}
                  value={service.description}
                  onChange={(event) =>
                    updateService({ description: event.target.value })
                  }
                />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Price / enquiry text">
                  <Input
                    value={service.price}
                    onChange={(event) =>
                      updateService({ price: event.target.value })
                    }
                  />
                </Field>
                <Field label="Short category or duration">
                  <Input
                    value={service.detail}
                    onChange={(event) =>
                      updateService({ detail: event.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Features (one per line)">
                <Textarea
                  rows={3}
                  value={service.features.join("\n")}
                  onChange={(event) =>
                    updateService({ features: event.target.value.split("\n") })
                  }
                />
              </Field>
              <Field label="Service image">
                <ImageField
                  value={service.image}
                  onChange={(image) => updateService({ image })}
                />
              </Field>
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-8 text-center">
              <BriefcaseBusiness className="size-9 text-primary/25" />
              <h3 className="mt-4 font-display text-xl font-bold">
                Your next service starts here.
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Add a service to share your Umrah, wellness or transportation
                options with travellers.
              </p>
              <p className="mt-4 text-xs text-muted-foreground">
                Choose Add service to create your first card.
              </p>
            </div>
          )}
        </div>
      )}
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Check className="size-3.5 text-primary" />
        Drafts stay private. Publish when you're ready to update the public
        website.
      </p>
    </div>
  );
}
