import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { defaultSiteContent } from "@/config/content";
import { packageSections, applyPackagePlacementOrder, legacyPackagePlacements, starterPackagePlacements, PACKAGE_PLACEMENT_MIGRATION } from "@/config/homepageSections";
import type { HomepagePlacements, HomepagePackageSection } from "@/types";
import { contentService } from "@/services/content";
import { cleanupUnreferencedStorageAssets } from "@/services/storageCleanup";
import { PackagePlacementFields } from "@/components/admin/PackagePlacementFields";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Building2,
  Check,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Home,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings2,
  BriefcaseBusiness,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import {
  ContentEditor,
  ImageField,
  type ContentView,
} from "@/components/admin/ContentEditor";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import { CmsCollectionActions } from "@/components/admin/CmsCollectionActions";
import { useCmsCollectionDraft } from "@/hooks/useCmsCollectionDraft";
import { supabase } from "@/lib/supabase";
import {
  destinations as starterDestinations,
  packages as starterPackages,
} from "@/data/mock";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  hasCmsSeededDefaults,
  markCmsDefaultsSeeded,
} from "@/services/cmsSeedState";

type PackageRow = {
  homepage_placements: HomepagePlacements;
  id: string;
  created_at?: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  days: number;
  nights: number;
  price: number;
  rating?: number;
  review_count?: number;
  popularity?: number;
  discount_price: number | null;
  short_description: string;
  overview: string;
  highlights: string[];
  images: string[];
  included: string[];
  excluded: string[];
  important_info: string[];
  terms: string[];
  cancellation_policy: string[];
  categories: string[];
  featured: boolean;
  published: boolean;
  itinerary: { day: number; title: string; description: string }[];
  faq: { question: string; answer: string }[];
  hotel: string;
  transportation: string;
  flight_info: string;
  availability: string;
};

const emptyPackage: Partial<PackageRow> = {
  homepage_placements: {},
  slug: "",
  title: "",
  destination: "",
  country: "",
  days: 1,
  nights: 0,
  price: 0,
  discount_price: null,
  short_description: "",
  overview: "",
  highlights: [],
  images: [],
  included: [],
  excluded: [],
  important_info: [],
  terms: [],
  cancellation_policy: [],
  categories: ["International"],
  featured: false,
  published: true,
  itinerary: [],
  faq: [],
  hotel: "",
  transportation: "",
  flight_info: "",
  availability: "",
};

const adminNavigation = [
  { id: "homepage", label: "Homepage", icon: Home, group: "Website" },
  {
    id: "about",
    label: "About your company",
    icon: Building2,
    group: "Website",
  },
  { id: "services", label: "Services", icon: BriefcaseBusiness, group: "Website" },
  { id: "arabic", label: "Arabic content", icon: Globe, group: "Website" },
  { id: "packages", label: "Tour packages", icon: Package, group: "Content" },
  {
    id: "destinations",
    label: "Destinations",
    icon: Compass,
    group: "Content",
  },
  { id: "gallery", label: "Photo gallery", icon: ImagePlus, group: "Content" },
  { id: "reviews", label: "Traveller reviews", icon: Star, group: "Content" },
  { id: "enquiries", label: "Enquiry inbox", icon: Inbox, group: "Manage" },
  { id: "settings", label: "Site settings", icon: Settings2, group: "Manage" },
];

function getSavedAdminTab() {
  if (typeof window === "undefined") return "homepage";
  try {
    const saved = window.sessionStorage.getItem("eraTraveller:admin:tab");
    return adminNavigation.some((item) => item.id === saved)
      ? saved!
      : "homepage";
  } catch {
    return "homepage";
  }
}

function AdminSidebar({
  collapsed,
  onNavigate,
  activeTab,
  onToggle,
}: {
  collapsed: boolean;
  onNavigate: (tab: string) => void;
  activeTab: string;
  onToggle?: () => void;
}) {
  return (
    <aside
      onClick={(event) => {
        if (!onToggle || (event.target as HTMLElement).closest("button, a")) return;
        onToggle();
      }}
      className={`flex h-full flex-col bg-primary py-6 text-primary-foreground ${collapsed ? "px-2" : "px-5"}`}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggle?.();
        }}
        aria-label={collapsed ? "Expand CMS sidebar" : "Collapse CMS sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={`flex w-full flex-col py-3 text-left ${collapsed ? "items-center justify-center" : "items-start px-3"}`}
      >
        <span className="font-display text-xl font-extrabold">
          {collapsed ? "e" : <>era<span className="text-accent">Traveller</span></>}
        </span>
        {!collapsed && (
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.23em] text-white/45">
            Content studio
          </span>
        )}
      </button>
      <nav className="no-scrollbar mt-5 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" aria-label="Admin navigation">
        {adminNavigation.map((item, index) => (
          <div key={item.id} className="shrink-0">
            {item.group !== adminNavigation[index - 1]?.group && !collapsed && (
              <p className="mb-2 mt-5 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/35">
                {item.group}
              </p>
            )}
            <button
              onClick={(event) => {
                event.stopPropagation();
                onNavigate(item.id);
              }}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={activeTab === item.id ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition-colors ${collapsed ? "justify-center px-0" : ""} ${activeTab === item.id ? "bg-white text-primary shadow-sm" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
            >
              <item.icon className={`size-4 shrink-0 ${activeTab === item.id ? "text-accent" : ""}`} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-8">
        {!collapsed && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-medium">A world worth sharing.</p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/45">
              Keep your stories fresh and your next adventure closer.
            </p>
          </div>
        )}
        <button
          onClick={(event) => {
            event.stopPropagation();
            void supabase?.auth.signOut();
          }}
          aria-label="Sign out"
          title={collapsed ? "Sign out" : undefined}
          className={`mt-4 flex items-center gap-3 text-xs text-white/60 hover:text-white ${collapsed ? "w-full justify-center px-0" : "px-3"}`}
        >
          <LogOut className="size-4" />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </aside>
  );
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [tab, setTab] = useState(getSavedAdminTab);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contentDirty, setContentDirty] = useState(false);
  const [packageSection, setPackageSection] = useState("all");
  const [homepageSection, setHomepageSection] = useState("saudi");
  const [serviceKind, setServiceKind] = useState("umrah");
  useEffect(() => {
    if (!contentDirty) return;
    const protect = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [contentDirty]);
  function navigate(next: string) {
    const contentTabs = ["homepage", "about", "services", "settings", "arabic"];
    if (
      contentDirty &&
      !(contentTabs.includes(tab) && contentTabs.includes(next)) &&
      !confirm(
        "You have unsaved website changes. Leave this editor without saving?",
      )
    )
      return;
    setTab(next);
    setMobileMenuOpen(false);
    try {
      window.sessionStorage.setItem("eraTraveller:admin:tab", next);
    } catch {
      // Keep tab navigation working when browser storage is unavailable.
    }
  }
  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error)
          toast.error(
            "Your session could not be restored. Please sign in again.",
          );
        setSession(data.session);
        setChecking(false);
      })
      .catch(() => setChecking(false));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setChecking(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function login() {
    if (!email.trim() || !password || !supabase) return;
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setPassword("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setSigningIn(false);
    }
  }
  if (!supabase) return <ConfigMissing />;
  if (checking)
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        Opening your workspace…
      </div>
    );
  if (!session)
    return (
      <div className="grid min-h-screen bg-secondary/20 lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-14 text-primary-foreground lg:flex">
          <div className="relative z-10">
            <span className="font-display text-2xl font-extrabold">
              era<span className="text-accent">Traveller</span>
            </span>
            <p className="mt-2 text-xs tracking-[0.2em] uppercase opacity-60">
              Your travel workspace
            </p>
          </div>
          <div className="relative z-10 max-w-md">
            <div className="mb-7 grid size-14 place-items-center rounded-2xl border border-white/20">
              <Compass className="size-7" />
            </div>
            <h1 className="font-display text-5xl font-bold leading-tight tracking-tight">
              Great journeys
              <br />
              start here.
            </h1>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-white/65">
              A little inspiration. A thoughtful itinerary. Everything you need
              to share your world.
            </p>
          </div>
          <p className="relative z-10 text-xs text-white/40">
            The eraTraveller content studio
          </p>
          <div className="pointer-events-none absolute -right-44 top-1/3 size-[600px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-28 top-[40%] size-[450px] rounded-full border border-white/10" />
        </div>
        <div className="flex items-center justify-center p-6 sm:p-12">
          <form
            className="w-full max-w-sm"
            onSubmit={(event) => {
              event.preventDefault();
              void login();
            }}
          >
            <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-accent">
              Welcome back
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
              Your world, beautifully managed.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Sign in to update your website, manage packages and keep the
              inspiration flowing.
            </p>
            <div className="mt-8 space-y-5">
              <label className="block space-y-2 text-xs font-semibold">
                Email address
                <Input
                  autoComplete="username"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 h-12 rounded-xl bg-background"
                  placeholder="you@eratraveller.com"
                />
              </label>
              <div className="grid gap-2 text-xs font-semibold">
                <label htmlFor="cms-password">Password</label>
                <div className="relative">
                  <Input
                    id="cms-password"
                    autoComplete="current-password"
                    type={passwordVisible ? "text" : "password"}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-12 rounded-xl bg-background pe-12"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    aria-label={
                      passwordVisible ? "Hide password" : "Show password"
                    }
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    className="absolute end-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {passwordVisible ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                disabled={signingIn}
                className="h-12 w-full rounded-xl"
              >
                {signingIn ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="mr-2 size-4" />
                )}
                Sign in to your studio
              </Button>
            </div>
            <Link
              to="/"
              className="mt-7 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"
            >
              ← Back to the website
            </Link>
          </form>
        </div>
      </div>
    );
  const active = adminNavigation.find((item) => item.id === tab);
  return (
    <div className={`min-h-screen bg-secondary/25 lg:grid ${sidebarExpanded ? "lg:grid-cols-[15.625rem_1fr]" : "lg:grid-cols-[4.5rem_1fr]"}`}>
      <aside className="sticky top-0 hidden h-screen transition-[width] duration-200 lg:block">
        <AdminSidebar collapsed={!sidebarExpanded} onNavigate={navigate} activeTab={tab} onToggle={() => setSidebarExpanded((expanded) => !expanded)} />
      </aside>
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-72 max-w-[calc(100vw-2rem)] border-0 bg-primary p-0 text-primary-foreground sm:max-w-none lg:hidden">
          <SheetTitle className="sr-only">Content studio navigation</SheetTitle>
          <SheetDescription className="sr-only">Choose a content studio section.</SheetDescription>
          <AdminSidebar collapsed={false} onNavigate={navigate} activeTab={tab} />
        </SheetContent>
      </Sheet>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-background px-5 py-5 sm:px-9">
          <div className="flex items-center gap-2 text-xs">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle CMS sidebar"
              aria-expanded={sidebarExpanded || mobileMenuOpen}
              onClick={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) {
                  setSidebarExpanded((expanded) => !expanded);
                } else {
                  setMobileMenuOpen(true);
                }
              }}
              className="mr-1 shrink-0"
            >
              <span className="hidden lg:block">
                {sidebarExpanded ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
              </span>
              <Menu className="size-4 lg:hidden" />
            </Button>
            <LayoutDashboard className="size-4 text-muted-foreground" />
            <span className="text-muted-foreground">Studio</span>
            <span className="text-border">/</span>
            <span className="font-semibold">{active?.label}</span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              asChild
            >
              <Link to="/">
                <Globe className="size-3.5" />
                View website
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
                {session.user.email?.slice(0, 1).toUpperCase() || "A"}
              </span>
              <span className="max-w-40 truncate text-xs text-muted-foreground">
                {session.user.email}
              </span>
            </div>
            <Button
              aria-label="Sign out"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => void supabase?.auth.signOut()}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
        <div className="mx-auto max-w-[93.75rem] px-5 py-8 sm:px-9 lg:py-10">
          {(["homepage", "about", "services", "settings", "arabic"] as string[]).includes(
            tab,
          ) ? (
            <ContentEditor
              view={tab as ContentView}
              onDirtyChange={setContentDirty}
              initialSection={homepageSection}
              initialServiceKind={serviceKind}
              onManageContent={(module, section) => {
                if (module === "packages") setPackageSection(section ?? "all");
                if (module === "services" && section) setServiceKind(section);
                navigate(module);
              }}
            />
          ) : (
            <>
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                  Your travel collection
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
                  {active?.label}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tab === "enquiries"
                    ? "Every new journey starts with a conversation."
                    : "Keep your collection fresh, thoughtful and ready to explore."}
                </p>
              </div>
              {tab === "packages" && <PackagesManager initialSection={packageSection} onDirtyChange={setContentDirty} onEditSection={(section) => { setHomepageSection(section); navigate("homepage"); }} />}
              {tab === "destinations" && <DestinationsManager />}
              {tab === "reviews" && <ReviewsManager />}
              {tab === "gallery" && <GalleryManager />}
              {tab === "enquiries" && <EnquiriesManager />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfigMissing() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Admin is not configured</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Add <code>VITE_SUPABASE_URL</code> and{" "}
            <code>VITE_SUPABASE_ANON_KEY</code> to Render environment variables,
            then redeploy.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function DestinationsManager() {
  const [editing, setEditing] = useState<any | null>(null);
  const loadLiveRows = async () => {
    const { data, error } = await supabase!.from("destinations").select("*").order("name");
    if (error) throw error;
    const alreadySeeded = await hasCmsSeededDefaults("destinations");
    if (!alreadySeeded && !data?.length) {
      const { error: seedError } = await supabase!.from("destinations").upsert(
        starterDestinations.map(({ slug, name, country, image, blurb }) => ({
          slug, name, country, image, package_count: 0, blurb,
        })),
        { onConflict: "slug", ignoreDuplicates: true },
      );
      if (seedError) throw seedError;
      await markCmsDefaultsSeeded("destinations");
      const { data: seeded, error: reloadError } = await supabase!
        .from("destinations").select("*").order("name");
      if (reloadError) throw reloadError;
      return seeded ?? [];
    }
    if (!alreadySeeded) await markCmsDefaultsSeeded("destinations");
    return data ?? [];
  };
  const publishRows = async (nextRows: any[]) => {
    const { data: live, error: loadError } = await supabase!
      .from("destinations").select("id,slug");
    if (loadError) throw loadError;
    if (nextRows.length) {
      const { error } = await supabase!.from("destinations").upsert(nextRows, { onConflict: "slug" });
      if (error) throw error;
    }
    const kept = new Set(nextRows.map((row) => row.slug));
    for (const row of live ?? []) {
      if (!kept.has(row.slug)) {
        const { error } = await supabase!.from("destinations").delete().eq("id", row.id);
        if (error) throw error;
      }
    }
  };
  const collectionDraft = useCmsCollectionDraft("destinations", loadLiveRows, publishRows);
  const { rows, changeRows, refresh, dirty, saving, saveDraft, publish, loading } = collectionDraft;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const save = async () => {
    if (!editing?.name || !editing?.slug) {
      toast.error("Name and slug are required");
      return;
    }
    const payload = {
      slug: editing.slug,
      name: editing.name,
      country: editing.country || "",
      image: editing.image || "",
      package_count: Number(editing.package_count || 0),
      blurb: editing.blurb || "",
    };
    const row = { ...payload, id: editing.id || crypto.randomUUID() };
    changeRows((current) => editing.id
      ? current.map((item) => item.id === editing.id ? row : item)
      : [row, ...current]);
    setEditing(null);
    toast.success("Destination added to the draft.");
  };
  const del = async (id: string) => {
    if (!confirm("Delete destination?")) return;
    changeRows((current) => current.filter((row) => row.id !== id));
    toast.success("Destination removed from the draft. Publish to apply it.");
  };
  return (
    <div className="space-y-5">
      <CmsCollectionActions dirty={dirty} saving={saving} onSaveDraft={() => void saveDraft()} onPublish={() => void publish()} />
      <div className="grid gap-6 lg:grid-cols-[1fr_22.5rem]">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Destinations</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label="Refresh destinations" disabled={loading} onClick={() => void refresh()}>
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          <Button
            onClick={() =>
              setEditing({
                name: "",
                slug: "",
                country: "",
                image: "",
                package_count: 0,
                blurb: "",
              })
            }
          >
            <Plus className="mr-2 size-4" />
            Add destination
          </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {rows.map((r) => (
            <div
              key={r.id}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <img src={r.image} className="h-40 w-full object-cover" />
              <div className="p-4">
                <div className="font-semibold">{r.name}</div>
                <div className="text-sm text-muted-foreground">
                  {r.country} · {r.package_count || 0} packages
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(r)}
                  >
                    <Pencil className="mr-1 size-3" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => del(r.id)}>
                    <Trash2 className="mr-1 size-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No destinations yet. Add a destination to start the collection.
            </p>
          )}
        </CardContent>
      </Card>
      {editing && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing.id ? "Edit destination" : "New destination"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Destination name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
            <Input
              placeholder="Slug"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
            />
            <Input
              placeholder="Country"
              value={editing.country}
              onChange={(e) =>
                setEditing({ ...editing, country: e.target.value })
              }
            />
            <div className="space-y-2">
              <span className="text-xs font-semibold">Destination image</span>
              <ImageField
                value={editing.image || ""}
                onChange={(image) =>
                  setEditing((current: any) =>
                    current ? { ...current, image } : current,
                  )
                }
              />
            </div>
            <Input
              type="number"
              placeholder="Package count"
              value={editing.package_count}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  package_count: Number(e.target.value),
                })
              }
            />
            <Textarea
              placeholder="Short description"
              value={editing.blurb}
              onChange={(e) =>
                setEditing({ ...editing, blurb: e.target.value })
              }
            />
            <div className="flex gap-2">
              <Button onClick={save}>Stage in draft</Button>
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  );
}

function ReviewsManager() {
  const [addingReview, setAddingReview] = useState(false);
  const [newReview, setNewReview] = useState({
    name: "",
    rating: 5,
    text: "",
    package_name: "",
    destination: "",
    travel_date: "",
    status: "approved",
    featured: false,
    profile_photo_url: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any | null>(null);
  const initialized = useRef(false);
  const loadLiveRows = async () => {
    const firstLoad = !initialized.current;
    const { data, error } = await supabase!
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      initialized.current = false;
      throw error;
    }
    const current = data ?? [];
    let shouldImportLegacy = false;
    if (firstLoad) {
      try {
        shouldImportLegacy = !(await hasCmsSeededDefaults("reviews"));
      } catch (error) {
        initialized.current = false;
        throw error;
      }
    }
    if (shouldImportLegacy) {
      const legacyReviews = [
        {
          name: "Afsal Gi",
          rating: 5,
          text: "ERA Traveller made booking my Riyadh to Calicut flight quick, professional, and completely hassle free. They handled my schedule and baggage requests perfectly will definitely use them again!",
          package_name: "Riyadh to Calicut flight",
          destination: "Kerala, India",
          travel_date: "2026-08-14",
          status: "approved",
          featured: true,
        },
        {
          name: "Ijas Kareekunnan",
          rating: 5,
          text: "Era Traveller organized an amazing, stress-free trip to Georgia for us! The itinerary was well-paced, transportation was great, and the service was warm and welcoming. Highly recommended!",
          package_name: "Georgia trip",
          destination: "Georgia",
          travel_date: "2026-08-06",
          status: "approved",
          featured: true,
        },
        {
          name: "Big Show",
          rating: 5,
          text: "Amazing............... Thank You Era Traveller",
          package_name: "Travel experience",
          destination: "Saudi Arabia",
          travel_date: "2026-08-01",
          status: "approved",
          featured: true,
        },
      ];
      const keyFor = (review: { name: string; text: string }) =>
        `${review.name.trim().toLowerCase()}|${review.text.trim().toLowerCase()}`;
      const existingReviews = new Map(
        current.map((review) => [keyFor(review), review]),
      );
      const missingReviews = legacyReviews.filter(
        (review) => !existingReviews.has(keyFor(review)),
      );
      const previouslySeededPending = legacyReviews.filter((review) => {
        const saved = existingReviews.get(keyFor(review));
        return saved?.status === "pending";
      });
      const promotionResults = await Promise.all(
        previouslySeededPending.map((review) => {
          const saved = existingReviews.get(keyFor(review));
          return supabase!
            .from("reviews")
            .update({ status: "approved" })
            .eq("id", saved.id)
            .eq("status", "pending")
            .select("id");
        }),
      );
      const failedPromotion = promotionResults.find(
        (result) => result.error || !result.data?.length,
      );
      if (failedPromotion) {
        initialized.current = false;
        throw new Error("The existing review records are still pending. Apply the review CMS policy migration, then refresh this tab.");
      }
      if (missingReviews.length) {
        const { error: insertError } = await supabase!
          .from("reviews")
          .insert(missingReviews)
          .select("id");
        if (insertError) {
          initialized.current = false;
          throw new Error(`Could not import the testimonials. Apply the review CMS policy migration, then refresh. (${insertError.message})`);
        }
      }
      if (missingReviews.length || previouslySeededPending.length) {
        const { data: refreshed, error: refreshError } = await supabase!
          .from("reviews")
          .select("*")
          .order("created_at", { ascending: false });
        const visibleReviews = refreshed ?? [];
        const visibleKeys = new Set(visibleReviews.map(keyFor));
        const stillMissing = legacyReviews.filter(
          (review) => !visibleKeys.has(keyFor(review)),
        );
        if (refreshError || stillMissing.length) {
          initialized.current = false;
          throw new Error(refreshError?.message ?? "Supabase did not return the imported reviews. Apply the review CMS policy migration, then refresh this tab.");
        } else {
          await markCmsDefaultsSeeded("reviews");
        }
        initialized.current = true;
        return refreshed ?? [];
      }
      try {
        await markCmsDefaultsSeeded("reviews");
      } catch (error) {
        initialized.current = false;
        throw error;
      }
    }
    initialized.current = true;
    return current;
  };
  const publishRows = async (nextRows: any[]) => {
    const { data: live, error: loadError } = await supabase!
      .from("reviews").select("id");
    if (loadError) throw loadError;
    if (nextRows.length) {
      const { error } = await supabase!.from("reviews").upsert(nextRows, { onConflict: "id" });
      if (error) throw error;
    }
    const kept = new Set(nextRows.map((row) => row.id));
    for (const row of live ?? []) {
      if (!kept.has(row.id)) {
        const { error } = await supabase!.from("reviews").delete().eq("id", row.id);
        if (error) throw error;
      }
    }
  };
  const collectionDraft = useCmsCollectionDraft<any>("reviews", loadLiveRows, publishRows);
  const { rows, changeRows, refresh, dirty, saving, saveDraft, publish, loading } = collectionDraft;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const update = async (id: string, patch: any) => {
    changeRows((current) => current.map((row) => row.id === id ? { ...row, ...patch } : row));
    toast.success("Review updated in the draft.");
  };
  const del = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    changeRows((current) => current.filter((row) => row.id !== id));
    toast.success("Review removed from the draft. Publish to apply it.");
  };
  const addReview = async () => {
    if (!newReview.name.trim() || !newReview.text.trim()) {
      toast.error("Reviewer name and review text are required.");
      return;
    }
    changeRows((current) => [{
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      name: newReview.name.trim(),
      rating: Math.min(5, Math.max(1, Number(newReview.rating) || 5)),
      text: newReview.text.trim(),
      package_name: newReview.package_name.trim(),
      destination: newReview.destination.trim(),
      travel_date: newReview.travel_date,
      status: newReview.status,
      featured: newReview.featured,
      profile_photo_url: newReview.profile_photo_url || null,
    }, ...current]);
    setNewReview({
      name: "",
      rating: 5,
      text: "",
      package_name: "",
      destination: "",
      travel_date: "",
      status: "approved",
      featured: false,
      profile_photo_url: "",
    });
    setAddingReview(false);
    toast.success("Review added to the draft. Publish to make it live.");
  };
  const saveEdit = async (id: string) => {
    if (!editDraft?.name?.trim() || !editDraft?.text?.trim()) {
      toast.error("Name and review text are required.");
      return;
    }
    changeRows((current) => current.map((row) => row.id === id ? {
      ...row,
      name: editDraft.name.trim(),
      rating: Math.min(5, Math.max(1, Number(editDraft.rating) || 5)),
      text: editDraft.text.trim(),
      package_name: editDraft.package_name || "",
      destination: editDraft.destination || "",
      travel_date: editDraft.travel_date || "",
      profile_photo_url: editDraft.profile_photo_url || null,
    } : row));
    toast.success("Review changes added to the draft.");
    setEditingId(null);
    setEditDraft(null);
  };
  return (
    <div className="space-y-5">
    <CmsCollectionActions dirty={dirty} saving={saving} onSaveDraft={() => void saveDraft()} onPublish={() => void publish()} />
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Review Management</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={loading} onClick={() => void refresh()}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setAddingReview((open) => !open)}>
            <Plus className="mr-2 size-4" />
            Add review
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {addingReview && (
          <div className="space-y-4 rounded-2xl border bg-secondary/20 p-5">
            <h3 className="font-semibold">Add a traveller review</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Reviewer name"
                value={newReview.name}
                onChange={(event) => setNewReview({ ...newReview, name: event.target.value })}
              />
              <Input
                placeholder="Rating (1–5)"
                type="number"
                min={1}
                max={5}
                value={newReview.rating}
                onChange={(event) => setNewReview({ ...newReview, rating: Number(event.target.value) })}
              />
              <Input
                placeholder="Package or service"
                value={newReview.package_name}
                onChange={(event) => setNewReview({ ...newReview, package_name: event.target.value })}
              />
              <Input
                placeholder="Destination"
                value={newReview.destination}
                onChange={(event) => setNewReview({ ...newReview, destination: event.target.value })}
              />
              <Input
                aria-label="Travel date"
                type="date"
                value={newReview.travel_date}
                onChange={(event) => setNewReview({ ...newReview, travel_date: event.target.value })}
              />
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                aria-label="Review status"
                value={newReview.status}
                onChange={(event) => setNewReview({ ...newReview, status: event.target.value })}
              >
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <Textarea
              placeholder="Review text"
              rows={4}
              value={newReview.text}
              onChange={(event) => setNewReview({ ...newReview, text: event.target.value })}
            />
            <ReviewAvatarField
              value={newReview.profile_photo_url}
              onChange={(profile_photo_url) => setNewReview({ ...newReview, profile_photo_url })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newReview.featured}
                onChange={(event) => setNewReview({ ...newReview, featured: event.target.checked })}
              />
              Feature this review
            </label>
            <p className="text-xs text-muted-foreground">
              Featured approved reviews appear first in the homepage carousel and reviews page.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => void addReview()}>
                Add to draft
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  void cleanupUnreferencedStorageAssets([newReview.profile_photo_url]);
                  setAddingReview(false);
                  setNewReview({
                    name: "",
                    rating: 5,
                    text: "",
                    package_name: "",
                    destination: "",
                    travel_date: "",
                    status: "approved",
                    featured: false,
                    profile_photo_url: "",
                  });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        {rows.map((r) => (
          <div key={r.id} className="rounded-2xl border bg-card p-4">
            <div className="flex flex-wrap gap-4">
              {editingId === r.id && editDraft ? (
                <div className="w-full max-w-40 shrink-0">
                  <ReviewAvatarField
                    value={editDraft.profile_photo_url ?? ""}
                    onChange={(profile_photo_url) => setEditDraft({ ...editDraft, profile_photo_url })}
                  />
                </div>
              ) : (
                <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {r.profile_photo_url ? (
                    <img
                      src={r.profile_photo_url}
                      alt={`${r.name} profile`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="grid size-full place-items-center text-xl font-semibold text-primary">
                      {r.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              )}
              <div className="min-w-0 flex-1">
                {editingId === r.id && editDraft ? (
                  <div className="space-y-3">
                    <Input
                      aria-label="Reviewer name"
                      value={editDraft.name}
                      onChange={(event) => setEditDraft({ ...editDraft, name: event.target.value })}
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Input
                        aria-label="Rating out of five"
                        type="number"
                        min={1}
                        max={5}
                        value={editDraft.rating}
                        onChange={(event) => setEditDraft({ ...editDraft, rating: event.target.value })}
                      />
                      <Input
                        aria-label="Package or service"
                        value={editDraft.package_name}
                        onChange={(event) => setEditDraft({ ...editDraft, package_name: event.target.value })}
                      />
                      <Input
                        aria-label="Destination"
                        value={editDraft.destination}
                        onChange={(event) => setEditDraft({ ...editDraft, destination: event.target.value })}
                      />
                    </div>
                    <Input
                      aria-label="Travel date"
                      type="date"
                      value={editDraft.travel_date}
                      onChange={(event) => setEditDraft({ ...editDraft, travel_date: event.target.value })}
                    />
                    <Textarea
                      aria-label="Review text"
                      rows={4}
                      value={editDraft.text}
                      onChange={(event) => setEditDraft({ ...editDraft, text: event.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => void saveEdit(r.id)}>
                        Save changes
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          void cleanupUnreferencedStorageAssets([editDraft.profile_photo_url]);
                          setEditingId(null);
                          setEditDraft(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{r.name}</span>
                  <span className="text-accent">
                    {"★".repeat(Number(r.rating || 0))}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-1 text-xs">
                    {r.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {r.package_name} · {r.destination} · {r.travel_date}
                </p>
                <p className="mt-3 text-sm">{r.text}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(r.id);
                      setEditDraft({
                        name: r.name,
                        rating: r.rating,
                        text: r.text,
                        package_name: r.package_name ?? "",
                        destination: r.destination ?? "",
                        travel_date: r.travel_date ?? "",
                        profile_photo_url: r.profile_photo_url ?? "",
                      });
                    }}
                  >
                    <Pencil className="mr-1 size-3" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => update(r.id, { status: "approved" })}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => update(r.id, { status: "rejected" })}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => update(r.id, { featured: !r.featured })}
                  >
                    {r.featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => del(r.id)}>
                    <Trash2 className="mr-1 size-4" />
                    Delete
                  </Button>
                </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No reviews submitted yet.
          </p>
        )}
      </CardContent>
    </Card>
    </div>
  );
}

function ReviewAvatarField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const changeAvatar = (next: string) => {
    if (value && value !== next) {
      void cleanupUnreferencedStorageAssets([value]);
    }
    onChange(next);
  };
  const upload = async (file: File) => {
    if (!supabase) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) ||
      file.size > 5 * 1024 * 1024
    ) {
      toast.error("Choose a JPG, PNG, WebP or AVIF avatar smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("review-photos")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      changeAvatar(
        supabase.storage.from("review-photos").getPublicUrl(path).data.publicUrl,
      );
      toast.success("Avatar uploaded. Save the review to apply it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload avatar.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold">Reviewer avatar</span>
      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={value}
            alt="Reviewer avatar preview"
            className="size-14 shrink-0 rounded-full bg-muted object-cover"
          />
        ) : (
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-primary">
            No photo
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            aria-label="Reviewer avatar URL"
            value={value}
            onChange={(event) => changeAvatar(event.target.value)}
            placeholder="Avatar image URL"
          />
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs font-semibold hover:bg-secondary">
              <Upload className="size-3.5" />
              {uploading ? "Uploading…" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void upload(file);
                }}
              />
            </label>
            {value && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onChange("")}
              >
                Remove photo
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const starterPlacements = starterPackagePlacements(starterPackages);

function PackagesManager({
  initialSection,
  onDirtyChange,
  onEditSection,
}: {
  initialSection: string;
  onDirtyChange: (dirty: boolean) => void;
  onEditSection: (section: string) => void;
}) {
  const queryClient = useQueryClient();
  const sectionContent = useQuery({
    queryKey: ["admin-site-content"],
    queryFn: contentService.draft,
    retry: false,
  });
  const sections =
    sectionContent.data?.content.sections ?? defaultSiteContent.sections;
  const [sectionFilter, setSectionFilter] = useState(initialSection);
  const [search, setSearch] = useState("");
  const [loadError, setLoadError] = useState("");
  const [livePublishedIds, setLivePublishedIds] = useState<Set<string>>(
    new Set(),
  );
  const [editing, setEditing] = useState<Partial<PackageRow> | null>(null);
  const [importing, setImporting] = useState(false);
  const loadLiveRows = async () => {
    const { data, error } = await supabase!
      .from("packages")
      .select("*,homepage_placements")
      .order("created_at", { ascending: false });
    if (error) {
      const message = error.message.includes("homepage_placements")
        ? `Homepage card controls need the database update in ${PACKAGE_PLACEMENT_MIGRATION}. Apply it in Supabase SQL Editor, then refresh this page.`
        : error.message;
      setLoadError(message);
      throw new Error(message);
    }
    setLoadError("");
    setLivePublishedIds(
      new Set((data ?? []).filter((row) => row.published).map((row) => row.id)),
    );
    const alreadySeeded = await hasCmsSeededDefaults("packages");
    if (!alreadySeeded && !data?.length) {
      const uniqueStarters = [
        ...new Map(starterPackages.map((item) => [item.slug, item])).values(),
      ];
      const entries = uniqueStarters.map((item) => ({
        homepage_placements: starterPlacements.get(item.slug) ?? {},
        slug: item.slug,
        title: item.title,
        destination: item.destination,
        country: item.country,
        categories: item.categories,
        days: item.days,
        nights: item.nights,
        price: item.price,
        discount_price: item.discountPrice ?? null,
        rating: 0,
        review_count: 0,
        popularity: 0,
        short_description: item.shortDescription,
        overview: item.overview,
        highlights: item.highlights,
        images: item.images,
        itinerary: item.itinerary,
        hotel: item.hotel,
        transportation: item.transportation,
        flight_info: item.flightInfo,
        availability: item.availability,
        included: item.included,
        excluded: item.excluded,
        important_info: item.importantInfo,
        terms: item.terms,
        cancellation_policy: item.cancellationPolicy,
        faq: item.faq,
        featured: item.featured,
        published: false,
      }));
      const { error: seedError } = await supabase!
        .from("packages")
        .upsert(entries, { onConflict: "slug", ignoreDuplicates: true });
      if (seedError) throw seedError;
      await markCmsDefaultsSeeded("packages");
      const { data: seeded, error: reloadError } = await supabase!
        .from("packages")
        .select("*,homepage_placements")
        .order("created_at", { ascending: false });
      if (reloadError) throw reloadError;
      return (seeded ?? []) as PackageRow[];
    }
    if (!alreadySeeded) await markCmsDefaultsSeeded("packages");
    return (data ?? []) as PackageRow[];
  };
  const publishRows = async (nextRows: PackageRow[]) => {
    nextRows = nextRows.map((row) => ({
      ...row,
      homepage_placements:
        row.homepage_placements ?? legacyPackagePlacements(row),
    }));
    for (const section of packageSections) {
      const assigned = nextRows.filter(
        (row) =>
          row.published && row.homepage_placements[section.id] !== undefined,
      );
      if (section.limit && assigned.length > section.limit) {
        throw new Error(
          `${section.label} has space for ${section.limit} photo cards. ${assigned.length} are assigned. Remove a card from that section before publishing.`,
        );
      }
    }
    for (const row of nextRows) {
      for (const [section, position] of Object.entries(
        row.homepage_placements,
      )) {
        if (
          !packageSections.some((item) => item.id === section) ||
          !Number.isInteger(position) ||
          position < 1
        ) {
          throw new Error(`Choose a valid card position for “${row.title}”.`);
        }
      }
    }
    const { data: live, error: loadError } = await supabase!
      .from("packages")
      .select("id,slug");
    if (loadError) throw loadError;
    if (nextRows.length) {
      const { error } = await supabase!
        .from("packages")
        .upsert(nextRows, { onConflict: "slug" });
      if (error) throw error;
      const { data: savedRows, error: verifyError } = await supabase!
        .from("packages")
        .select("slug,published,country,homepage_placements")
        .in(
          "slug",
          nextRows.map((row) => row.slug),
        );
      if (verifyError) throw verifyError;
      const persisted = new Map(
        (savedRows ?? []).map((row) => [row.slug, row]),
      );
      const failed = nextRows.find((row) => {
        const saved = persisted.get(row.slug);
        return (
          !saved ||
          Boolean(saved.published) !== Boolean(row.published) ||
          packageSections.some(
            (section) =>
              saved.homepage_placements?.[section.id] !==
              row.homepage_placements[section.id],
          )
        );
      });
      if (failed) {
        throw new Error(
          `Supabase did not save the visibility or homepage placement for “${failed.title}”. Check the package table permissions, then refresh and try again.`,
        );
      }
    }
    const kept = new Set(nextRows.map((row) => row.slug));
    for (const row of live ?? []) {
      if (!kept.has(row.slug)) {
        const { error } = await supabase!
          .from("packages")
          .delete()
          .eq("id", row.id);
        if (error) throw error;
      }
    }
    await queryClient.invalidateQueries({ queryKey: ["packages"] });
  };
  const collectionDraft = useCmsCollectionDraft<PackageRow>(
    "packages",
    loadLiveRows,
    publishRows,
  );
  const {
    rows,
    changeRows,
    refresh,
    dirty,
    saving,
    saveDraft,
    publish,
    loading,
  } = collectionDraft;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const editorDirty =
    editing !== null &&
    JSON.stringify(editing) !==
      JSON.stringify(rows.find((row) => row.id === editing.id));
  useEffect(() => {
    onDirtyChange(dirty || editorDirty);
    return () => onDirtyChange(false);
  }, [dirty, editorDirty, onDirtyChange]);
  const openEditor = (value: Partial<PackageRow>) => {
    if (editorDirty && !confirm("Discard the unsaved package edit and open another package?")) return;
    setEditing(value);
  };
  const placementOf = (row: Partial<PackageRow>) =>
    row.homepage_placements ??
    (row.country && row.destination && row.title && row.days !== undefined
      ? legacyPackagePlacements(row as PackageRow)
      : {});
  const visibleRows = rows
    .filter((row) => {
      const placements = placementOf(row);
      return (
        (sectionFilter === "all" ||
          (sectionFilter === "catalogue"
            ? Object.keys(placements).length === 0
            : placements[sectionFilter as HomepagePackageSection] !==
              undefined)) &&
        `${row.title} ${row.destination} ${row.country}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    })
    .sort((a, b) =>
      sectionFilter === "all" || sectionFilter === "catalogue"
        ? 0
        : (placementOf(a)[sectionFilter as HomepagePackageSection] ?? 0) -
          (placementOf(b)[sectionFilter as HomepagePackageSection] ?? 0),
    );
  const moveCard = (id: string, direction: number) => {
    const index = visibleRows.findIndex((row) => row.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= visibleRows.length) return;
    const ordered = [...visibleRows];
    [ordered[index], ordered[next]] = [ordered[next]!, ordered[index]!];
    const positions = new Map(
      ordered.map((row, position) => [row.id, position + 1]),
    );
    changeRows((current) =>
      current.map((row) =>
        positions.has(row.id)
          ? {
              ...row,
              homepage_placements: {
                ...placementOf(row),
                [sectionFilter]: positions.get(row.id)!,
              },
            }
          : row,
      ),
    );
  };
  const importCatalogue = async () => {
    if (!supabase || importing) return;
    setImporting(true);
    try {
      const uniqueStarters = [
        ...new Map(starterPackages.map((item) => [item.slug, item])).values(),
      ];
      const { data: existing, error: lookupError } = await supabase
        .from("packages")
        .select("slug")
        .in(
          "slug",
          uniqueStarters.map((item) => item.slug),
        );
      if (lookupError) throw lookupError;
      const existingSlugs = new Set((existing ?? []).map((item) => item.slug));
      const missing = uniqueStarters.filter(
        (item) => !existingSlugs.has(item.slug),
      );
      if (missing.length === 0) {
        toast.info(
          "Your catalogue already contains every starter package. Existing records were not changed.",
        );
        return;
      }
      if (
        !confirm(
          `Import ${missing.length} starter packages as hidden drafts? These are starting points: review prices, itineraries, inclusions and images before publishing. Existing packages will not be changed.`,
        )
      )
        return;
      const entries = missing.map((item): PackageRow => ({
        homepage_placements: starterPlacements.get(item.slug) ?? {},
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        slug: item.slug,
        title: item.title,
        destination: item.destination,
        country: item.country,
        categories: item.categories,
        days: item.days,
        nights: item.nights,
        price: item.price,
        discount_price: item.discountPrice ?? null,
        rating: 0,
        review_count: 0,
        popularity: 0,
        short_description: item.shortDescription,
        overview: item.overview,
        highlights: item.highlights,
        images: item.images,
        itinerary: item.itinerary,
        hotel: item.hotel,
        transportation: item.transportation,
        flight_info: item.flightInfo,
        availability: item.availability,
        included: item.included,
        excluded: item.excluded,
        important_info: item.importantInfo,
        terms: item.terms,
        cancellation_policy: item.cancellationPolicy,
        faq: item.faq,
        featured: item.featured,
        published: false,
      }));
      changeRows((current) => [...entries, ...current]);
      const count = entries.length;
      toast.success(
        `${count} starter ${count === 1 ? "package added" : "packages added"} to this draft.`,
      );
    } catch (error) {
      const detail =
        error instanceof Error
          ? error.message
          : typeof error === "object" && error !== null && "message" in error
            ? String(error.message)
            : "Check your Supabase connection and package permissions.";
      toast.error(`Starter catalogue could not be imported: ${detail}`);
    } finally {
      setImporting(false);
    }
  };
  const save = async (valueOverride?: Partial<PackageRow>) => {
    const current = valueOverride ?? editing;
    if (!current?.title?.trim() || !current.slug?.trim()) {
      throw new Error("Title and slug are required.");
    }
    const payload = {
      ...current,
      homepage_placements: placementOf(current),
      id: current.id ?? crypto.randomUUID(),
      created_at: current.created_at ?? new Date().toISOString(),
    } as PackageRow;
    const nextRows = applyPackagePlacementOrder(
      rows.map((row) => ({ ...row, homepage_placements: placementOf(row) })),
      payload,
    );
    if (await saveDraft(nextRows)) setEditing(null);
  };
  const publishEditedPackage = async (
    valueOverride?: Partial<PackageRow>,
    visible = true,
  ) => {
    const current = valueOverride ?? editing;
    if (!current?.title?.trim() || !current.slug?.trim()) {
      throw new Error("Title and slug are required.");
    }
    const payload = {
      ...current,
      homepage_placements: placementOf(current),
      id: current.id ?? crypto.randomUUID(),
      created_at: current.created_at ?? new Date().toISOString(),
      published: visible,
    } as PackageRow;
    const nextRows = applyPackagePlacementOrder(
      rows.map((row) => ({ ...row, homepage_placements: placementOf(row) })),
      payload,
    );
    if (await publish(nextRows)) setEditing(null);
  };
  const del = async (id: string) => {
    if (!confirm("Delete this package?")) return;
    changeRows((current) => current.filter((row) => row.id !== id));
    toast.success("Package removed from the draft. Publish to apply it.");
  };
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Choose where your tour cards appear</h2>
        <p className="text-sm text-muted-foreground">
          Add a package, select its homepage sections, then publish. Packages
          with no section selected stay on the All tour packages page.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">
            Homepage section
            <select
              aria-label="Filter packages by homepage section"
              className="mt-2 w-full rounded-lg border bg-background p-2.5 text-sm"
              value={sectionFilter}
              onChange={(event) => setSectionFilter(event.target.value)}
            >
              <option value="all">All packages</option>
              {packageSections.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label} —{" "}
                  {sections.find((section) => section.id === option.id)?.title}
                </option>
              ))}
              <option value="catalogue">Only on All tour packages page</option>
            </select>
          </label>
          <label className="text-xs font-semibold">
            Find a package
            <Input
              className="mt-2"
              placeholder="Search by title, destination or country"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {packageSections.some((option) => option.id === sectionFilter) && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>
              Use the arrows beside each card to change its position, then
              publish.
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEditSection(sectionFilter)}
            >
              Edit this section’s heading
            </Button>
          </div>
        )}
      </div>
      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm"
        >
          {loadError}
        </div>
      )}
      {editing ? (
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">You’re editing a package. Use Save draft or Publish at the top of its editor to include your latest changes.</p>
      ) : (
        <CmsCollectionActions dirty={dirty} saving={saving} onSaveDraft={() => void saveDraft()} onPublish={() => void publish()} />
      )}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_26.25rem] lg:items-start">
        <Card className="min-w-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
            <CardTitle>Packages</CardTitle>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <Button
                variant="outline"
                size="icon"
                aria-label="Refresh packages"
                disabled={loading}
                onClick={() => void refresh()}
              >
                <RefreshCw
                  className={`size-4 ${loading ? "animate-spin" : ""}`}
                />
              </Button>
              <Button
                variant="outline"
                disabled={importing}
                onClick={() => void importCatalogue()}
              >
                {importing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {importing ? "Importing…" : "Import starter catalogue"}
              </Button>
              <Button
                disabled={Boolean(loadError) || loading}
                onClick={() =>
                  openEditor({
                    ...emptyPackage,
                    homepage_placements: packageSections.some(
                      (section) => section.id === sectionFilter,
                    )
                      ? { [sectionFilter]: visibleRows.length + 1 }
                      : {},
                  })
                }
              >
                <Plus className="mr-2 size-4" />
                Add package
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {!loading && visibleRows.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No packages match this view. Add a package and choose its
                homepage sections.
              </p>
            )}
            {visibleRows.map((r, index) => (
              <div
                key={r.id}
                className="grid grid-cols-[48px_minmax(0,1fr)] gap-3 rounded-xl border p-3 sm:flex sm:items-center"
              >
                <img
                  src={r.images?.[0]}
                  className="size-12 rounded-lg object-cover bg-muted sm:size-16"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold truncate">{r.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.destination} · {r.country} · {r.price} SAR ·{" "}
                    {livePublishedIds.has(r.id)
                      ? "Currently live"
                      : "Not live yet"}{" "}
                    · Draft visibility: {r.published ? "Visible" : "Hidden"}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {packageSections
                      .filter(
                        (section) => placementOf(r)[section.id] !== undefined,
                      )
                      .map((section) => (
                        <span
                          key={section.id}
                          className="rounded-full bg-secondary px-2 py-1 text-[10px] text-primary"
                        >
                          {section.label} · #{placementOf(r)[section.id]}
                        </span>
                      ))}
                    {Object.keys(placementOf(r)).length === 0 && (
                      <span className="text-xs text-muted-foreground">
                        All tour packages page only
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-1 sm:contents">
                  {packageSections.some(
                    (section) => section.id === sectionFilter,
                  ) && (
                    <div className="flex shrink-0 flex-col">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Move ${r.title} earlier`}
                        disabled={index === 0 || Boolean(search)}
                        onClick={() => moveCard(r.id, -1)}
                      >
                        <ArrowUp className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Move ${r.title} later`}
                        disabled={
                          index === visibleRows.length - 1 || Boolean(search)
                        }
                        onClick={() => moveCard(r.id, 1)}
                      >
                        <ArrowDown className="size-4" />
                      </Button>
                    </div>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Edit ${r.title}`}
                    onClick={() =>
                      openEditor({ ...r, homepage_placements: placementOf(r) })
                    }
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${r.title}`}
                    onClick={() => del(r.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        {editing && (
          <PackageEditor
            sections={sections}
            isLive={livePublishedIds.has(editing.id ?? "")}
            value={editing}
            setValue={setEditing}
            onSave={save}
            onPublish={publishEditedPackage}
            onCancel={() => setEditing(null)}
          />
        )}
      </div>
    </div>
  );
}

function PackageEditor({
  value,
  setValue,
  onSave,
  onPublish,
  onCancel,
  sections,
  isLive,
}: any) {
  const v = value;
  const editorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    editorRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  const linkName = (title: string) =>
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const set = (k: string, val: any) =>
    setValue((x: any) => ({ ...x, [k]: val }));

  const uploadSelectedImages = async () => {
    if (!imageFiles.length) return [];
    const uploaded: string[] = [];
    try {
      for (const file of imageFiles) {
        if (
          !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
            file.type,
          ) ||
          file.size > 5 * 1024 * 1024
        )
          throw new Error(
            "Choose JPG, PNG, WebP or AVIF photos smaller than 5 MB.",
          );
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase!.storage
          .from("package-images")
          .upload(path, file, { upsert: false, contentType: file.type });
        if (error) throw error;
        const { data } = supabase!.storage
          .from("package-images")
          .getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
    } catch (error) {
      await cleanupUnreferencedStorageAssets(uploaded);
      throw error;
    }
    return uploaded;
  };

  const handleSave = async (publishNow = false, hide = false) => {
    let uploaded: string[] = [];
    try {
      setUploadingImages(true);
      uploaded = await uploadSelectedImages();
      const nextValue = {
        ...v,
        images: [...(v.images ?? []), ...uploaded],
        ...(publishNow ? { published: !hide } : {}),
      };
      if (uploaded.length) {
        setValue(nextValue);
        setImageFiles([]);
      }
      if (publishNow) await onPublish(nextValue, !hide);
      else await onSave(nextValue);
    } catch (e: any) {
      await cleanupUnreferencedStorageAssets(uploaded);
      toast.error(e.message || "Image upload failed");
    } finally {
      setUploadingImages(false);
    }
  };

  return (
    <Card ref={editorRef} data-package-editor className="min-w-0 scroll-mt-24 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
      <CardHeader className="sticky top-0 z-20 flex flex-wrap flex-row items-center justify-between gap-3 rounded-t-xl border-b bg-card shadow-sm">
        <CardTitle>{v.id ? "Edit package" : "New package"}</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void handleSave(false)}
            disabled={uploadingImages}
          >
            Save draft
          </Button>
          <Button
            size="sm"
            onClick={() => void handleSave(true)}
            disabled={uploadingImages}
          >
            <Globe className="mr-2 size-4" />
            {uploadingImages ? "Saving…" : "Publish"}
          </Button>
          {isLive && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => void handleSave(true, true)}
              disabled={uploadingImages}
            >
              Hide from website
            </Button>
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Close package editor"
            onClick={onCancel}
          >
            <X className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <PackagePlacementFields
          value={v.homepage_placements ?? {}}
          sections={sections}
          onChange={(placements) => set("homepage_placements", placements)}
        />
        <label className="block space-y-1.5 text-xs font-semibold">
          Package name
          <Input
            placeholder="Package title"
            value={v.title ?? ""}
            onChange={(e) => {
              const title = e.target.value;
              setValue((previous: Partial<PackageRow>) => ({
                ...previous,
                title,
                ...(!previous.id &&
                (!previous.slug ||
                  previous.slug === linkName(previous.title ?? ""))
                  ? { slug: linkName(title) }
                  : {}),
              }));
            }}
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Website link name (created automatically)
          <Input
            placeholder="URL slug (e.g. dubai-4-days)"
            value={v.slug ?? ""}
            onChange={(e) => set("slug", e.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5 text-xs font-semibold">
            Destination / city
            <Input
              placeholder="Destination"
              value={v.destination ?? ""}
              onChange={(e) => set("destination", e.target.value)}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold">
            Country
            <Input
              placeholder="Country"
              value={v.country ?? ""}
              onChange={(e) => set("country", e.target.value)}
            />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <label className="block space-y-1.5 text-xs font-semibold">
            Number of days
            <Input
              type="number"
              placeholder="Days"
              value={v.days ?? 1}
              onChange={(e) => set("days", Number(e.target.value))}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold">
            Number of nights
            <Input
              type="number"
              placeholder="Nights"
              value={v.nights ?? 0}
              onChange={(e) => set("nights", Number(e.target.value))}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold">
            Price per person (SAR)
            <Input
              type="number"
              placeholder="Price SAR"
              value={v.price ?? 0}
              onChange={(e) => set("price", Number(e.target.value))}
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-xs font-semibold">
          Discounted price (optional)
          <Input
            type="number"
            placeholder="Discount price (optional)"
            value={v.discount_price ?? ""}
            onChange={(e) =>
              set(
                "discount_price",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Short card description
          <Textarea
            placeholder="Short description"
            value={v.short_description ?? ""}
            onChange={(e) => set("short_description", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Full trip overview
          <Textarea
            className="min-h-28"
            placeholder="Overview"
            value={v.overview ?? ""}
            onChange={(e) => set("overview", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Trip highlights (one per line)
          <Textarea
            placeholder="Highlights — one per line"
            value={(v.highlights ?? []).join("\n")}
            onChange={(e) =>
              set(
                "highlights",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-semibold">
            Included in the price (one per line)
            <Textarea
              className="min-h-32"
              placeholder="Included — one item per line"
              value={(v.included ?? []).join("\n")}
              onChange={(e) =>
                set(
                  "included",
                  e.target.value
                    .split("\n")
                    .map((x: string) => x.trim())
                    .filter(Boolean),
                )
              }
            />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold">
            Not included (one per line)
            <Textarea
              className="min-h-32"
              placeholder="Excluded — one item per line"
              value={(v.excluded ?? []).join("\n")}
              onChange={(e) =>
                set(
                  "excluded",
                  e.target.value
                    .split("\n")
                    .map((x: string) => x.trim())
                    .filter(Boolean),
                )
              }
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-xs font-semibold">
          Important travel information (one per line)
          <Textarea
            className="min-h-28"
            placeholder="Important information — one item per line"
            value={(v.important_info ?? []).join("\n")}
            onChange={(e) =>
              set(
                "important_info",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Terms & conditions
          <Textarea
            className="min-h-28"
            placeholder="Terms & conditions — one item per line"
            value={(v.terms ?? []).join("\n")}
            onChange={(e) =>
              set(
                "terms",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Cancellation policy
          <Textarea
            className="min-h-28"
            placeholder="Cancellation policy — one item per line"
            value={(v.cancellation_policy ?? []).join("\n")}
            onChange={(e) =>
              set(
                "cancellation_policy",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>

        <div className="space-y-4 rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Day-by-day itinerary</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                set("itinerary", [
                  ...(v.itinerary ?? []),
                  {
                    day: (v.itinerary ?? []).length + 1,
                    title: "",
                    description: "",
                  },
                ])
              }
            >
              <Plus className="size-3.5" />
              Add day
            </Button>
          </div>
          {(v.itinerary ?? []).map(
            (
              day: { day: number; title: string; description: string },
              index: number,
            ) => (
              <div
                key={index}
                className="space-y-2 rounded-xl bg-secondary/30 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">
                    Day {index + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove day ${index + 1}`}
                    onClick={() =>
                      set(
                        "itinerary",
                        v.itinerary
                          .filter((_: unknown, i: number) => i !== index)
                          .map((item: any, i: number) => ({
                            ...item,
                            day: i + 1,
                          })),
                      )
                    }
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <label className="block space-y-1.5 text-xs font-semibold">
                  Day title
                  <Input
                    aria-label={`Day ${index + 1} title`}
                    placeholder="Day title"
                    value={day.title}
                    onChange={(e) =>
                      set(
                        "itinerary",
                        v.itinerary.map((item: any, i: number) =>
                          i === index
                            ? { ...item, title: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                </label>
                <label className="block space-y-1.5 text-xs font-semibold">
                  What will travellers experience?
                  <Textarea
                    aria-label={`Day ${index + 1} description`}
                    placeholder="What will travellers experience?"
                    value={day.description}
                    onChange={(e) =>
                      set(
                        "itinerary",
                        v.itinerary.map((item: any, i: number) =>
                          i === index
                            ? { ...item, description: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                </label>
              </div>
            ),
          )}
        </div>
        <div className="space-y-3 rounded-xl border p-4">
          <h3 className="text-sm font-semibold">Stay & travel details</h3>
          {(
            [
              ["hotel", "Hotel or accommodation"],
              ["transportation", "Transfers and transport"],
              ["flight_info", "Flight information"],
              ["availability", "Availability / departure dates"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-xs font-semibold">
              {label}
              <Input
                className="mt-1.5"
                value={v[key] ?? ""}
                onChange={(e) => set(key, e.target.value)}
              />
            </label>
          ))}
        </div>
        <div className="space-y-4 rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              Frequently asked questions
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                set("faq", [...(v.faq ?? []), { question: "", answer: "" }])
              }
            >
              <Plus className="size-3.5" />
              Add question
            </Button>
          </div>
          {(v.faq ?? []).map(
            (faq: { question: string; answer: string }, index: number) => (
              <div
                key={index}
                className="space-y-2 rounded-xl bg-secondary/30 p-3"
              >
                <div className="flex items-center gap-2">
                  <label className="block space-y-1.5 text-xs font-semibold">
                    Question
                    <Input
                      aria-label={`FAQ ${index + 1} question`}
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) =>
                        set(
                          "faq",
                          v.faq.map((item: any, i: number) =>
                            i === index
                              ? { ...item, question: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    aria-label={`Remove FAQ ${index + 1}`}
                    onClick={() =>
                      set(
                        "faq",
                        v.faq.filter((_: unknown, i: number) => i !== index),
                      )
                    }
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <label className="block space-y-1.5 text-xs font-semibold">
                  Answer
                  <Textarea
                    aria-label={`FAQ ${index + 1} answer`}
                    placeholder="Answer"
                    value={faq.answer}
                    onChange={(e) =>
                      set(
                        "faq",
                        v.faq.map((item: any, i: number) =>
                          i === index
                            ? { ...item, answer: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                </label>
              </div>
            ),
          )}
        </div>

        <div className="rounded-xl border p-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">Package images</p>
              <p className="text-xs text-muted-foreground">
                Select one or more photos. They will be uploaded to Supabase
                when you save.
              </p>
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                hidden
                onChange={(e) =>
                  setImageFiles((prev) => [
                    ...prev,
                    ...Array.from(e.target.files ?? []),
                  ])
                }
              />
              <Button type="button" variant="outline" asChild>
                <span>
                  <Upload className="mr-2 size-4" />
                  Choose photos
                </span>
              </Button>
            </label>
          </div>

          {imageFiles.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {imageFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="relative overflow-hidden rounded-lg border"
                >
                  <SelectedPhotoPreview file={file} />
                  <button
                    type="button"
                    onClick={() =>
                      setImageFiles((files) =>
                        files.filter((_, i) => i !== index),
                      )
                    }
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {!!v.images?.length && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {v.images.map((url: string, index: number) => (
                <div
                  key={`${url}-${index}`}
                  className="relative overflow-hidden rounded-lg border"
                >
                  <img
                    src={url}
                    className="aspect-square w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "images",
                        v.images.filter((_: string, i: number) => i !== index),
                      )
                    }
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="block space-y-1.5 text-xs font-semibold">
          Image links (one per line, optional)
          <Textarea
            placeholder="Image URLs — one per line (optional)"
            value={(v.images ?? []).join("\n")}
            onChange={(e) =>
              set(
                "images",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>
        <label className="block space-y-1.5 text-xs font-semibold">
          Categories (one per line)
          <Textarea
            placeholder="Categories — one per line"
            value={(v.categories ?? []).join("\n")}
            onChange={(e) =>
              set(
                "categories",
                e.target.value
                  .split("\n")
                  .map((x: string) => x.trim())
                  .filter(Boolean),
              )
            }
          />
        </label>
        <div className="flex gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!v.featured}
              onChange={(e) => set("featured", e.target.checked)}
            />{" "}
            Feature this package
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Save draft keeps this package private; Publish updates the website.
          Featured packages appear first when visitors sort by Recommended and
          show a Featured label on package cards. Homepage placement is still
          controlled above.
        </p>
        <div className="flex gap-2 pt-2">
          <Button
            onClick={() => void handleSave(false)}
            disabled={uploadingImages}
          >
            <Check className="mr-2 size-4" />
            {uploadingImages ? "Saving..." : "Save draft"}
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={uploadingImages}
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
function SelectedPhotoPreview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return (
    <img
      src={url || undefined}
      alt={file.name}
      className="aspect-square w-full object-cover"
    />
  );
}
