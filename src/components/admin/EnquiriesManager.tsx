import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Trash2,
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
];
export function EnquiriesManager() {
  const queryClient = useQueryClient();
  const [type, setType] = useState<"enquiries" | "ticket_requests">(
    "enquiries",
  );
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["admin-enquiries", type, search, status, page],
    queryFn: async () => {
      if (!supabase) throw new Error("Connect Supabase to manage enquiries.");
      let request = supabase
        .from(type)
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * pageSize, page * pageSize + pageSize - 1);
      if (search.trim()) request = request.ilike("name", `%${search.trim()}%`);
      if (status !== "All") request = request.eq("status", status);
      const { data, error, count } = await request;
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
    retry: false,
  });
  async function update(id: string, next: string) {
    if (!supabase) return;
    setBusy(id);
    const { error } = await supabase
      .from(type)
      .update({ status: next })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Follow-up status updated.");
      await queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] });
    }
    setBusy(null);
  }
  async function remove(id: string) {
    if (!supabase || !confirm("Permanently delete this customer request?"))
      return;
    setBusy(id);
    const { error } = await supabase.from(type).delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Request removed.");
      await queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] });
    }
    setBusy(null);
  }
  const rows = query.data?.rows ?? [];
  const count = query.data?.count ?? 0;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border bg-card p-1">
          {(
            [
              ["enquiries", "Trip enquiries"],
              ["ticket_requests", "Flight requests"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => {
                setType(value);
                setPage(0);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${type === value ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          <RefreshCw className={`size-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
          Refresh inbox
        </Button>
      </div>
      <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4">
        <div className="relative min-w-44 flex-1">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            aria-label="Search customer name"
            placeholder="Search customer name…"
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
      {query.error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive"
        >
          {query.error instanceof Error
            ? query.error.message
            : "Could not load the inbox. Check the database setup."}
        </div>
      )}
      {query.isLoading && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading your inbox…
        </div>
      )}
      {!query.isLoading && !query.error && rows.length === 0 && (
        <div className="rounded-2xl border border-dashed py-20 text-center">
          <Inbox className="mx-auto size-9 text-primary/30" />
          <h3 className="mt-4 font-semibold">
            {search || status !== "All"
              ? "No matching requests."
              : "You're all caught up."}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            New website enquiries will appear here.
          </p>
        </div>
      )}
      <div className="space-y-3">
        {rows.map((row) => (
          <article
            key={row.id}
            className="rounded-2xl border bg-card p-5 sm:p-6"
          >
            <div className="flex flex-wrap justify-between gap-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
                    {String(row.name || "T")
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                  <h3 className="font-semibold">{row.name || "Traveller"}</h3>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-primary">
                    {row.type ||
                      (type === "ticket_requests" ? "Flight" : "Trip")}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  {row.email && (
                    <a
                      href={`mailto:${row.email}`}
                      className="flex items-center gap-1.5 hover:text-primary"
                    >
                      <Mail className="size-3.5" />
                      {row.email}
                    </a>
                  )}
                  {row.phone && (
                    <a
                      href={`tel:${row.phone}`}
                      className="flex items-center gap-1.5 hover:text-primary"
                    >
                      <Phone className="size-3.5" />
                      {row.phone}
                    </a>
                  )}
                </div>
                <p className="mt-4 text-sm leading-relaxed">
                  {type === "ticket_requests"
                    ? `${row.from_city || "Departure"} → ${row.to_city || "Arrival"} · ${row.departure_date || "Date to be confirmed"}${row.return_date ? ` — ${row.return_date}` : ""}`
                    : row.request}
                </p>
                {row.payload && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {[
                      row.payload.travelDate,
                      row.payload.travelers
                        ? `${row.payload.travelers} travellers`
                        : "",
                      row.payload.message,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
                {row.special_request && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {row.special_request}
                  </p>
                )}
                <p className="mt-4 text-[10px] text-muted-foreground">
                  {new Date(row.created_at).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <div className="flex items-start gap-2">
                <select
                  aria-label={`Status for ${row.name || "request"}`}
                  disabled={busy === row.id}
                  className="h-9 rounded-full border bg-background px-3 text-xs"
                  value={row.status || "New"}
                  onChange={(event) => void update(row.id, event.target.value)}
                >
                  {statuses.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
                <Button
                  aria-label="Delete request"
                  variant="ghost"
                  size="icon"
                  disabled={busy === row.id}
                  onClick={() => void remove(row.id)}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {count > 0 && (
        <div className="flex items-center justify-between pt-3 text-xs text-muted-foreground">
          <span>
            {page * pageSize + 1}–{Math.min((page + 1) * pageSize, count)} of{" "}
            {count} requests
          </span>
          <div className="flex gap-2">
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
