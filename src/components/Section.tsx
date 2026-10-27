import { useLanguage } from "@/i18n/LanguageProvider";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { cn } from "@/lib/utils";
import { sectionIcon } from "@/lib/sectionIcons";

export function Section({
  eyebrow,
  title,
  intro,
  children,
  className,
  id,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const { t } = useLanguage();

  return (
    <section id={id} className={cn("section-y", className)}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          {eyebrow && (
            <Reveal
              as="p"
              variant="left"
              className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.22em] text-accent uppercase"
            >
              <span className="h-px w-7 bg-accent" />
              {t(eyebrow)}
            </Reveal>
          )}
          <AnimatedHeading
            text={title}
            className="brand-heading-mark mt-3 font-display text-3xl leading-tight font-bold tracking-tight text-primary-deep sm:text-4xl lg:text-5xl"
          />
          {intro && (
            <Reveal
              as="p"
              variant="fade"
              delay={120}
              className="mt-4 max-w-xl text-sm/relaxed text-muted-foreground sm:text-base/relaxed"
            >
              {t(intro)}
            </Reveal>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  const { t } = useLanguage();

  const EyebrowIcon = sectionIcon(eyebrow);
  return (
    <header className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/45 py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -end-20 size-96 rounded-full border-[65px] border-primary/[0.025]"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <nav
          aria-label={t("Breadcrumb")}
          className="mb-8 flex items-center gap-2 text-[11px] text-muted-foreground"
        >
          <Link to="/" className="transition hover:text-accent">
            {t("Home")}
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-primary">{t(eyebrow)}</span>
        </nav>
        <p className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.22em] text-accent uppercase">
          <EyebrowIcon className="size-3.5" aria-hidden="true" />
          {t(eyebrow)}
        </p>
        <AnimatedHeading
          as="h1"
          text={title}
          className="brand-heading-mark mt-4 max-w-4xl font-display text-4xl leading-[1.12] font-bold tracking-tight text-primary-deep sm:text-5xl lg:text-6xl"
        />
        <Reveal
          as="p"
          delay={160}
          variant="fade"
          className="mt-5 max-w-2xl text-sm/relaxed text-muted-foreground sm:text-base/relaxed"
        >
          {t(intro)}
        </Reveal>
      </div>
    </header>
  );
}
