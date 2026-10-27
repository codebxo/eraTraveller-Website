import { useLanguage } from "@/i18n/LanguageProvider";
import { absolutePageUrl, completePageHead, serializeJson } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PackageCard } from "@/components/PackageCard";
import { img } from "@/data/images";
import { Reveal } from "@/components/Reveal";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { packagesService } from "@/services/api";
import type { TourPackage } from "@/types";
import { formatPrice } from "@/utils/format";

export const Route = createFileRoute("/tours/$slug")({
  loader: async ({ params, context }) => {
    const pkg = await context.queryClient.ensureQueryData({
      queryKey: ["package", params.slug],
      queryFn: async () =>
        import.meta.env.SSR
          ? (context.queryClient
              .getQueryData<TourPackage[]>(["packages"])
              ?.find((pkg) => pkg.slug === params.slug) ?? null)
          : ((await packagesService.bySlug(params.slug)) ?? null),
    });
    if (!pkg) throw notFound();
    return { pkg };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Package unavailable | eraTraveller" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { pkg } = loaderData;
    const title = `${pkg.title} — ${pkg.days} Days / ${pkg.nights} Nights | eraTraveller`;
    return completePageHead({
      meta: [
        { title },
        {
          name: "description",
          content:
            pkg.shortDescription ||
            pkg.overview.slice(0, 160) ||
            `Explore ${pkg.title} with eraTraveller. Enquire about your itinerary and travel dates.`,
        },
        { property: "og:title", content: title },
        { property: "og:description", content: pkg.shortDescription },
        { property: "og:type", content: "product" },
        {
          property: "og:url",
          content: `https://www.eratraveller.com/tours/${params.slug}`,
        },
      ],
      links: [
        {
          rel: "canonical",
          href: `https://www.eratraveller.com/tours/${params.slug}`,
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: serializeJson({
            "@context": "https://schema.org",
            "@type": "TouristTrip",
            "@id": `${absolutePageUrl(`/tours/${params.slug}`)}#trip`,
            url: absolutePageUrl(`/tours/${params.slug}`),
            provider: { "@id": `${absolutePageUrl("/")}#agency` },
            name: pkg.title,
            description: pkg.overview,
            touristType: pkg.categories,
            itinerary: {
              "@type": "ItemList",
              itemListElement: pkg.itinerary.map((d, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: d.title,
                description: d.description,
              })),
            },
          }),
        },
      ],
    });
  },
  pendingComponent: () => (
    <div className="mx-auto max-w-7xl px-4 pt-32 pb-20">
      <Skeleton className="h-[420px] w-full rounded-3xl" />
    </div>
  ),
  component: PackageDetail,
});

function PackageDetail() {
  const { t } = useLanguage();

  const { pkg } = Route.useLoaderData() as { pkg: TourPackage };
  const { data } = useQuery({
    queryKey: ["package", pkg.slug],
    queryFn: () => packagesService.bySlug(pkg.slug),
    initialData: pkg,
  });
  const tour: TourPackage = data ?? pkg;
  const [active, setActive] = useState(0);
  const price = tour.discountPrice ?? tour.price;
  const { data: allPackages } = useQuery({
    queryKey: ["packages"],
    queryFn: packagesService.list,
  });
  const related = (allPackages ?? [])
    .filter((item) => item.id !== tour.id && item.country === tour.country)
    .slice(0, 3);
  useEffect(() => setActive(0), [tour.id]);

  return (
    <article>
      <header className="relative border-b border-border/60 bg-secondary/35 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <nav
            aria-label={t("Breadcrumb")}
            className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground"
          >
            <Link to="/">{t("Home")}</Link>
            <ChevronRight className="size-3" />
            <Link to="/tours">{t("Journeys")}</Link>
            <ChevronRight className="size-3" />
            <span className="text-primary">{t(tour.destination)}</span>
          </nav>
          <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
            {t("Your next chapter")}
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-3xl leading-tight font-bold tracking-tight text-primary-deep sm:text-5xl">
            {t(tour.title)}
          </h1>
          <p className="mt-4 mb-8 max-w-2xl text-sm/relaxed text-muted-foreground">
            {t(tour.shortDescription)}
          </p>
          <div className="relative">
            <div
              className="group relative mx-auto aspect-[4/3] sm:aspect-[16/8] w-full overflow-hidden rounded-[1.5rem] bg-muted shadow-lift sm:rounded-[1.75rem]"
              tabIndex={0}
              role="region"
              aria-label={t(`${tour.title} photo gallery`)}
              onKeyDown={(e) => {
                if (tour.images.length && e.key === "ArrowLeft")
                  setActive(
                    (i) => (i - 1 + tour.images.length) % tour.images.length,
                  );
                if (tour.images.length && e.key === "ArrowRight")
                  setActive((i) => (i + 1) % tour.images.length);
              }}
            >
              <img
                src={tour.images[active] || img.parallax}
                alt={t(`${tour.title} — ${tour.destination}`)}
                width={1600}
                height={1000}
                className="size-full object-cover transition-opacity duration-300"
              />

              {tour.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActive(
                        (i) =>
                          (i - 1 + tour.images.length) % tour.images.length,
                      )
                    }
                    aria-label={t("Previous image")}
                    className="absolute start-3 top-1/2 grid size-9 -translate-y-1/2 sm:start-4 sm:size-10 place-items-center rounded-full bg-white/90 text-foreground shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActive((i) => (i + 1) % tour.images.length)
                    }
                    aria-label={t("Next image")}
                    className="absolute end-3 top-1/2 grid size-9 -translate-y-1/2 sm:end-4 sm:size-10 place-items-center rounded-full bg-white/90 text-foreground shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <ChevronRight className="size-5" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                    {active + 1} / {tour.images.length}
                  </div>
                </>
              )}
            </div>

            {tour.images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin">
                {tour.images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={t(`View image ${i + 1}`)}
                    aria-current={active === i ? "true" : undefined}
                    className={`relative h-16 w-24 shrink-0 sm:h-20 sm:w-32 snap-start overflow-hidden rounded-xl border-2 bg-muted transition-all duration-200 sm:h-24 sm:w-36 ${
                      active === i
                        ? "border-accent ring-2 ring-accent/20 scale-[1.02]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt={t(`${tour.title} thumbnail ${i + 1}`)}
                      loading="lazy"
                      width={300}
                      height={200}
                      className="size-full object-cover"
                    />
                    {active === i && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-accent" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" /> {t(tour.destination)},{" "}
              {t(tour.country)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" /> {t(`${tour.days} days / ${tour.nights} nights`)}
            </span>
            {tour.rating > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-4 fill-accent text-accent" />{" "}
                {tour.rating}{" "}
                {t(tour.reviewCount > 0 ? `(${tour.reviewCount} reviews)` : "")}
              </span>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {tour.categories.map((category) => (
              <span
                key={category}
                className="rounded-full bg-secondary px-3 py-1.5 text-[10px] font-semibold text-primary"
              >
                {t(category)}
              </span>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="font-display text-2xl font-bold">{t("Overview")}</h2>
            <p className="mt-3 text-base/relaxed text-muted-foreground">
              {t(tour.overview)}
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {tour.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                  {t(h)}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold">
              {t("Day-by-day itinerary")}
            </h2>
            {tour.itinerary.length === 0 && (
              <p className="mt-4 text-sm text-muted-foreground">
                {t(
                  "Your travel consultant will share a personalised day-by-day itinerary with your quotation.",
                )}
              </p>
            )}
            <ol className="mt-6 space-y-4">
              {tour.itinerary.map((d) => (
                <Reveal key={d.day}>
                  <li className="relative rounded-2xl border border-border bg-card p-5 ps-16">
                    <span className="absolute top-5 start-5 grid size-8 place-items-center rounded-full brand-gradient text-xs font-bold text-primary-foreground">
                      {d.day}
                    </span>
                    <h3 className="font-semibold">{t(d.title)}</h3>
                    <p className="mt-1 text-sm/relaxed text-muted-foreground">
                      {t(d.description)}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          <section className="mt-12 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">
                {t("Included")}
              </h3>
              <ul className="mt-4 space-y-2">
                {tour.included.map((x) => (
                  <li
                    key={x}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" />{" "}
                    {t(x)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">
                {t("Excluded")}
              </h3>
              <ul className="mt-4 space-y-2">
                {tour.excluded.map((x) => (
                  <li
                    key={x}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <X className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{" "}
                    {t(x)}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-8 grid gap-4 rounded-2xl bg-secondary/60 p-6 sm:grid-cols-2">
            <Detail label="Hotel" value={tour.hotel} />
            <Detail label="Transportation" value={tour.transportation} />
            <Detail label="Flight information" value={tour.flightInfo} />
            <Detail label="Availability" value={tour.availability} />
          </section>

          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold">
              {t("Good to know")}
            </h2>
            <Accordion type="single" collapsible className="mt-4">
              <AccordionItem value="important">
                <AccordionTrigger>
                  {t("Important information")}
                </AccordionTrigger>
                <AccordionContent>
                  <List items={tour.importantInfo} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="terms">
                <AccordionTrigger>{t("Terms & conditions")}</AccordionTrigger>
                <AccordionContent>
                  <List items={tour.terms} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="cancel">
                <AccordionTrigger>{t("Cancellation policy")}</AccordionTrigger>
                <AccordionContent>
                  <List items={tour.cancellationPolicy} />
                </AccordionContent>
              </AccordionItem>
              {tour.faq.map((f, i) => (
                <AccordionItem key={f.question} value={`faq-${i}`}>
                  <AccordionTrigger>{t(f.question)}</AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm/relaxed text-muted-foreground">
                      {t(f.answer)}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>

        <aside id="enquire" className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lift">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              {t("Starting from")}
            </p>
            <p className="mt-1 flex items-end gap-2">
              <span className="font-display text-4xl font-bold tracking-tight text-primary">
                {t(formatPrice(price))}
              </span>
              {tour.discountPrice && (
                <span className="pb-1 text-sm text-muted-foreground line-through">
                  {t(formatPrice(tour.price))}
                </span>
              )}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-accent" />
              {t(" Final inclusions confirmed in your quote")}
            </p>
            <div className="mt-6">
              <EnquiryForm
                compact
                context={`Package enquiry: ${tour.title} (${tour.slug})`}
                submitLabel="Request This Package"
              />
            </div>
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="section-y border-t border-border bg-secondary/25">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
                  {t("Keep exploring")}
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary-deep">
                  {t("More journeys, more possibilities.")}
                </h2>
              </div>
              <Link
                to="/tours"
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary"
              >
                {t("All journeys ")}
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PackageCard key={item.id} pkg={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  const { t } = useLanguage();

  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        {t(label)}
      </p>
      <p className="mt-1 text-sm">
        {t(value || "Confirm with your travel consultant")}
      </p>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  const { t } = useLanguage();

  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i} className="text-sm/relaxed text-muted-foreground">
          • {t(i)}
        </li>
      ))}
    </ul>
  );
}
