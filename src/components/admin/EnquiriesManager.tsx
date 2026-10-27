import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownToLine,
  ArrowRight,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plane,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const pageSize = 20;
const statuses = [
  "New",
  "Contacted",
  "Processing",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;
type Status = (typeof statuses)[number];
type InboxTable = "enquiries" | "ticket_requests";
type EnquiryPayload = Record<string, unknown> & {
  travelDate?: unknown;
  travelers?: unknown;
  message?: unknown;
};
type EnquiryRow = {
  [key: string]: unknown;
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  type?: string | null;
  status?: string | null;
  created_at?: string | null;
  request?: string | null;
  from_city?: string | null;
  to_city?: string | null;
  departure_date?: string | null;
  return_date?: string | null;
  trip_type?: string | null;
  adults?: number | null;
  children?: number | null;
  infants?: number | null;
  special_request?: string | null;
  payload?: EnquiryPayload | null;
};

const statusStyles: Record<string, string> = {
  New: "admin-status-badge admin-status-new",
  Contacted: "admin-status-badge admin-status-contacted",
  Processing: "admin-status-badge admin-status-processing",
  Confirmed: "admin-status-badge admin-status-confirmed",
  Completed: "admin-status-badge admin-status-completed",
  Cancelled: "admin-status-badge admin-status-cancelled",
};

const nextStatuses: Partial<Record<Status, Status>> = {
  New: "Contacted",
  Contacted: "Processing",
  Processing: "Confirmed",
  Confirmed: "Completed",
};

const statusDescriptions: Record<Status, string> = {
  New: "Needs a first reply",
  Contacted: "Follow-up has started",
  Processing: "Arrangements are underway",
  Confirmed: "Booking is confirmed",
  Completed: "Request is closed",
  Cancelled: "No longer proceeding",
};

function formatReceived(date?: string | null) {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function safeValue(value: unknown): string {
  if (value == null || value === "") return "";
  if (Array.isArray(value))
    return value.map(safeValue).filter(Boolean).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function fieldLabel(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (letter) => letter.toUpperCase());
}

function exportPage(rows: EnquiryRow[], type: InboxTable) {
  if (!rows.length) {
    toast.info("There are no requests on this page to export.");
    return;
  }
  const columns =
    type === "ticket_requests"
      ? [
          "name",
          "email",
          "phone",
          "from_city",
          "to_city",
          "departure_date",
          "return_date",
          "adults",
          "children",
          "infants",
          "trip_type",
          "special_request",
          "status",
          "created_at",
        ]
      : ["name", "email", "phone", "type", "request", "status", "created_at"];
  const quote = (value: unknown) => `"${safeValue(value).replace(/"/g, '""')}"`;
  const content = [
    columns.map(fieldLabel).map(quote).join(","),
    ...rows.map((row) => columns.map((column) => quote(row[column])).join(",")),
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `era-traveller-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  toast.success(`Exported ${rows.length} requests from this page.`);
}

export function EnquiriesManager() {
  const queryClient = useQueryClient();
  const [type, setType] = useState<InboxTable>("enquiries");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);
  const summary = useQuery({
    queryKey: ["admin-enquiry-summary", type],
    queryFn: async () => {
      const client = supabase;
      if (!client) throw new Error("Connect Supabase to manage enquiries.");
      const results = await Promise.all([
        client.from(type).select("id", { count: "exact", head: true }),
        ...statuses.map((value) =>
          client
            .from(type)
            .select("id", { count: "exact", head: true })
            .eq("status", value),
        ),
      ]);
      const failed = results.find((result) => result.error);
      if (failed?.error) throw failed.error;
      return {
        total: results[0]?.count ?? 0,
        byStatus: Object.fromEntries(
          statuses.map((value, index) => [
            value,
            results[index + 1]?.count ?? 0,
          ]),
        ) as Record<Status, number>,
      };
    },
    retry: false,
  });
  const query = useQuery({
    queryKey: ["admin-enquiries", type, debouncedSearch, status, page],
    queryFn: async () => {
      if (!supabase) throw new Error("Connect Supabase to manage enquiries.");
      let request = supabase
        .from(type)
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * pageSize, page * pageSize + pageSize - 1);
      const term = debouncedSearch.trim().replace(/[(),]/g, "");
      if (term) {
        const pattern = `%${term}%`;
        request = request.or(
          type === "ticket_requests"
            ? `name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},from_city.ilike.${pattern},to_city.ilike.${pattern}`
            : `name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},request.ilike.${pattern}`,
        );
      }
      if (status !== "All") request = request.eq("status", status);
      const { data, error, count } = await request;
      if (error) throw error;
      return { rows: (data ?? []) as EnquiryRow[], count: count ?? 0 };
    },
    retry: false,
  });

  async function update(id: string, next: Status) {
    if (!supabase) return;
    setBusy(id);
    try {
      const { error } = await supabase
        .from(type)
        .update({ status: next })
        .eq("id", id);
      if (error) throw error;
      toast.success(`Request marked ${next.toLowerCase()}.`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-enquiry-summary"] }),
      ]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update request status.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!supabase || !confirm("Permanently delete this customer request?"))
      return;
    setBusy(id);
    try {
      const { error } = await supabase.from(type).delete().eq("id", id);
      if (error) throw error;
      toast.success("Request deleted.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-enquiry-summary"] }),
      ]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete request.",
      );
    } finally {
      setBusy(null);
    }
  }

  const rows = query.data?.rows ?? [];
  const count = query.data?.count ?? 0;
  const counts = summary.data?.byStatus;
  const openCount =
    (counts?.New ?? 0) + (counts?.Contacted ?? 0) + (counts?.Processing ?? 0);
  const doneCount = (counts?.Confirmed ?? 0) + (counts?.Completed ?? 0);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="flex flex-col gap-5 bg-linear-to-br from-primary/8 via-background to-accent/10 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Inbox className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                Customer relationships
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                Manage every request
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Track new trip and flight requests, follow up with travellers,
                and keep each request moving.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportPage(rows, type)}
              disabled={!rows.length}
            >
              <ArrowDownToLine className="size-4" />
              Export page
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={query.isFetching || summary.isFetching}
              onClick={() => {
                void query.refetch();
                void summary.refetch();
              }}
            >
              <RefreshCw
                className={`size-4 ${query.isFetching || summary.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t bg-background/80 px-5 py-4 sm:px-7">
          <div
            className="inline-flex rounded-full border bg-card p-1"
            role="group"
            aria-label="Request type"
          >
            {(
              [
                ["enquiries", "Trip enquiries", MapPin],
                ["ticket_requests", "Flight requests", Plane],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                aria-pressed={type === value}
                onClick={() => {
                  setType(value);
                  setPage(0);
                  setStatus("All");
                  setSearch("");
                }}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 ${type === value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Icon className="size-3.5" />
                {label}
                {type === value && (
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]">
                    {summary.data?.total ?? "—"}
                  </span>
                )}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            Newest requests appear first
          </span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "All requests",
            value: summary.data?.total,
            icon: Inbox,
            color: "text-primary",
            surface: "bg-primary/8",
          },
          {
            label: "Needs attention",
            value: openCount,
            icon: CircleAlert,
            color: "text-sky-700",
            surface: "bg-sky-50",
          },
          {
            label: "Confirmed / done",
            value: doneCount,
            icon: CheckCheck,
            color: "text-emerald-700",
            surface: "bg-emerald-50",
          },
          {
            label: "New requests",
            value: counts?.New,
            icon: Clock3,
            color: "text-accent",
            surface: "bg-accent/10",
          },
        ].map(({ label, value, icon: Icon, color, surface }) => (
          <article
            key={label}
            className="flex min-w-0 items-center gap-3 rounded-2xl border bg-card p-4 sm:p-5"
          >
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${surface} ${color}`}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {label}
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {summary.isLoading || summary.isError ? "—" : (value ?? 0)}
              </p>
            </div>
          </article>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Find a request</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Search traveller details or filter by follow-up status.
            </p>
          </div>
          {status !== "All" && (
            <button
              onClick={() => {
                setStatus("All");
                setPage(0);
              }}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              aria-label="Search requests"
              placeholder="Name, email, phone, destination…"
              className="pl-9"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
            />
          </div>
          <select
            aria-label="Filter follow-up status"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
          >
            <option value="All">All statuses</option>
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {["All", ...statuses].map((value) => (
            <button
              key={value}
              aria-pressed={status === value}
              title={
                value === "All"
                  ? "Show all requests"
                  : statusDescriptions[value as Status]
              }
              onClick={() => {
                setStatus(value);
                setPage(0);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-semibold transition-colors ${value === "All" ? (status === "All" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/30 hover:text-primary") : `${statusStyles[value]} ${status === value ? "admin-status-filter-active" : "admin-status-filter-idle"}`}`}
            >
              {value === "All" ? "All requests" : value}
              {value !== "All" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${status === value ? "bg-white/15" : "bg-secondary"}`}
                >
                  {summary.data?.byStatus[value as Status] ?? "—"}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      {summary.error && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Status totals are unavailable. The request list can still be used.
        </div>
      )}
      {query.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive"
        >
          <div>
            <p className="font-semibold">Could not load the inbox.</p>
            <p className="mt-1">
              {query.error instanceof Error
                ? query.error.message
                : "Check the database setup."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {query.isLoading && (
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading requests"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border bg-card"
            />
          ))}
        </div>
      )}
      {!query.isLoading && !query.error && rows.length === 0 && (
        <div className="rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
            <Inbox className="size-5" />
          </span>
          <h3 className="mt-4 font-display text-lg font-bold">
            {search || status !== "All"
              ? "No matching requests"
              : "Your inbox is clear"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {search || status !== "All"
              ? "Try a different search term or clear the status filter."
              : "New website requests will appear here with their contact details and travel information."}
          </p>
          {(search || status !== "All") && (
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => {
                setSearch("");
                setStatus("All");
                setPage(0);
              }}
            >
              Clear search and filters
            </Button>
          )}
        </div>
      )}

      <div className="space-y-3">
        {rows.map((row) => {
          const currentStatus = statuses.includes(row.status as Status)
            ? (row.status as Status)
            : "New";
          const next = nextStatuses[currentStatus];
          const isFlight = type === "ticket_requests";
          const route = isFlight
            ? `${row.from_city || "Departure"} → ${row.to_city || "Arrival"}`
            : row.type === "tour"
              ? "Tour enquiry"
              : "Travel enquiry";
          const details: [string, unknown][] = isFlight
            ? [
                ["Trip type", row.trip_type],
                [
                  "Travellers",
                  [
                    row.adults && `${row.adults} adults`,
                    row.children && `${row.children} children`,
                    row.infants && `${row.infants} infants`,
                  ]
                    .filter(Boolean)
                    .join(", "),
                ],
                ["Departure", row.departure_date],
                ["Return", row.return_date],
                ["Special request", row.special_request],
              ]
            : Object.entries(row.payload ?? {}).filter(
                ([key]) =>
                  !["travelDate", "travelers", "message"].includes(key),
              );
          return (
            <article
              key={row.id}
              className={`overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-md ${currentStatus === "New" ? "border-l-4 border-l-sky-400" : ""}`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/8 text-primary">
                        <UserRound className="size-4" />
                      </span>
                      <h3 className="font-semibold">
                        {row.name || "Traveller"}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[currentStatus]}`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {currentStatus}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                        {isFlight ? (
                          <Plane className="size-3" />
                        ) : (
                          <MapPin className="size-3" />
                        )}
                        {isFlight ? "Flight request" : route}
                      </span>
                      {currentStatus === "New" && (
                        <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-bold text-accent">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                      {row.email && (
                        <a
                          href={`mailto:${row.email}`}
                          className="inline-flex items-center gap-1.5 hover:text-primary"
                        >
                          <Mail className="size-3.5" />
                          {row.email}
                        </a>
                      )}
                      {row.phone && (
                        <a
                          href={`tel:${row.phone}`}
                          className="inline-flex items-center gap-1.5 hover:text-primary"
                        >
                          <Phone className="size-3.5" />
                          {row.phone}
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" />
                        {formatReceived(row.created_at)}
                      </span>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                      {isFlight ? route : row.request || "No message provided."}
                    </p>
                    {!isFlight && Boolean(row.payload?.travelDate) && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Preferred travel date:{" "}
                        {safeValue(row.payload?.travelDate)}
                        {row.payload?.travelers
                          ? ` · ${safeValue(row.payload?.travelers)} travellers`
                          : ""}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
                    <select
                      aria-label={`Status for ${row.name || "request"}`}
                      disabled={busy === row.id}
                      className={`h-9 rounded-full border px-3 text-xs font-semibold ${statusStyles[currentStatus]}`}
                      value={currentStatus}
                      onChange={(event) =>
                        void update(row.id, event.target.value as Status)
                      }
                    >
                      {statuses.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                    {next && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy === row.id}
                        onClick={() => void update(row.id, next)}
                      >
                        {busy === row.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : next === "Completed" ? (
                          <CheckCheck className="size-3.5" />
                        ) : (
                          <ArrowRight className="size-3.5" />
                        )}
                        {next}
                      </Button>
                    )}
                    <Button
                      aria-label="Delete request"
                      title="Delete request"
                      variant="ghost"
                      size="icon"
                      disabled={busy === row.id}
                      onClick={() => void remove(row.id)}
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
                {(details.some(([, value]) => Boolean(safeValue(value))) ||
                  Boolean(row.request) ||
                  Boolean(row.payload?.message)) && (
                  <details className="group mt-4 border-t pt-3">
                    <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-primary [&::-webkit-details-marker]:hidden">
                      <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                      Request details
                    </summary>
                    <div className="mt-3 grid gap-3 rounded-xl bg-secondary/30 p-4 sm:grid-cols-2">
                      {details
                        .filter(([, value]) => Boolean(safeValue(value)))
                        .map(([key, value]) => (
                          <div key={key} className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              {fieldLabel(key)}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                              {safeValue(value)}
                            </p>
                          </div>
                        ))}
                      {Boolean(row.payload?.message) && !isFlight && (
                        <div className="sm:col-span-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Additional message
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm">
                            {safeValue(row.payload?.message)}
                          </p>
                        </div>
                      )}
                      {row.request && (
                        <div className="sm:col-span-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Customer request
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm">
                            {row.request}
                          </p>
                        </div>
                      )}
                    </div>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {count > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-xs text-muted-foreground">
          <span>
            Showing{" "}
            <strong className="text-foreground">
              {page * pageSize + 1}–{Math.min((page + 1) * pageSize, count)}
            </strong>{" "}
            of <strong className="text-foreground">{count}</strong> matching
            requests
          </span>
          <div className="flex items-center gap-2">
            <span className="mr-1 hidden sm:inline">
              Page {page + 1} of {Math.max(1, Math.ceil(count / pageSize))}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={page === 0}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={(page + 1) * pageSize >= count}
              onClick={() => setPage((value) => value + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
