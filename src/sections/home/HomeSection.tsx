import { useLanguage } from "@/i18n/LanguageProvider";
import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { cn } from "@/lib/utils";
import { sectionIcon } from "@/lib/sectionIcons";

export function HomeSection({
  id,
  eyebrow,
  title,
  description,
  children,
  actions,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const { t } = useLanguage();

  const EyebrowIcon = sectionIcon(id);
  return (
    <section id={id} className={cn("home-section scroll-mt-32", className)}>
      <div className="travel-container">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-6 sm:mb-11">
          <div className="max-w-2xl">
            <Reveal as="p" variant="left" className="section-eyebrow">
              <EyebrowIcon size={13} aria-hidden />
              {t(eyebrow)}
            </Reveal>
            <AnimatedHeading
              text={title}
              className="brand-heading-mark mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-[2.65rem]"
            />
            {description && (
              <Reveal
                as="p"
                variant="fade"
                delay={120}
                className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base"
              >
                {t(description)}
              </Reveal>
            )}
          </div>
          {actions && (
            <Reveal variant="right" delay={140}>
              {actions}
            </Reveal>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
