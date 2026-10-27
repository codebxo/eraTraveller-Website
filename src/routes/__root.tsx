import { useLanguage } from "@/i18n/LanguageProvider";
import {
  absolutePageUrl,
  completePageHead,
  LOGO_PREVIEW_URL,
  serializeJson,
} from "@/lib/seo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { Toaster } from "@/components/ui/sonner";
import { BrandIntro } from "@/components/BrandIntro";
import { finishStartupIntro } from "@/lib/startup";
import { LanguageProvider } from "@/i18n/LanguageProvider";

function NotFoundComponent() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {t("Page not found")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("The page you're looking for doesn't exist or has been moved.")}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="brand-gradient inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-primary-foreground transition hover:brightness-110"
          >
            {t("Go home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useLanguage();

  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {t("This page didn't load")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            "Something went wrong on our end. You can try refreshing or head back home.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="brand-gradient inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-primary-foreground transition hover:brightness-110"
          >
            {t("Try again")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("Go home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () =>
      completePageHead({
        meta: [
          { title: "eraTraveller — Tours, Holidays & Flight Ticketing" },
          {
            name: "description",
            content:
              "Premium tour packages, holiday deals, customised itineraries and flight ticketing for domestic and international travel.",
          },
          { property: "og:site_name", content: "eraTraveller" },
          { property: "og:type", content: "website" },
          {
            property: "og:title",
            content: "eraTraveller — Tours, Holidays & Flight Ticketing",
          },
          {
            property: "og:description",
            content:
              "Discover Saudi Arabia, international holidays, Kerala escapes and memorable day tours with eraTraveller. Personal travel planning from Riyadh.",
          },
          {
            property: "og:image",
            content: "https://www.eratraveller.com/og-image.jpg",
          },
          { property: "og:image:width", content: "1200" },
          { property: "og:image:height", content: "630" },
          {
            property: "og:image:alt",
            content: "eraTraveller logo on a white background",
          },
          { property: "og:locale", content: "en_US" },
          { name: "twitter:card", content: "summary_large_image" },
          {
            name: "twitter:image",
            content: "https://www.eratraveller.com/og-image.jpg",
          },
          { name: "theme-color", content: "#2E0A8C" },
        ],
        links: [{ rel: "icon", type: "image/png", href: "/favicon.png" }],
        scripts: [
          {
            type: "application/ld+json",
            children: serializeJson({
              "@context": "https://schema.org",
              "@type": "TravelAgency",
              "@id": `${absolutePageUrl("/")}#agency`,
              name: "eraTraveller",
              url: absolutePageUrl("/"),
              telephone: "+966-530986685",
              email: "sales@eratraveller.com",
              image: LOGO_PREVIEW_URL,
              logo: LOGO_PREVIEW_URL,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Farzdaq Street, Malaz",
                addressLocality: "Riyadh",
                addressCountry: "SA",
              },
              sameAs: [
                "https://www.instagram.com/eratraveller.sa",
                "https://www.facebook.com/Eratraveller.sa/",
              ],
              description:
                "Tours and travels company offering holiday packages, customised itineraries and flight ticketing.",
            }),
          },
        ],
      }),
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isAdmin = useRouterState({
    select: (state) => state.location.pathname.startsWith("/admin"),
  });
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider admin={isAdmin}>
        <RootLayout />
      </LanguageProvider>
    </QueryClientProvider>
  );
}

function RootLayout() {
  const { t } = useLanguage();
  useEffect(() => {
    document.documentElement.dataset["scrollReady"] = "true";
    return () => {
      delete document.documentElement.dataset["scrollReady"];
    };
  }, []);
  const isAdmin = useRouterState({
    select: (state) => state.location.pathname.startsWith("/admin"),
  });
  const isNotFound = useRouterState({
    select: (state) =>
      state.matches.some(
        (match) => match.status === "notFound" || match.globalNotFound,
      ),
  });
  useEffect(() => {
    if (isAdmin || !document.querySelector(".brand-intro")) {
      finishStartupIntro();
    }
  }, [isAdmin]);

  return (
    <>
      {isNotFound ? (
        <>
          <title>{t("Page not found | eraTraveller")}</title>
          <meta name="robots" content="noindex, follow" />
          <meta
            name="description"
            content="This page could not be found. Explore eraTraveller tours and travel services from the homepage."
          />
        </>
      ) : (
        <HeadContent />
      )}
      {!isAdmin && <BrandIntro />}
      {!isAdmin && <Navbar />}
      <main id="main-content" tabIndex={-1}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <FloatingContact />}
      <Toaster position="top-center" richColors />
    </>
  );
}
