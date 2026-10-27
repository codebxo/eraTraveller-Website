import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { TicketForm } from "@/components/forms/TicketForm";

const services = [
  "Flight Ticket Booking",
  "International Tickets",
  "Domestic Tickets",
  "Group Booking",
  "Corporate Tickets",
  "Return Tickets",
  "One Way Tickets",
  "Multi-City Travel",
];

export const Route = createFileRoute("/ticketing")({
  head: () =>
    completePageHead({
      meta: [
        { title: "Flight Ticketing & Fare Requests | eraTraveller" },
        {
          name: "description",
          content:
            "Domestic, international, group, corporate and multi-city flight ticket requests handled by experienced travel consultants. Send your route and get fare options.",
        },
        {
          property: "og:title",
          content: "Your Journey Starts With The Right Ticket",
        },
        {
          property: "og:description",
          content:
            "Send us your route and dates — we compare live fares and reply with the best options.",
        },
        {
          property: "og:url",
          content: "https://www.eratraveller.com/ticketing",
        },
      ],
      links: [
        { rel: "canonical", href: "https://www.eratraveller.com/ticketing" },
      ],
    }),
  component: TicketingPage,
});

function TicketingPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader
        eyebrow="Ticketing"
        title={t("Good journeys start with the right flight.")}
        intro="A quick getaway, an important meeting or a long-awaited reunion. Tell us your route and let our travel team help you find the right fare."
      />

      <div className="section-y">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t("Every route, thoughtfully arranged")}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight font-bold tracking-tight text-primary-deep">
              {t("You choose the destination.")}
              <br />
              {t("We help with the way there.")}
            </h2>
            <p className="mt-4 text-sm/relaxed text-muted-foreground">
              {t(
                "One-way, return or a little more complicated. Share your plans and our team will compare suitable flight options for you.",
              )}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {services.map((s, i) => (
                <Reveal key={s} delay={i * 50}>
                  <li className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                    <Check className="size-4 shrink-0 text-accent" />
                    <span className="text-sm font-semibold">{t(s)}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>

          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-8">
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t("Let's get you there")}
            </p>
            <h2 className="mt-3 mb-6 font-display text-2xl font-bold tracking-tight text-primary-deep">
              {t("Find your next flight")}
            </h2>
            <TicketForm />
          </div>
        </div>
      </div>
    </>
  );
}
