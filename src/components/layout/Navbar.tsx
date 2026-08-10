import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Tour Packages", to: "/tours" },
  { label: "Ticketing", to: "/ticketing" },
  { label: "Destinations", to: "/destinations" },
  { label: "Gallery", to: "/gallery" },
  { label: "Reviews", to: "/reviews" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" }
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const headerClass = cn(
    "fixed inset-x-0 top-0 z-50 transition-all duration-300",
    scrolled ? "glass shadow-soft" : "bg-transparent border-b border-transparent"
  );

  const containerClass = cn(
    "mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6",
    scrolled ? "h-14" : "h-20"
  );

  const mobileDrawerClass = cn(
    "glass overflow-hidden transition-[max-height,opacity] duration-400 lg:hidden",
    open ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"
  );

  return (
    <header className={headerClass}>
      <div className={containerClass}>
        <Logo className="min-w-0" invert={!scrolled} />

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const navLinkClass = cn(
              "rounded-full px-3 py-2 text-sm font-medium transition-colors",
              scrolled
                ? "text-foreground/80 hover:bg-secondary hover:text-primary"
                : "text-white/95 hover:bg-white/15 hover:text-white"
            )

            return (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: scrolled ? "text-accent" : "text-white" }}
                className={navLinkClass}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            className="hidden brand-gradient text-primary-foreground shadow-soft transition-transform hover:scale-[1.03] sm:inline-flex"
          >
            <Link to="/contact">Get a Quote</Link>
          </Button>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-secondary lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div className={mobileDrawerClass}>
        <nav className="flex flex-col gap-1 px-4 pt-2 pb-6">
          {navItems.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: "text-accent" }}
              style={{ transitionDelay: `${index * 25}ms` }}
              className="rounded-xl px-4 py-3 text-base font-medium text-foreground/85 transition-colors hover:bg-secondary"
            >
              {item.label}
            </Link>
          ))}

          <Button
            asChild
            className="mt-3 h-12 w-full brand-gradient text-primary-foreground"
            onClick={() => setOpen(false)}
          >
            <Link to="/contact">Get a Quote</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
