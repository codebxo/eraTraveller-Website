import { completePageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const AdminPage = lazy(() =>
  import("@/components/admin/AdminPage").then((m) => ({
    default: m.AdminPage,
  })),
);

export const Route = createFileRoute("/admin")({
  head: () =>
    completePageHead({
      meta: [
        { title: "eraTraveller — Content Studio" },
        { name: "robots", content: "noindex, nofollow" },
      ],
    }),
  component: () => (
    <Suspense fallback={null}>
      <AdminPage />
    </Suspense>
  ),
});
