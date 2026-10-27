import { useLanguage } from "@/i18n/LanguageProvider";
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
import { Reveal } from "@/components/Reveal";

const reasons = [
  {
    icon: Map,
    title: "Best Tour Packages",
    text: "Thoughtful routes with room for discovery.",
  },
  {
    icon: Tag,
    title: "Competitive Pricing",
    text: "Clear options that fit your travel budget.",
  },
  {
    icon: Users,
    title: "Experienced Experts",
    text: "Helpful people with a passion for planning.",
  },
  {
    icon: Settings2,
    title: "Customized Packages",
    text: "Every trip reshaped around you.",
  },
  {
    icon: Plane,
    title: "Reliable Ticketing",
    text: "Multi-city and group fares handled fast.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    text: "Reachable before, during and after travel.",
  },
  {
    icon: BadgeCheck,
    title: "Hassle-Free Booking",
    text: "A helpful team to guide your arrangements.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Service",
    text: "Clear guidance, from planning to your return.",
  },
];

export function WhyChooseUs() {
  const { t } = useLanguage();

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r, i) => (
          <Reveal key={r.title} delay={(i % 4) * 80}>
            <div className="group h-full rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-accent/30 hover:shadow-lift">
              <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-colors duration-500 group-hover:brand-gradient group-hover:text-primary-foreground">
                <r.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-base font-bold">{t(r.title)}</h3>
              <p className="mt-2 text-sm/relaxed text-muted-foreground">
                {t(r.text)}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
