import { useLanguage } from "@/i18n/LanguageProvider";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  Compass,
  Facebook,
  Image as ImageIcon,
  Instagram,
  MapPin,
  Mail,
  MessageSquareText,
  Menu,
  Phone,
  Plane,
  Stamp,
  UserRound,
} from "lucide-react";
import { Fragment, useEffect, useState } from "react";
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
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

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
  { label: "Flights", to: "/ticketing", icon: Plane },
  { label: "Destinations", to: "/destinations", icon: MapPin },
  { label: "Reviews", to: "/reviews", icon: MessageSquareText },
  { label: "Gallery", to: "/gallery", icon: ImageIcon },
  { label: "About us", to: "/about", icon: UserRound },
] as const;

const visaUrl = "https://thevisaman.com/";

const serviceLinks = [
  { label: "Umrah journeys", hash: "umrah" },
  { label: "Wellness escapes", hash: "wellness" },
  { label: "Transportation", hash: "transport" },
] as const;

const linkClass =
  "nav-link inline-flex min-w-[3.5rem] flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold leading-tight text-foreground/75 transition-colors hover:bg-secondary/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:px-3";

export function Navbar() {
  const { t, isRTL } = useLanguage();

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
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  function handleLogoClick(event: React.MouseEvent<HTMLAnchorElement>) {
    setOpen(false);
    if (pathname !== "/" || window.location.hash !== "#home") return;
    event.preventDefault();
    document.getElementById("home")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    let current = false;
    const onScroll = () => {
      const next = window.scrollY > (current ? 12 : 48);
      if (next !== current) {
        current = next;
        setScrolled(next);
      }
    };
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
        className="sr-only z-100 rounded-lg bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:start-4"
      >
        {t("Skip to content")}
      </a>
      <div className="bg-primary text-primary-foreground lg:hidden">
        <div className="mx-auto flex min-h-9 max-w-[1440px] items-center justify-between gap-3 px-4 text-[11px] sm:px-6 lg:px-10">
          <div className="flex items-center gap-4 sm:gap-6">
            <a
              href={`tel:${content.contact.phone}`}
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
            >
              <Phone className="size-3" />
              {t(content.contact.phone)}
            </a>
            <a
              href={`mailto:${content.contact.email}`}
              className="hidden items-center gap-2 transition-opacity hover:opacity-75 sm:inline-flex"
            >
              <Mail className="size-3" />
              {t(content.contact.email)}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 opacity-85 md:inline-flex">
              <Plane className="size-3 text-accent" />
              {t("Your next chapter starts here")}
            </span>
            <span className="hidden h-3 w-px bg-white/25 md:block" />
            <a
              href={content.social.instagram}
              aria-label={t("eraTraveller on Instagram")}
              target="_blank"
              rel="noreferrer noopener"
              className="p-1 transition-opacity hover:opacity-70"
            >
              <Instagram className="size-3.5" />
            </a>
            <a
              href={content.social.facebook}
              aria-label={t("eraTraveller on Facebook")}
              target="_blank"
              rel="noreferrer noopener"
              className="p-1 transition-opacity hover:opacity-70"
            >
              <Facebook className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-b border-border/60 bg-card">
        <div className="nav-main-row mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[5.25rem] lg:px-8 2xl:px-10">
          <Logo
            hash="home"
            onClick={handleLogoClick}
            className="me-auto lg:me-4"
          />
          <nav
            aria-label={t("Main navigation")}
            className="hidden items-stretch gap-0.5 min-[1120px]:flex"
          >
            {mainLinks.slice(0, 1).map(({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeProps={{ className: "text-primary bg-secondary/70" }}
                className={linkClass}
              >
                <Icon aria-hidden="true" className="size-4" />
                {t(label)}
              </Link>
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  linkClass,
                  "data-[state=open]:bg-secondary/70 data-[state=open]:text-primary",
                )}
              >
                <Compass aria-hidden="true" className="size-4" />
                <span className="inline-flex items-center gap-1">
                  {t("Holidays")}
                  <ChevronDown className="size-3" />
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={18}
                className="w-72 rounded-2xl border-border/70 p-2 shadow-lift"
              >
                <DropdownMenuLabel className="px-3 pt-3 pb-2 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  {t("Find your kind of journey")}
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
                          {t(item.label)}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {t(item.description)}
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
                    {t("Explore all packages")}
                    <ArrowUpRight className="ms-auto size-4" />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <a
              href={visaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              <Stamp aria-hidden="true" className="size-4" />
              {t("Visa")}
            </a>
            {visibleServiceLinks.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    linkClass,
                    "data-[state=open]:bg-secondary/70 data-[state=open]:text-primary",
                  )}
                >
                  <BriefcaseBusiness aria-hidden="true" className="size-4" />
                  <span className="inline-flex items-center gap-1">
                    {t("Services")}
                    <ChevronDown className="size-3" />
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  sideOffset={12}
                  className="w-64 rounded-2xl border-border/70 p-2 shadow-lift"
                >
                  <DropdownMenuLabel className="px-3 pt-3 pb-2 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    {t("More ways to travel")}
                  </DropdownMenuLabel>
                  {visibleServiceLinks.map((item) => (
                    <DropdownMenuItem
                      key={item.hash}
                      asChild
                      className="cursor-pointer rounded-xl p-3 focus:bg-secondary focus:text-primary"
                    >
                      <Link to="/" hash={item.hash}>
                        {t(item.label)}
                        <ArrowUpRight className="ms-auto size-4 text-accent" />
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator className="mx-1 my-2" />
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-xl p-3 focus:bg-secondary focus:text-primary"
                  >
                    <Link to="/" hash="discovery-planner">
                      {t("Visa and flight assistance")}
                      <ArrowUpRight className="ms-auto size-4 text-accent" />
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {mainLinks.slice(1).map(({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeProps={{ className: "text-primary bg-secondary/70" }}
                className={linkClass}
              >
                <Icon aria-hidden="true" className="size-4" />
                {t(label)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Button
              asChild
              className="brand-gradient hidden h-10 rounded-full px-4 text-xs text-primary-foreground shadow-none transition-transform hover:-translate-y-0.5 hover:brightness-110 sm:inline-flex lg:h-11 lg:px-5 lg:text-[13px]"
            >
              <Link to="/contact">
                {t("Book now")}
                <ArrowUpRight className="ms-1 size-4" />
              </Link>
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={t("Open navigation menu")}
                  className="grid size-11 place-items-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-secondary min-[1120px]:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side={isRTL ? "left" : "right"}
                className="flex w-[min(90vw,400px)] flex-col overflow-y-auto border-s-0 p-6 sm:max-w-[400px]"
              >
                <div className="border-b border-border pt-5 pb-6">
                  <Logo hash="home" onClick={handleLogoClick} />
                  <SheetTitle className="mt-5 font-display text-xl">
                    {t("Where to next?")}
                  </SheetTitle>
                  <SheetDescription className="mt-2">
                    {t("A little inspiration. A journey made for you.")}
                  </SheetDescription>
                </div>
                <nav
                  aria-label={t("Mobile navigation")}
                  className="mt-3 flex flex-col gap-1"
                >
                  <Link
                    to="/"
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: true }}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    {t("Home")}
                  </Link>
                  <Link
                    to="/tours"
                    onClick={() => setOpen(false)}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    {t("Holiday packages")}
                    <ArrowUpRight className="size-4 text-accent" />
                  </Link>
                  <div className="mb-2 ms-3 border-s border-border ps-4">
                    {packageLinks.map((item) => (
                      <Link
                        key={item.region}
                        to="/tours"
                        search={{ region: item.region }}
                        onClick={() => setOpen(false)}
                        className="block py-2 text-sm text-muted-foreground hover:text-primary"
                      >
                        {t(item.label)}
                      </Link>
                    ))}
                  </div>
                  {mainLinks.map((item) => (
                    <Fragment key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        activeProps={{ className: "bg-secondary text-primary" }}
                        className="rounded-xl px-3 py-3 text-sm font-semibold"
                      >
                        {t(item.label)}
                      </Link>
                      {item.to === "/ticketing" && (
                        <a
                          href={visaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpen(false)}
                          className="rounded-xl px-3 py-3 text-sm font-semibold"
                        >
                          {t("Visa")}
                        </a>
                      )}
                    </Fragment>
                  ))}
                  <Link
                    to="/contact"
                    onClick={() => setOpen(false)}
                    activeProps={{ className: "bg-secondary text-primary" }}
                    className="rounded-xl px-3 py-3 text-sm font-semibold"
                  >
                    {t("Contact us")}
                  </Link>
                </nav>
                {visibleServiceLinks.length > 0 && (
                  <div className="mt-4 border-t border-border pt-5">
                    <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                      {t("More ways to travel")}
                    </p>
                    {visibleServiceLinks.map((item) => (
                      <Link
                        key={item.hash}
                        to="/"
                        hash={item.hash}
                        onClick={() => setOpen(false)}
                        className="block py-2 text-sm text-muted-foreground hover:text-primary"
                      >
                        {t(item.label)}
                      </Link>
                    ))}
                  </div>
                )}
                <Button asChild className="mt-5 h-12 rounded-full">
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    {t("Let's plan your trip")}
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <a
                  href={`tel:${content.contact.phone}`}
                  className="mb-4 inline-flex items-center justify-center gap-2 py-2 text-sm font-semibold text-primary"
                >
                  <Phone className="size-4" />
                  {t(content.contact.phone)}
                </a>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
