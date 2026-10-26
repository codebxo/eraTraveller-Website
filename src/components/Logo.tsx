import type { MouseEventHandler } from "react";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.svg";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  invert,
  hash,
  onClick,
}: {
  className?: string;
  invert?: boolean;
  hash?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link
      to="/"
      {...(hash ? { hash } : {})}
      onClick={onClick}
      className={cn("inline-flex shrink-0 items-center", className)}
    >
      <img
        src={logo}
        alt={`${siteConfig.name} logo`}
        width={200}
        height={45}
        className={cn(
          "h-8 w-auto transition-all sm:h-9",
          invert && "brightness-0 invert",
        )}
      />
    </Link>
  );
}
