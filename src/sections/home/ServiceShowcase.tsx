import { useLanguage } from "@/i18n/LanguageProvider";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  HeartHandshake,
  Hotel,
  MessageCircle,
  Users,
} from "lucide-react";
import type { ContentService } from "@/config/content";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { ParallaxImage } from "@/components/ParallaxImage";
import { useSiteContent } from "@/hooks/useSiteContent";

function useTravelWhatsapp() {
  const { content } = useSiteContent();
  return (message: string) =>
    `https://wa.me/${content.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function UmrahShowcase({
  service,
  eyebrow,
  title,
  description,
}: {
  service: ContentService;
  eyebrow: string;
  title: string;
  description: string;
}) {
  const { t } = useLanguage();

  const whatsapp = useTravelWhatsapp();
  const icons = [Hotel, Users, HeartHandshake];
  return (
    <section id="umrah" className="scroll-mt-32 pb-8 sm:pb-12">
      <div className="travel-container">
        <Reveal
          variant="scale"
          className="grid overflow-hidden rounded-[2rem] bg-primary-deep text-white lg:grid-cols-[0.95fr_1.05fr]"
        >
          <div className="relative min-h-[320px] overflow-hidden sm:min-h-[430px]">
            <ParallaxImage
              src={service.image}
              alt={t("A spiritual journey to the holy cities")}
              width={1100}
              height={1100}
              className="absolute inset-0 size-full"
            />
            <div className="absolute inset-0 bg-linear-to-t from-primary-deep/65 via-transparent to-transparent lg:bg-linear-to-r lg:from-transparent lg:to-primary-deep/25" />
            <div className="absolute bottom-7 start-7 rounded-2xl border border-white/25 bg-primary-deep/30 px-5 py-4 backdrop-blur-md">
              <p className="text-[10px] font-semibold tracking-widest text-white/65 uppercase">
                {t("Your journey, your way")}
              </p>
              <p className="mt-1 text-lg font-semibold">{t(service.detail)}</p>
            </div>
          </div>
          <div className="flex flex-col justify-center px-7 py-10 sm:p-12 lg:p-14">
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-white/65 uppercase">
              <span className="size-1.5 rounded-full bg-accent" />
              {t(eyebrow)}
            </p>
            <AnimatedHeading
              text={title}
              className="mt-4 max-w-lg text-3xl font-semibold leading-tight sm:text-[2.65rem]"
            />
            <p className="mt-4 text-sm leading-7 text-white/70">
              {t(description)}
            </p>
            <div className="mt-7 space-y-5">
              {service.features.map((feature, index) => {
                const Icon = icons[index % icons.length] ?? Compass;
                return (
                  <Reveal
                    variant="right"
                    delay={index * 90}
                    key={feature}
                    className="flex items-center gap-3"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white">
                      <Icon size={18} />
                    </span>
                    <p className="text-sm font-medium text-white/90">
                      {t(feature)}
                    </p>
                  </Reveal>
                );
              })}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a
                href={whatsapp(
                  `Hello eraTraveller, I'd like to enquire about ${service.title}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="travel-button brand-gradient inline-flex h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold text-white transition hover:brightness-110"
              >
                {t("Plan my Umrah ")}
                <ArrowUpRight size={17} />
              </a>
              <span className="text-sm text-white/70">{t(service.price)}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ServiceShowcase({
  services,
  transport = false,
}: {
  services: ContentService[];
  transport?: boolean;
}) {
  const { t } = useLanguage();

  const whatsapp = useTravelWhatsapp();
  return (
    <div
      className={
        transport
          ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          : "grid gap-6 md:grid-cols-3"
      }
    >
      {services.map((service, index) => (
        <Reveal
          variant={transport ? "up" : "scale"}
          key={service.id}
          delay={(index % 4) * 90}
          className="h-full"
        >
          <article className="travel-card group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border/80 bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-soft">
            <div
              className={
                transport
                  ? "relative aspect-[4/3] overflow-hidden bg-secondary/35"
                  : "relative aspect-[4/3] overflow-hidden bg-secondary"
              }
            >
              <img
                src={service.image}
                alt={t(service.title)}
                loading="lazy"
                width={800}
                height={600}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute top-4 start-4 max-w-[85%] rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-primary">
                {t(service.detail)}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h3 className="text-lg font-semibold leading-snug">
                {t(service.title)}
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {t(service.description)}
              </p>
              {!transport && (
                <ul className="mt-5 space-y-2">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                    >
                      <Check
                        size={14}
                        className="mt-0.5 shrink-0 text-accent"
                      />
                      {t(feature)}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-6">
                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4">
                  <span className="text-xs font-semibold text-primary">
                    {t(service.price)}
                  </span>
                  <a
                    href={whatsapp(
                      `Hello eraTraveller, I'd like more information about ${service.title}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(`Enquire about ${service.title}`)}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary transition-colors hover:bg-primary hover:text-white"
                  >
                    <ArrowUpRight size={18} />
                  </a>
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export function JourneyCTA() {
  const { t } = useLanguage();

  const whatsapp = useTravelWhatsapp();
  return (
    <section className="home-section border-t border-border/60 bg-secondary/45">
      <div className="travel-container">
        <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
          <div>
            <p className="section-eyebrow">{t("Let's make a memory")}</p>
            <AnimatedHeading
              text="Your next great story starts with a conversation."
              className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-[2.65rem]"
            />
            <Reveal
              as="p"
              variant="fade"
              delay={120}
              className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground"
            >
              {t(
                "A place you've always wanted to see. A break you've been meaning to take. Tell us what you have in mind.",
              )}
            </Reveal>
          </div>
          <Reveal variant="right" delay={160}>
            <a
              href={whatsapp(
                "Hello eraTraveller, I'd love some help planning my next trip.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="travel-button brand-gradient inline-flex h-14 shrink-0 items-center justify-center gap-3 rounded-full px-7 text-sm font-semibold text-white transition hover:brightness-110"
            >
              <MessageCircle size={18} />
              {t("Let's plan your trip ")}
              <ArrowRight size={16} />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
