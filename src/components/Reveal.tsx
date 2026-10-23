import type { ElementType, ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  variant?: "up" | "left" | "right" | "scale" | "fade" | "image";
}

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "up",
}: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref}
      className={cn(
        "reveal",
        `reveal--${variant}`,
        inView && "is-visible",
        className,
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {variant === "image" ? (
        <div className="reveal-image-clip">{children}</div>
      ) : (
        children
      )}
    </Tag>
  );
}
