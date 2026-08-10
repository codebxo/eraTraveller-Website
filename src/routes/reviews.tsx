import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { reviewsService } from "@/services/api";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews — What Our Travelers Say | eraTraveller" },
      {
        name: "description",
        content:
          "Read verified reviews from travellers who booked Dubai, Maldives, Turkey and AlUla packages with us — and share your own experience.",
      },
      { property: "og:title", content: "What Our Happy Travelers Say" },
      { property: "og:description", content: "Verified reviews from real eraTraveller departures." },
      { property: "og:url", content: "/reviews" },
    ],
    links: [{ rel: "canonical", href: "/reviews" }],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { data } = useQuery({ queryKey: ["reviews"], queryFn: reviewsService.listApproved });

  return (
    <>
      <PageHeader
        eyebrow="Happy Clients"
        title="What our happy travelers say"
        intro="Every review below was submitted by a traveller and approved by our team before publishing."
      />

      <div className="section-y">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          {(data ?? []).map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 80}>
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, n) => (
                      <Star
                        key={n}
                        className={n < r.rating ? "size-4 fill-accent text-accent" : "size-4 text-muted"}
                      />
                    ))}
                  </div>
                  <p className="mt-3 flex-1 text-sm/relaxed text-muted-foreground">"{r.text}"</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                    {r.profilePhoto ? (
                      <img src={r.profilePhoto} alt={`${r.name} profile`} loading="lazy" className="size-12 shrink-0 rounded-full object-cover ring-2 ring-secondary" />
                    ) : (
                      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">{r.name.charAt(0).toUpperCase()}</div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.destination} • {formatDate(r.travelDate)}</p>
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
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Share Your Experience</h2>
          <p className="mt-3 text-muted-foreground">
            Travelled with us? Tell others how it went. Submitted reviews are held for approval and
            published once our team verifies them.
          </p>
          <div className="mt-8">
            <ReviewForm />
          </div>
        </div>
      </section>
    </>
  );
}
