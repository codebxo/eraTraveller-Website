import { useLanguage } from "@/i18n/LanguageProvider";
import type { CSSProperties } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

export function AnimatedHeading({
  text,
  as: Tag = "h2",
  className,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const { t } = useLanguage();
  const localizedText = t(text);

  const { ref, inView } = useInView<HTMLHeadingElement>();
  return (
    <Tag
      ref={ref}
      aria-label={localizedText}
      className={cn("motion-heading", inView && "is-visible", className)}
    >
      {localizedText.split(/\s+/).map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span className="motion-word">
            <span
              style={
                {
                  "--word-delay": `${Math.min(index, 10) * 45}ms`,
                } as CSSProperties
              }
            >
              {word}
            </span>
          </span>{" "}
        </span>
      ))}
    </Tag>
  );
}
