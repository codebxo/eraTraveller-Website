import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Reveal } from "@/components/Reveal";
import { useSiteContent } from "@/hooks/useSiteContent";

type ContactSearch = { service?: string | undefined };
export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => ({
    service:
      typeof search["service"] === "string"
        ? search["service"].slice(0, 200)
        : undefined,
  }),
  head: () =>
    completePageHead({
      meta: [
        { title: "Contact Us & Plan Your Trip | eraTraveller" },
        {
          name: "description",
          content:
            "Talk to eraTraveller about holiday packages, flight tickets, private transfers or your next tailor-made journey.",
        },
        {
          property: "og:title",
          content: "Let's Plan Your Journey | eraTraveller",
        },
        { property: "og:url", content: "https://www.eratraveller.com/contact" },
      ],
      links: [
        { rel: "canonical", href: "https://www.eratraveller.com/contact" },
      ],
    }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const { service } = Route.useSearch();
  const { contact } = content;
  const whatsapp = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(service ? `Hello! I'd like to enquire about ${service}.` : "Hello! I'd like to plan a trip with eraTraveller.")}`;
  return (
    <>
      <PageHeader
        eyebrow="Let's talk travel"
        title={t("Your next journey starts with hello.")}
        intro="A destination in mind or just a feeling? Tell us a little about your plans. We'll help you find your way."
      />
      <section className="section-y">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.25fr]">
          <Reveal>
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t("A real team, a personal touch")}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-primary-deep">
              {t("A little help.")}
              <br />
              {t("A world of possibilities.")}
            </h2>
            <p className="mt-4 max-w-sm text-sm/relaxed text-muted-foreground">
              {t(
                "Reach out in the way that suits you. Our travel team can help with packages, flights and the details in between.",
              )}
            </p>
            <div className="mt-8 space-y-3">
              {[
                {
                  icon: Phone,
                  label: "Call our travel team",
                  value: contact.phone,
                  href: `tel:${contact.phone}`,
                },
                {
                  icon: MessageCircle,
                  label: "Chat on WhatsApp",
                  value: "Let's start a conversation",
                  href: whatsapp,
                },
                {
                  icon: Mail,
                  label: "Send us an email",
                  value: contact.email,
                  href: `mailto:${contact.email}`,
                },
                {
                  icon: MapPin,
                  label: "Visit our office",
                  value: contact.address,
                  href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`,
                },
              ].map(({ icon: Icon, label, value, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("https") ? "_blank" : undefined}
                  rel={
                    href.startsWith("https") ? "noopener noreferrer" : undefined
                  }
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/25 hover:shadow-soft"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {t(label)}
                    </span>
                    <span className="mt-1 block text-sm font-semibold break-words text-primary-deep">
                      {t(value)}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-accent transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-secondary/50 p-5">
              <MessageCircle className="mt-0.5 size-5 shrink-0 text-accent" />
              <p className="text-xs/relaxed text-muted-foreground">
                {t(
                  "Every good journey starts with understanding you. Share your travel style, dates and budget, and we'll take it from there.",
                )}
              </p>
            </div>
          </Reveal>
          <Reveal
            delay={80}
            className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9"
          >
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t("Made around you")}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-primary-deep sm:text-3xl">
              {t("Tell us about your plans")}
            </h2>
            {service && (
              <p className="mt-4 rounded-xl bg-secondary px-4 py-3 text-sm text-primary">
                {t("You're enquiring about ")}
                <strong>{service}</strong>
              </p>
            )}
            <p className="mt-3 mb-7 text-sm/relaxed text-muted-foreground">
              {t("A few details now. The beginning of something wonderful.")}
            </p>
            <EnquiryForm
              type="contact"
              context={
                service
                  ? `Service enquiry: ${service}`
                  : "Trip planning and quotation request"
              }
              submitLabel="Send my enquiry"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
