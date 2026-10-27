import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { reviewsService } from "@/services/api";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/reviews")({
  head: () =>
    completePageHead({
      meta: [
        { title: "Traveller Stories & Reviews | eraTraveller" },
        {
          name: "description",
          content:
            "Read experiences shared by eraTraveller guests and tell us about your own journey.",
        },
        { property: "og:title", content: "What Our Happy Travelers Say" },
        {
          property: "og:description",
          content: "Experiences shared by eraTraveller travellers.",
        },
        { property: "og:url", content: "https://www.eratraveller.com/reviews" },
      ],
      links: [
        { rel: "canonical", href: "https://www.eratraveller.com/reviews" },
      ],
    }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { t } = useLanguage();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["reviews"],
    queryFn: reviewsService.listApproved,
  });

  return (
    <>
      <PageHeader
        eyebrow="Traveller stories"
        title={t("The best stories are yours.")}
        intro="The little details, the unexpected moments, the places that stay with you. Read experiences shared by our travellers."
      />

      <div className="section-y">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-3xl bg-secondary"
              />
            ))}
          {isError && (
            <div className="col-span-full rounded-3xl border border-border p-10 text-center">
              <p className="text-muted-foreground">
                {t("Traveller stories couldn't load at the moment.")}
              </p>
              <button
                onClick={() => refetch()}
                className="mt-4 text-sm font-semibold text-accent"
              >
                {t("Try again")}
              </button>
            </div>
          )}
          {!isLoading && !isError && !data?.length && (
            <div className="col-span-full rounded-3xl border border-dashed border-border bg-secondary/25 px-6 py-12 text-center">
              <Star className="mx-auto size-8 text-accent" />
              <h2 className="mt-4 font-display text-xl font-bold text-primary">
                {t("Every journey has a story")}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(
                  "Travelled with us? We'd love to hear about your experience.",
                )}
              </p>
              <a
                href="#share"
                className="brand-gradient mt-5 inline-flex rounded-full px-5 py-2.5 text-xs font-semibold text-primary-foreground"
              >
                {t("Share your story")}
              </a>
            </div>
          )}
          {(data ?? []).map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 80}>
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card transition duration-500 hover:-translate-y-1 hover:shadow-soft">
                <div className="flex flex-1 flex-col p-6">
                  {r.featured && (
                    <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                      <Star className="size-3 fill-accent text-accent" />
                      {t("Featured story")}
                    </span>
                  )}
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, n) => (
                      <Star
                        key={n}
                        className={
                          n < r.rating
                            ? "size-4 fill-accent text-accent"
                            : "size-4 text-muted"
                        }
                      />
                    ))}
                  </div>
                  <p className="mt-3 flex-1 text-sm/relaxed text-muted-foreground">
                    "{t(r.text)}"
                  </p>
                  <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                    {r.profilePhoto ? (
                      <img
                        src={r.profilePhoto}
                        alt={t(`${r.name} profile`)}
                        loading="lazy"
                        className="size-12 shrink-0 rounded-full object-cover ring-2 ring-secondary"
                      />
                    ) : (
                      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">
                        {t(r.name.charAt(0).toUpperCase())}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">{t(r.name)}</p>
                      <p className="text-xs text-muted-foreground">
                        {t(r.destination)} • {t(formatDate(r.travelDate))}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <section id="share" className="section-y bg-secondary/40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
            {t("Share Your Experience")}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {t(
              "Travelled with us? Tell others how it went. Submitted reviews are held for approval and published once our team verifies them.",
            )}
          </p>
          <div className="mt-8">
            <ReviewForm />
          </div>
        </div>
      </section>
    </>
  );
}
