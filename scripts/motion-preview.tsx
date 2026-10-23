// Browser verification fixture. This file is not a production route or entry.
import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { getRouter } from "../src/router";
import { defaultSiteContent } from "../src/config/content";
import { packages, destinations, gallery, reviews } from "../src/data/mock";
import { img } from "../src/data/images";
import {
  packagesService,
  destinationsService,
  galleryService,
  reviewsService,
} from "../src/services/api";
import { contentService } from "../src/services/content";
import { toast } from "sonner";
import "../src/styles.css";

const images = [img.europe, img.maldives, img.turkey, img.dubai];
const originalPhotos = window.location.pathname.endsWith(
  "/scripts/motion-preview.html",
);
const previewImage = (source: string | undefined, index: number) =>
  source && (originalPhotos || !/^https?:/.test(source))
    ? source
    : images[index % images.length]!;
const fixturePackages = packages.map((pkg, index) => ({
  ...pkg,
  published: true,
  images: [previewImage(pkg.images[0], index)],
}));
// Detail-page loaders also stay inside the fixture, without contacting Supabase.
packagesService.list = async () => fixturePackages;
packagesService.bySlug = async (slug) =>
  fixturePackages.find((pkg) => pkg.slug === slug);
const content = structuredClone(defaultSiteContent);
content.about.image = img.parallax;
content.services = content.services.map((service, index) => ({
  ...service,
  image: previewImage(service.image, index),
}));
const fixtureDestinations = destinations.map((row, index) => ({
  ...row,
  image: previewImage(row.image, index),
}));
const fixtureGallery = gallery.map((row, index) => ({
  ...row,
  image: previewImage(row.image, index),
}));
const fixtureReviews = reviews.map((row) => ({ ...row, profilePhoto: "" }));
contentService.published = async () => content;
destinationsService.list = async () => fixtureDestinations;
galleryService.list = async () => fixtureGallery;
reviewsService.listApproved = async () => fixtureReviews;
// Keep the local sample preview read-only if someone tries its public forms.
document.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    toast.info(
      "This is a sample preview. Open the main website to send an enquiry.",
    );
  },
  true,
);
document.addEventListener(
  "change",
  (event) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.type === "file"
    ) {
      event.stopImmediatePropagation();
      event.target.value = "";
      toast.info("File uploads are disabled in this sample preview.");
    }
  },
  true,
);
const router = getRouter();
router.update({ history: createMemoryHistory({ initialEntries: ["/"] }) });
const queryClient = router.options.context.queryClient;
queryClient.setDefaultOptions({
  queries: { staleTime: Infinity, retry: false },
});
queryClient.setQueryData(["site-content"], content);
queryClient.setQueryData(["packages"], fixturePackages);
queryClient.setQueryData(["destinations"], fixtureDestinations);
queryClient.setQueryData(["gallery"], fixtureGallery);
queryClient.setQueryData(["reviews"], fixtureReviews);
await router.load();
export function PreviewAnchor() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() =>
      document
        .getElementById(id)
        ?.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
    <PreviewAnchor />
  </React.StrictMode>,
);
