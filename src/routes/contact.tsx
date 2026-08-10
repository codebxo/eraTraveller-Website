import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { siteConfig, whatsappLink } from "@/config/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us & Request a Quotation | eraTraveller" },
      {
        name: "description",
        content:
          "Talk to a travel consultant. Request a tailored quotation for tour packages, flight tickets, hotels or group travel — we reply within 24 hours.",
      },
      { property: "og:title", content: "Get a Quote | eraTraveller" },
      { property: "og:description", content: "Send your dates and budget, get a tailored itinerary." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Request a quotation"
        intro="Send us your dates, destination and budget. A consultant replies with a tailored itinerary and clear pricing within one business day."
      />

      <div className="section-y">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            {[
              { icon: Phone, label: "Phone", value: siteConfig.contact.phone, href: `tel:${siteConfig.contact.phone}` },
              { icon: MessageCircle, label: "WhatsApp", value: siteConfig.contact.whatsapp, href: whatsappLink() },
              { icon: Mail, label: "Email", value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
              { icon: MapPin, label: "Office", value: siteConfig.contact.address },
            ].map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    {label}
                  </p>
                  {href ? (
                    <a href={href} className="text-sm font-medium break-words hover:text-accent">
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm font-medium">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <h2 className="font-display text-2xl font-bold">Tell us about your trip</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The more detail you share, the sharper the quotation.
            </p>
            <div className="mt-6">
              <EnquiryForm type="contact" context="Quotation request" submitLabel="Request a Quote" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
