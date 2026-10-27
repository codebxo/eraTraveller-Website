import { useLanguage } from "@/i18n/LanguageProvider";
import { ArrowUp, Mail, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { cn } from "@/lib/utils";

export function FloatingContact() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let current = false;
    const onScroll = () => {
      const next = window.scrollY > 600;
      if (next !== current) {
        current = next;
        setShowTop(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const firstLink = container.current?.querySelector<HTMLAnchorElement>("a");
    firstLink?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const actions = [
    {
      icon: MessageCircle,
      label: "Chat on WhatsApp",
      href: `https://wa.me/${content.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello eraTraveller! I'd like to plan a trip.")}`,
      external: true,
    },
    {
      icon: Phone,
      label: "Call a travel expert",
      href: `tel:${content.contact.phone}`,
      external: false,
    },
    {
      icon: Mail,
      label: "Send us an email",
      href: `mailto:${content.contact.email}`,
      external: false,
    },
  ];

  return (
    <div
      ref={container}
      className="fixed end-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:end-6 sm:bottom-6"
    >
      {showTop && !open && (
        <button
          type="button"
          aria-label={t("Back to top")}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
            })
          }
          className="brand-gradient grid size-11 place-items-center rounded-full text-white shadow-lift transition-transform hover:-translate-y-1 animate-in fade-in-0 slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
        >
          <ArrowUp className="size-5" />
        </button>
      )}
      {open && (
        <div
          id="floating-contact-options"
          className="mb-1 w-[min(290px,calc(100vw-32px))] rounded-2xl border border-border bg-card p-3 shadow-lift animate-in fade-in-0 slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
        >
          <p className="px-3 pt-2 text-xs font-semibold text-primary">
            {t("A little help planning?")}
          </p>
          <p className="px-3 pt-1 pb-3 text-[11px] text-muted-foreground">
            {t("Your next adventure starts with a hello.")}
          </p>
          {actions.map(({ icon: Icon, label, href, external }) => (
            <a
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer noopener" : undefined}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl p-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="grid size-8 place-items-center rounded-full bg-secondary text-primary">
                <Icon className="size-4" />
              </span>
              {t(label)}
            </a>
          ))}
        </div>
      )}
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t(open ? "Close contact options" : "Contact eraTraveller")}
        aria-expanded={open}
        aria-controls={open ? "floating-contact-options" : undefined}
        className={cn(
          "brand-gradient group flex h-13 items-center gap-2.5 rounded-full px-4 text-primary-foreground shadow-lift transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 hover:brightness-110 sm:h-14 sm:px-5",
          open && "bg-none bg-primary-deep",
        )}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span className="hidden text-xs font-semibold sm:inline">
          {t(open ? "Close" : "Let's talk travel")}
        </span>
      </button>
    </div>
  );
}
