import { useLanguage } from "@/i18n/LanguageProvider";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useSiteContent } from "@/hooks/useSiteContent";

const exploreLinks = [
  { label: "All holiday packages", to: "/tours" },
  { label: "Our destinations", to: "/destinations" },
  { label: "Travel gallery", to: "/gallery" },
  { label: "Traveller stories", to: "/reviews" },
  { label: "About eraTraveller", to: "/about" },
] as const;

const packageLinks = [
  { label: "Saudi Arabia packages", region: "saudi" },
  { label: "International holidays", region: "international" },
  { label: "Kerala escapes", region: "kerala" },
] as const;

const serviceLinks = [
  { label: "Umrah journeys", hash: "umrah" },
  { label: "Wellness tourism", hash: "wellness" },
  { label: "Transport services", hash: "transport" },
] as const;

export function Footer() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const visibleServiceLinks = serviceLinks.filter(
    (link) =>
      content.sections.some(
        (section) => section.id === link.hash && section.enabled,
      ) && content.services.some((service) => service.kind === link.hash),
  );
  const whatsapp = `https://wa.me/${content.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello eraTraveller! I'd like to plan a trip.")}`;

  return (
    <footer className="relative overflow-hidden rounded-t-[2rem] bg-primary-deep text-primary-foreground sm:rounded-t-[2.75rem]">
      <div
        className="pointer-events-none absolute -top-44 -end-44 size-[440px] rounded-full border border-white/5"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-32 -end-32 size-[344px] rounded-full border border-white/5"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-7 border-b border-white/12 py-12 sm:py-16 lg:flex-row lg:items-center">
          <div>
            <p className="mb-4 flex items-center gap-2 text-[10px] font-semibold tracking-[0.24em] text-white/55 uppercase">
              <Compass className="size-3.5 text-accent" />
              {t("A world of possibilities")}
            </p>
            <AnimatedHeading
              text="Your next story starts somewhere."
              className="footer-heading font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px]"
            />
            <p className="mt-4 max-w-xl text-sm/7 text-white/60">
              {t(
                "Tell us what you've been dreaming of. We'll take care of the journey.",
              )}
            </p>
          </div>
          <Button
            asChild
            className="brand-gradient h-13 w-fit shrink-0 rounded-full border border-white/20 px-7 font-semibold text-white shadow-none transition hover:-translate-y-1 hover:brightness-110"
          >
            <Link to="/contact">
              {t("Let's make it happen")}
              <ArrowUpRight className="ms-3 size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_1fr_1.2fr] lg:gap-12 lg:py-16">
          <Reveal variant="up">
            <Logo invert className="mb-5" />
            <p className="max-w-xs text-sm/7 text-white/60">
              {t(content.tagline)}
              {t(
                " Thoughtful itineraries, personal service, and experiences that stay with you long after you return.",
              )}
            </p>
            <div className="mt-6 flex gap-2.5">
              {[
                {
                  icon: Instagram,
                  href: content.social.instagram,
                  label: "Instagram",
                },
                {
                  icon: Facebook,
                  href: content.social.facebook,
                  label: "Facebook",
                },
              ]
                .filter((item) => item.href)
                .map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={t(`Follow eraTraveller on ${label}`)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition-all hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              <a
                href={whatsapp}
                aria-label={t("Chat with eraTraveller on WhatsApp")}
                target="_blank"
                rel="noreferrer noopener"
                className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition-all hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <MessageCircle className="size-4" />
              </a>
            </div>
          </Reveal>
          <Reveal variant="up" delay={80}>
            <h3 className="text-xs font-semibold tracking-[0.15em] text-white uppercase">
              {t("Explore")}
            </h3>
            <ul className="mt-6 space-y-3.5 text-[13px] text-white/60">
              {exploreLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/ticketing"
                  className="transition-colors hover:text-white"
                >
                  {t("Flight ticketing")}
                </Link>
              </li>
            </ul>
          </Reveal>
          <Reveal variant="up" delay={160}>
            <h3 className="text-xs font-semibold tracking-[0.15em] text-white uppercase">
              {t("Journeys & services")}
            </h3>
            <ul className="mt-6 space-y-3.5 text-[13px] text-white/60">
              {packageLinks.map((item) => (
                <li key={item.region}>
                  <Link
                    to="/tours"
                    search={{ region: item.region }}
                    className="transition-colors hover:text-white"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
              {visibleServiceLinks.map((item) => (
                <li key={item.hash}>
                  <Link
                    to="/"
                    hash={item.hash}
                    className="transition-colors hover:text-white"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal variant="up" delay={240}>
            <h3 className="text-xs font-semibold tracking-[0.15em] text-white uppercase">
              {t("Stay connected")}
            </h3>
            <ul className="mt-6 space-y-4 text-[13px] text-white/65">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                <span className="max-w-[220px] leading-6">
                  {t(content.contact.address)}
                </span>
              </li>
              <li>
                <a
                  href={`tel:${content.contact.phone}`}
                  className="inline-flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Phone className="size-4 text-accent" />
                  {t(content.contact.phone)}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${content.contact.email}`}
                  className="inline-flex items-center gap-3 break-all transition-colors hover:text-white"
                >
                  <Mail className="size-4 shrink-0 text-accent" />
                  {t(content.contact.email)}
                </a>
              </li>
            </ul>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex items-center gap-3 border-b border-white/30 pb-2 text-sm font-medium text-white transition-colors hover:border-accent hover:text-accent"
            >
              {t("Chat on WhatsApp")}
              <ArrowRight className="size-4" />
            </a>
          </Reveal>
        </div>
        <div className="flex flex-col justify-between gap-5 border-t border-white/12 py-6 text-[11px] text-white/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {t(siteConfig.legalName)}
            {t(". All rights reserved.")}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-white/65" />
              {t("Personal travel guidance")}
            </span>
            <span className="inline-flex items-center gap-2">
              <Plane className="size-3.5 text-white/65" />
              {t("Made for your journey")}
            </span>
            <Link to="/contact" className="transition-colors hover:text-white">
              {t("Need a hand?")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
