import { Mail, MessageCircle, Phone, Plus } from "lucide-react";
import { useState } from "react";
import { siteConfig, whatsappLink } from "@/config/site";
import { cn } from "@/lib/utils";

export function FloatingContact() {
  const [open, setOpen] = useState(false);

  const actions = [
    { icon: MessageCircle, label: "WhatsApp", href: whatsappLink() },
    { icon: Phone, label: "Call us", href: `tel:${siteConfig.contact.phone}` },
    { icon: Mail, label: "Email us", href: `mailto:${siteConfig.contact.email}` },
  ];

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {actions.map(({ icon: Icon, label, href }, i) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={label}
          className={cn(
            "group flex items-center gap-2 rounded-full bg-card py-2 pr-4 pl-2 shadow-lift transition-all duration-300",
            open
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0",
          )}
          style={{ transitionDelay: `${open ? i * 50 : 0}ms` }}
        >
          <span className="grid size-9 place-items-center rounded-full brand-gradient text-primary-foreground">
            <Icon className="size-4" />
          </span>
          <span className="text-sm font-medium">{label}</span>
        </a>
      ))}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close contact options" : "Open contact options"}
        className="grid size-14 place-items-center rounded-full brand-gradient text-primary-foreground shadow-lift transition-transform hover:scale-105 active:scale-95"
      >
        <Plus className={cn("size-6 transition-transform duration-300", open && "rotate-45")} />
      </button>
    </div>
  );
}
