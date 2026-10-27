import { useLanguage } from "@/i18n/LanguageProvider";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Compass,
  Headphones,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  Stamp,
} from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Holidays", icon: Compass },
  { label: "Flights", icon: Plane },
  { label: "Visa assistance", icon: Stamp },
] as const;

export function DiscoveryBar() {
  const { t } = useLanguage();

  const [tab, setTab] = useState<(typeof tabs)[number]["label"]>("Holidays");
  const [destination, setDestination] = useState("");
  const [region, setRegion] = useState("");
  const navigate = useNavigate();
  const { content } = useSiteContent();

  return (
    <div id="discovery-planner" className="border-b border-border/70 bg-white">
      <Reveal className="travel-container py-7 sm:py-9">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:gap-10">
          <div className="shrink-0">
            <p className="section-eyebrow">
              {t("A little inspiration. A new adventure.")}
            </p>
            <p className="mt-2 font-display text-xl font-semibold sm:text-2xl">
              {t("Where to next?")}
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <div
              className="mb-4 flex flex-wrap gap-1"
              role="group"
              aria-label={t("Plan your journey")}
            >
              {tabs.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={tab === label}
                  onClick={() => setTab(label)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                    tab === label
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:bg-secondary hover:text-primary",
                  )}
                >
                  <Icon size={14} />
                  {t(label)}
                </button>
              ))}
            </div>
            <form
              id="trip-planner"
              key={tab}
              aria-label={t("Journey search")}
              className="discovery-fields flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                if (tab === "Flights") {
                  void navigate({ to: "/ticketing" });
                  return;
                }
                if (tab === "Visa assistance") {
                  window.open(
                    `https://wa.me/${content.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello eraTraveller, I'd like visa assistance${destination.trim() ? ` for ${destination.trim()}` : ""}.`)}`,
                    "_blank",
                    "noopener,noreferrer",
                  );
                  return;
                }
                void navigate({
                  to: "/tours",
                  search: {
                    ...(destination.trim() ? { q: destination.trim() } : {}),
                    ...(region
                      ? {
                          region: region as
                            "saudi" | "international" | "kerala" | "day-tours",
                        }
                      : {}),
                  },
                });
              }}
            >
              <label className="focusable-field-shell flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-border bg-background px-4">
                <MapPin size={17} className="shrink-0 text-accent" />
                <span className="sr-only">
                  {t("Destination or experience")}
                </span>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  maxLength={100}
                  placeholder={t(
                    tab === "Flights"
                      ? "Let's find your next flight"
                      : tab === "Visa assistance"
                        ? "Which country are you visiting?"
                        : "Destination or experience",
                  )}
                  className="h-12 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
              {tab === "Holidays" && (
                <label className="sm:w-44">
                  <span className="sr-only">{t("Travel region")}</span>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="">{t("Everywhere")}</option>
                    <option value="saudi">{t("Saudi Arabia")}</option>
                    <option value="international">{t("International")}</option>
                    <option value="kerala">{t("Kerala")}</option>
                    <option value="day-tours">{t("Day tours")}</option>
                  </select>
                </label>
              )}
              <button
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
                type="submit"
              >
                {tab === "Holidays" ? (
                  <Search size={16} />
                ) : (
                  <ArrowUpRight size={17} />
                )}
                {t(
                  tab === "Holidays"
                    ? "Find my escape"
                    : tab === "Flights"
                      ? "Enquire about flights"
                      : "Talk to our team",
                )}
              </button>
            </form>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-x-9 gap-y-3 border-t border-border/70 pt-5 text-xs text-muted-foreground lg:justify-start">
          {[
            { icon: Compass, text: "Journeys made around you" },
            { icon: ShieldCheck, text: "A clear quote, every time" },
            { icon: Headphones, text: "A real person to help you plan" },
          ].map(({ icon: Icon, text }) => (
            <span key={text} className="inline-flex items-center gap-2">
              <Icon size={14} className="text-primary" />
              {t(text)}
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
