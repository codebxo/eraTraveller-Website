import { useLanguage } from "@/i18n/LanguageProvider";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const airports = [
  "Riyadh (RUH)",
  "Calicut (CCJ)",
  "Muscat (MCT)",
  "Dammam (DMM)",
  "Jeddah (JED)",
  "Dubai (DXB)",
  "Abu Dhabi (AUH)",
  "Doha (DOH)",
  "Kuwait City (KWI)",
  "Bahrain (BAH)",
  "Istanbul (IST)",
  "Kochi (COK)",
  "Kannur (CNN)",
  "Delhi (DEL)",
  "Mumbai (BOM)",
  "Chennai (MAA)",
] as const;

export function TicketForm() {
  const { t } = useLanguage();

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
          toast.error(
            t(parsed.error.issues[0]?.message ?? "Please check the form."),
          );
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
          toast.success(
            t(
              "Ticket request received — our team will send fare options shortly.",
            ),
          );
          setV({
            ...v,
            from: "",
            to: "",
            departureDate: "",
            returnDate: "",
            specialRequest: "",
          });
        } catch (error: any) {
          toast.error(
            t(
              error?.message ||
                "Unable to submit ticket request. Please try again.",
            ),
          );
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
            onChange={set("from")}
            placeholder={t("Riyadh (RUH)")}
          />
        </Field>
        <Field id="tk-to" label="To">
          <AirportInput
            id="tk-to"
            value={v.to}
            onChange={set("to")}
            placeholder={t("Calicut (CCJ)")}
          />
        </Field>
        <Field id="tk-dep" label="Departure date">
          <Input
            id="tk-dep"
            type="date"
            value={v.departureDate}
            onChange={set("departureDate")}
            required
          />
        </Field>
        <Field id="tk-ret" label="Return date">
          <Input
            id="tk-ret"
            type="date"
            value={v.returnDate}
            onChange={set("returnDate")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field id="tk-adults" label="Adults">
          <Input
            id="tk-adults"
            type="number"
            min={1}
            max={30}
            value={v.adults}
            onChange={set("adults")}
          />
        </Field>
        <Field id="tk-children" label="Children">
          <Input
            id="tk-children"
            type="number"
            min={0}
            max={20}
            value={v.children}
            onChange={set("children")}
          />
        </Field>
        <Field id="tk-infants" label="Infants">
          <Input
            id="tk-infants"
            type="number"
            min={0}
            max={10}
            value={v.infants}
            onChange={set("infants")}
          />
        </Field>
        <Field id="tk-trip" label="Trip type">
          <select
            id="tk-trip"
            value={v.tripType}
            onChange={set("tripType")}
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:border-accent"
          >
            {tripTypes.map((trip) => (
              <option key={trip} value={trip}>
                {t(trip)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="tk-name" label="Contact name">
          <Input
            id="tk-name"
            value={v.name}
            onChange={set("name")}
            maxLength={80}
            required
          />
        </Field>
        <Field id="tk-phone" label="Phone">
          <Input
            id="tk-phone"
            type="tel"
            value={v.phone}
            onChange={set("phone")}
            maxLength={24}
            required
          />
        </Field>
        <Field id="tk-email" label="Email">
          <Input
            id="tk-email"
            type="email"
            value={v.email}
            onChange={set("email")}
            maxLength={160}
            required
          />
        </Field>
      </div>

      <Field id="tk-note" label="Special request">
        <Textarea
          id="tk-note"
          rows={3}
          maxLength={1000}
          value={v.specialRequest}
          onChange={set("specialRequest")}
          placeholder={t("Baggage, seat preference, preferred airline…")}
        />
      </Field>

      <Button
        type="submit"
        disabled={busy}
        className="h-12 brand-gradient text-primary-foreground transition-transform hover:scale-[1.01]"
      >
        {t(busy ? "Sending…" : "Request Ticket")}
      </Button>
      <p className="text-xs text-muted-foreground">
        {t(
          "This is a ticketing enquiry service. Our consultants compare live fares and send you the best options — no automated booking engine, no hidden charges.",
        )}
      </p>
    </form>
  );
}

function AirportInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  placeholder: string;
}) {
  const { t } = useLanguage();

  const listId = `${id}-airports`;

  return (
    <>
      <Input
        id={id}
        list={listId}
        value={value}
        onChange={onChange}
        placeholder={t(placeholder)}
        required
      />
      <datalist id={listId}>
        {airports.map((airport) => (
          <option key={airport} value={t(airport)} />
        ))}
      </datalist>
    </>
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
  const { t } = useLanguage();

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{t(label)}</Label>
      {children}
    </div>
  );
}
