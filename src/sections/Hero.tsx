import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, MapPin, Plane, Search, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enquiriesService } from "@/services/api";

const tourTypes = ["Holiday", "Honeymoon", "Family", "Adventure", "Corporate", "Group"];

export function Hero() {
  const [form, setForm] = useState({
    destination: "",
    date: "",
    travelers: "2",
    type: "Holiday",
    name: "",
    phone: "",
    email: "",
  });

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <img
        src={hero}
        alt="Aerial view of a tropical island resort at sunset"
        width={1920}
        height={1280}
        fetchPriority="high"
        className="absolute inset-0 size-full animate-slow-zoom object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-br from-primary-deep/78 via-primary-deep/30 to-accent/28" />

      {/* Animated flight route */}
      <svg
        className="pointer-events-none absolute inset-0 size-full opacity-40"
        viewBox="0 0 1200 800"
        fill="none"
        aria-hidden
      >
        <path
          d="M60 620 C 300 420, 560 500, 780 300 S 1080 180, 1160 140"
          stroke="currentColor"
          className="text-primary-foreground"
          strokeWidth="2"
          strokeDasharray="10 12"
          style={{ animation: "dash-move 12s linear infinite" }}
        />
        <circle cx="60" cy="620" r="6" className="fill-current text-accent" />
        <circle cx="1160" cy="140" r="6" className="fill-current text-accent" />
      </svg>

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-28 pb-16 sm:px-6">
        <div className="max-w-3xl text-primary-foreground">
          <p className="inline-flex items-center gap-2 rounded-full glass-dark px-4 py-1.5 text-xs font-semibold tracking-widest uppercase">
            <Plane className="size-3.5" /> Tours • Tickets • Experiences
          </p>
          <h1 className="mt-6 font-display text-5xl leading-[1.03] font-extrabold sm:text-6xl lg:text-7xl">
            Explore. Travel.
            <br />
            <span className="text-[oklch(0.86_0.12_10)]">Experience.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base/relaxed opacity-90 sm:text-lg">
            Discover unforgettable destinations, carefully designed tour packages, and seamless
            travel experiences.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-13 rounded-full bg-accent px-7 text-base text-accent-foreground shadow-lift transition-transform hover:scale-[1.03] hover:bg-accent"
            >
              <Link to="/tours">
                Explore Tour Packages <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-13 rounded-full border-current/40 bg-transparent px-7 text-base text-primary-foreground hover:bg-primary-foreground/12 hover:text-primary-foreground"
            >
              <Link to="/contact">Get a Quote</Link>
            </Button>
          </div>
        </div>

        {/* Enquiry panel */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.destination.trim() || !form.name.trim() || !form.phone.trim() || !form.email.trim()) {
              toast.error("Please add your destination and contact details.");
              return;
            }
            await enquiriesService.submit({
              type: "tour",
              name: form.name,
              phone: form.phone,
              email: form.email,
              request: `Quick search: ${form.destination}`,
              payload: { destination: form.destination, travelDate: form.date, travelers: form.travelers, type: form.type },
            });
            toast.success("Thanks! A travel consultant will get back to you shortly.");
          }}
          className="mt-12 grid gap-3 rounded-3xl glass p-4 shadow-lift sm:grid-cols-2 xl:grid-cols-[1.25fr_1fr_0.75fr_1fr_1fr_1fr_1fr_auto] xl:items-end"
        >
          <Field label="Destination" icon={MapPin}>
            <Input
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              placeholder="Dubai, Maldives…"
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            />
          </Field>
          <Field label="Travel Date" icon={CalendarDays}>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            />
          </Field>
          <Field label="Travelers" icon={Users}>
            <Input
              type="number"
              min={1}
              max={60}
              value={form.travelers}
              onChange={(e) => setForm({ ...form, travelers: e.target.value })}
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            />
          </Field>
          <Field label="Tour Type" icon={Plane}>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="h-11 w-full bg-transparent text-sm outline-none"
            >
              {tourTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Name" icon={Users}>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              required
            />
          </Field>
          <Field label="Phone" icon={Users}>
            <Input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone number"
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              required
            />
          </Field>
          <Field label="Email" icon={Users}>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email address"
              className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              required
            />
          </Field>
          <Button
            type="submit"
            className="h-13 rounded-2xl brand-gradient px-5 text-primary-foreground transition-transform hover:scale-[1.02] sm:col-span-2 xl:col-span-1"
          >
            <Search className="mr-1 size-4" /> Search
          </Button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <label className="rounded-2xl bg-card/85 px-4 py-2 text-left">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        <Icon className="size-3" /> {label}
      </span>
      {children}
    </label>
  );
}
