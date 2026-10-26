import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";
import { hydrate } from "@tanstack/react-query";
import { finishStartupIntro } from "./lib/startup";

const router = getRouter();

async function start() {
  // Keep the generated page readable until the router can replace it. Restore
  // public data first so mounting does not flash empty lists or loading screens.
  const data = document.getElementById("page-data");
  if (data?.textContent) {
    hydrate(router.options.context.queryClient, JSON.parse(data.textContent));
    data.remove();
  }
  await router.load();

  // React owns these tags after startup, including during client navigation.
  document.head
    .querySelectorAll(
      'title, meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]',
    )
    .forEach((tag) => tag.remove());

  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>,
  );
}

void start().catch((error) => {
  console.error("Unable to start the travel website", error);
  finishStartupIntro();
});
