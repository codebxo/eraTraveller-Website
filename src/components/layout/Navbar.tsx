import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  Facebook,
  Instagram,
  Mail,
  Menu,
  Phone,
  Plane,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSiteContent } from "@/hooks/useSiteContent";
import { cn } from "@/lib/utils";

const packageLinks = [
  {
    label: "Saudi Arabia",
    description: "Discover the kingdom",
    region: "saudi",
  },
  {
    label: "International holidays",
    description: "A world of possibilities",
    region: "international",
  },
  {
    label: "Kerala escapes",
    description: "Backwaters, hills & slow days",
    region: "kerala",
  },
  { label: "Day tours", description: "Make a day of it", region: "day-tours" },
] as const;

const mainLinks = [
  { label: "Flights", to: "/ticketing" },
  { label: "Destinations", to: "/destinations" },
  { label: "Gallery", to: "/gallery" },
  { label: "Reviews", to: "/reviews" },
  { label: "About us", to: "/about" },
] as const;

const serviceLinks = [
  { label: "Umrah journeys", hash: "umrah" },
  { label: "Wellness escapes", hash: "wellness" },
  { label: "Transportation", hash: "transport" },
] as const;

const linkClass =
  "nav-link rounded-full px-3 py-2.5 text-[13px] font-semibold text-foreground/75 transition-colors hover:bg-secondary/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function Navbar() {
  const { content } = useSiteContent();
  const visibleServiceLinks = serviceLinks.filter(
    (link) =>
      content.sections.some(
        (section) => section.id === link.hash && section.enabled,
      ) && content.services.some((service) => service.kind === link.hash),
  );
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useRouterState({ select: (state) => state.location.href });

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    const onScroll = () =>
      setScrolled((previous) => window.scrollY > (previous ? 12 : 48));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "travel-navbar sticky top-0 z-50 bg-card transition-shadow duration-300",
        scrolled && "shadow-soft",
      )}
      data-scrolled={scrolled}
    >
      <a
        href="#main-content"
        className="sr-only z-100 rounded-lg bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-4"
      >
        Skip to content
      </a>
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex min-h-9 max-w-[1440px] items-center justify-between gap-3 px-4 text-[11px] sm:px-6 lg:px-10">
          <div className="flex items-center gap-4 sm:gap-6">
            <a
              href={`tel:${content.contact.phone}`}
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
            >
              <Phone className="size-3" />
              {content.contact.phone}
            </a>
            <a
              href={`mailto:${content.contact.email}`}
              className="hidden items-center gap-2 transition-opacity hover:opacity-75 sm:inline-flex"
            >
              <Mail className="size-3" />
              {content.contact.email}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 opacity-85 md:inline-flex">
              <Sparkles className="size-3 text-accent" />
              Your next chapter starts here
            </span>
            <span className="hidden h-3 w-px bg-white/25 md:block" />
            <a
              href={content.social.instagram}
              aria-label="eraTraveller on Instagram"
              target="_blank"
              rel="noreferrer noopener"
              className="p-1 transition-opacity hover:opacity-70"
            >
              <Instagram className="size-3.5" />
            </a>
            <a
              href={content.social.facebook}
              aria-label="eraTraveller on Facebook"
              target="_blank"
              rel="noreferrer noopener"
              className="p-1 transition-opacity hover:opacity-70"
            >
              <Facebook className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-b border-border/60">
        <div className="nav-main-row mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Logo className="mr-auto lg:mr-5" />
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 xl:flex"
          >
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ className: "text-primary bg-secondary/70" }}
              className={linkClass}
            >
              Home
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  linkClass,
                  "inline-flex items-center gap-1 data-[state=open]:bg-secondary/70 data-[state=open]:text-primary",
                )}
              >
                Holidays
                <ChevronDown className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={18}
                className="w-72 rounded-2xl border-border/70 p-2 shadow-lift"
              >
                <DropdownMenuLabel className="px-3 pt-3 pb-2 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  Find your kind of journey
                </DropdownMenuLabel>
                {packageLinks.map((item) => (
                  <DropdownMenuItem
                    key={item.region}
                    asChild
                    className="cursor-pointer rounded-xl p-3 focus:bg-secondary focus:text-primary"
                  >
                    <Link
                      to="/tours"
                      search={{ region: item.region }}
                      className="flex items-center justify-between gap-4"
                    >
                      <span>
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 text-accent" />
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="mx-1 my-2" />
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-xl p-3 focus:bg-secondary focus:text-primary"
                >
                  <Link to="/tours">
                    <Compass className="size-4 text-accent" />
                    Explore all packages
                    <ArrowUpRight className="ml-auto size-4" />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {mainLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "text-primary bg-secondary/70" }}
                className={linkClass}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              asChild
              className="hidden h-11 rounded-full bg-primary px-5 text-[13px] text-primary-foreground shadow-none transition-transform hover:-translate-y-0.5 hover:bg-primary-deep sm:inline-flex"
            >
              <Link to="/contact">
                Plan your trip
                <ArrowUpRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="grid size-11 place-items-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-secondary xl:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="flex w-[min(90vw,400px)] flex-col overflow-y-auto border-l-0 p-6 sm:max-w-[400px]"
              >
                <div className="border-b border-border pt-5 pb-6">
                  <Logo />
                  <SheetTitle className="mt-5 font-display text-xl">
                    Where to next?
                  </SheetTitle>
                  <SheetDescription className="mt-2">
                    A little inspiration. A journey made for you.
                  </SheetDescription>
                </div>
                <nav
                  aria-label="Mobile navigation"
                  className="mt-3 flex flex-col gap-1"
                >
                  <Link
                    to="/"
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: true }}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    Home
                  </Link>
                  <Link
                    to="/tours"
                    onClick={() => setOpen(false)}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    Holiday packages
                    <ArrowUpRight className="size-4 text-accent" />
                  </Link>
                  <div className="mb-2 ml-3 border-l border-border pl-4">
                    {packageLinks.map((item) => (
                      <Link
                        key={item.region}
                        to="/tours"
                        search={{ region: item.region }}
                        onClick={() => setOpen(false)}
                        className="block py-2 text-sm text-muted-foreground hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                  {mainLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      activeProps={{ className: "bg-secondary text-primary" }}
                      className="rounded-xl px-3 py-3 text-sm font-semibold"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/contact"
                    onClick={() => setOpen(false)}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    Contact us
                  </Link>
                </nav>
                {visibleServiceLinks.length > 0 && (
                  <div className="mt-4 border-t border-border pt-5">
                    <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                      More ways to travel
                    </p>
                    {visibleServiceLinks.map((item) => (
                      <Link
                        key={item.hash}
                        to="/"
                        hash={item.hash}
                        onClick={() => setOpen(false)}
                        className="block py-2 text-sm text-muted-foreground hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
                <Button asChild className="mt-5 h-12 rounded-full">
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    Let's plan your trip
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <a
                  href={`tel:${content.contact.phone}`}
                  className="mb-4 inline-flex items-center justify-center gap-2 py-2 text-sm font-semibold text-primary"
                >
                  <Phone className="size-4" />
                  {content.contact.phone}
                </a>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      <div className="hidden border-b border-border/50 bg-card lg:block">
        <div className="mx-auto flex h-10 max-w-[1440px] items-center justify-between gap-6 px-10 text-[11px]">
          <span className="flex items-center gap-2 font-medium text-muted-foreground">
            <Plane className="size-3.5 text-accent" />
            Thoughtfully planned. Beautifully experienced.
          </span>
          <nav aria-label="Travel services" className="flex items-center gap-7">
            {visibleServiceLinks.map((item) => (
              <Link
                key={item.hash}
                to="/"
                hash={item.hash}
                className="font-semibold text-foreground/65 transition-colors hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              className="inline-flex items-center gap-1 font-semibold text-primary"
            >
              Speak to a travel expert
              <ArrowUpRight className="size-3" />
            </Link>
          </nav>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
