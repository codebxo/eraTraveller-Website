import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube, Music2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig, whatsappLink } from "@/config/site";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "Tour Packages", to: "/tours" },
  { label: "Ticketing", to: "/ticketing" },
  { label: "Destinations", to: "/destinations" },
  { label: "Gallery", to: "/gallery" },
  { label: "Reviews", to: "/reviews" },
  { label: "Contact", to: "/contact" },
] as const;

const services = [
  "Tour Packages",
  "Flight Tickets",
  "Hotel Booking",
  "Customized Tours",
  "Corporate Travel",
];

export function Footer() {
  const [email, setEmail] = useState("");

  return (
    <footer className="mt-24 bg-primary-deep text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo invert />
          <p className="mt-5 max-w-sm text-sm/relaxed opacity-75">
            A travel company built for people who want the trip handled properly — thoughtful
            itineraries, honest pricing and someone who answers the phone.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { icon: Instagram, href: siteConfig.social.instagram, label: "Instagram" },
              { icon: Facebook, href: siteConfig.social.facebook, label: "Facebook" },
              { icon: Music2, href: siteConfig.social.tiktok, label: "TikTok" },
              { icon: Youtube, href: siteConfig.social.youtube, label: "YouTube" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noreferrer noopener"
                className="grid size-10 place-items-center rounded-full border border-current/25 opacity-80 transition-all hover:bg-accent hover:opacity-100"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-widest uppercase opacity-60">
            Quick Links
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="opacity-80 transition-opacity hover:opacity-100">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-widest uppercase opacity-60">Services</h3>
          <ul className="mt-5 space-y-3 text-sm opacity-80">
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-widest uppercase opacity-60">Contact</h3>
          <ul className="mt-5 space-y-3 text-sm opacity-85">
            <li className="flex items-center gap-3">
              <Phone className="size-4 shrink-0" />
              <a href={`tel:${siteConfig.contact.phone}`}>{siteConfig.contact.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="size-4 shrink-0 text-[#25D366]" />
              <a href={whatsappLink()} target="_blank" rel="noreferrer noopener">
                WhatsApp
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0" />
              <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>{siteConfig.contact.address}</span>
            </li>
          </ul>

          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) {
                toast.error("Please enter a valid email address.");
                return;
              }
              setEmail("");
              toast.success("Subscribed. Look out for our next travel deals.");
            }}
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              aria-label="Newsletter email"
              className="h-11 border-current/25 bg-transparent placeholder:text-current/50"
            />
            <Button type="submit" className="h-11 bg-accent text-accent-foreground hover:opacity-90">
              Join
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-current/15">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center text-xs opacity-65 sm:px-6">
          © 2026 {siteConfig.legalName}. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
