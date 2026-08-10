import {
  BadgeCheck,
  Headphones,
  Map,
  Plane,
  Settings2,
  ShieldCheck,
  Tag,
  Users,
} from "lucide-react";
import { Counter } from "@/components/Counter";
import { Reveal } from "@/components/Reveal";
import { siteConfig } from "@/config/site";

const reasons = [
  { icon: Map, title: "Best Tour Packages", text: "Itineraries built by people who have walked them." },
  { icon: Tag, title: "Competitive Pricing", text: "Direct contracts, no hidden markups." },
  { icon: Users, title: "Experienced Experts", text: "Consultants averaging 8+ years in travel." },
  { icon: Settings2, title: "Customized Packages", text: "Every trip reshaped around you." },
  { icon: Plane, title: "Reliable Ticketing", text: "Multi-city and group fares handled fast." },
  { icon: Headphones, title: "Customer Support", text: "Reachable before, during and after travel." },
  { icon: BadgeCheck, title: "Hassle-Free Booking", text: "One conversation, everything confirmed." },
  { icon: ShieldCheck, title: "Trusted Service", text: "Licensed, insured and transparent." },
];

export function WhyChooseUs() {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r, i) => (
          <Reveal key={r.title} delay={(i % 4) * 80}>
            <div className="group h-full rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-accent/30 hover:shadow-lift">
              <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-colors duration-500 group-hover:brand-gradient group-hover:text-primary-foreground">
                <r.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-base font-bold">{r.title}</h3>
              <p className="mt-2 text-sm/relaxed text-muted-foreground">{r.text}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-12 grid gap-6 rounded-3xl brand-gradient p-8 text-primary-foreground sm:grid-cols-2 lg:grid-cols-4 lg:p-12">
        {siteConfig.stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-display text-4xl font-extrabold sm:text-5xl">
              <Counter value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-sm tracking-wide opacity-80">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
