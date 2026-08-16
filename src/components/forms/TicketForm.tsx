import { useEffect, useState } from "react";
import { Check, MapPin } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { getAutocompleteSuggestions, type Airport } from "airport-data-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { ticketService } from "@/services/api";

const schema = z.object({
  from: z.string().trim().min(2, "Please enter a departure city").max(60),
  to: z.string().trim().min(2, "Please enter a destination city").max(60),
  departureDate: z.string().min(1, "Please choose a departure date"),
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(24),
  email: z.string().trim().email("Please enter a valid email").max(160),
  specialRequest: z.string().trim().max(1000).optional(),
});

const tripTypes = ["One Way", "Return", "Multi-City"] as const;

export function TicketForm() {
  const [v, setV] = useState({
    from: "",
    to: "",
    departureDate: "",
    returnDate: "",
    adults: "1",
    children: "0",
    infants: "0",
    tripType: "Return" as (typeof tripTypes)[number],
    name: "",
    phone: "",
    email: "",
    specialRequest: "",
  });
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const parsed = schema.safeParse(v);
        if (!parsed.success) {
          toast.error(parsed.error.issues[0]?.message ?? "Please check the form.");
          return;
        }
        setBusy(true);
        try {
          await ticketService.submit({
            ...v,
            adults: Number(v.adults),
            children: Number(v.children),
            infants: Number(v.infants),
          });
          toast.success("Ticket request received — our team will send fare options shortly.");
          setV({ ...v, from: "", to: "", departureDate: "", returnDate: "", specialRequest: "" });
        } catch (error: any) {
          toast.error(error?.message || "Unable to submit ticket request. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="tk-from" label="From">
          <AirportInput
            id="tk-from"
            value={v.from}
            onValueChange={(value) => setV((prev) => ({ ...prev, from: value }))}
            placeholder="Riyadh (RUH)"
          />
        </Field>
        <Field id="tk-to" label="To">
          <AirportInput
            id="tk-to"
            value={v.to}
            onValueChange={(value) => setV((prev) => ({ ...prev, to: value }))}
            placeholder="Calicut (CCJ)"
          />
        </Field>
        <Field id="tk-dep" label="Departure date">
          <Input id="tk-dep" type="date" value={v.departureDate} onChange={set("departureDate")} required />
        </Field>
        <Field id="tk-ret" label="Return date">
          <Input id="tk-ret" type="date" value={v.returnDate} onChange={set("returnDate")} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field id="tk-adults" label="Adults">
          <Input id="tk-adults" type="number" min={1} max={30} value={v.adults} onChange={set("adults")} />
        </Field>
        <Field id="tk-children" label="Children">
          <Input id="tk-children" type="number" min={0} max={20} value={v.children} onChange={set("children")} />
        </Field>
        <Field id="tk-infants" label="Infants">
          <Input id="tk-infants" type="number" min={0} max={10} value={v.infants} onChange={set("infants")} />
        </Field>
        <Field id="tk-trip" label="Trip type">
          <select
            id="tk-trip"
            value={v.tripType}
            onChange={set("tripType")}
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:border-accent"
          >
            {tripTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="tk-name" label="Contact name">
          <Input id="tk-name" value={v.name} onChange={set("name")} maxLength={80} required />
        </Field>
        <Field id="tk-phone" label="Phone">
          <Input id="tk-phone" type="tel" value={v.phone} onChange={set("phone")} maxLength={24} required />
        </Field>
        <Field id="tk-email" label="Email">
          <Input id="tk-email" type="email" value={v.email} onChange={set("email")} maxLength={160} required />
        </Field>
      </div>

      <Field id="tk-note" label="Special request">
        <Textarea
          id="tk-note"
          rows={3}
          maxLength={1000}
          value={v.specialRequest}
          onChange={set("specialRequest")}
          placeholder="Baggage, seat preference, preferred airline…"
        />
      </Field>

      <Button
        type="submit"
        disabled={busy}
        className="h-12 brand-gradient text-primary-foreground transition-transform hover:scale-[1.01]"
      >
        {busy ? "Sending…" : "Request Ticket"}
      </Button>
      <p className="text-xs text-muted-foreground">
        This is a ticketing enquiry service. Our consultants compare live fares and send you the
        best options — no automated booking engine, no hidden charges.
      </p>
    </form>
  );
}

function AirportInput({
  id,
  value,
  onValueChange,
  placeholder,
}: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [matches, setMatches] = useState<Airport[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2) {
      setMatches([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    const searchTimer = window.setTimeout(() => {
      setIsSearching(true);
      getAutocompleteSuggestions(query)
        .then((airports) => {
          if (!cancelled) setMatches(airports.filter((airport) => airport.iata));
        })
        .catch(() => {
          if (!cancelled) setMatches([]);
        })
        .finally(() => {
          if (!cancelled) setIsSearching(false);
        });
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(searchTimer);
    };
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input
          id={id}
          value={value}
          onChange={(event) => {
            onValueChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
          required
        />
      </PopoverAnchor>
      <PopoverContent align="start" className="w-(--radix-popover-anchor-width) p-1">
        <Command shouldFilter={false}>
          <CommandList>
            <CommandEmpty>
              {value.trim().length < 2
                ? "Type at least two letters to search all airports."
                : isSearching
                  ? "Searching airports…"
                  : "No airport found."}
            </CommandEmpty>
            <CommandGroup heading="Select an airport">
              {matches.map((airport) => {
                const airportLabel = `${airport.airport} (${airport.iata})`;

                return (
                  <CommandItem
                    key={`${airport.icao}-${airport.iata}`}
                    value={airportLabel}
                    onSelect={() => {
                      onValueChange(airportLabel);
                      setOpen(false);
                    }}
                  >
                    <MapPin className="text-muted-foreground" />
                    {airportLabel}
                    {value === airportLabel && <Check className="ml-auto text-accent" />}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
