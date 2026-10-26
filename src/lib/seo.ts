import { siteConfig } from "@/config/site";

const configuredUrl = new URL(
  import.meta.env["VITE_SITE_URL"] || "https://www.eratraveller.com",
);
if (!["http:", "https:"].includes(configuredUrl.protocol)) {
  throw new Error("VITE_SITE_URL must be an HTTP or HTTPS website URL.");
}
export const SITE_URL = configuredUrl.origin;
export const LOGO_PREVIEW_URL = `${SITE_URL}/og-image.jpg`;

export function absolutePageUrl(path: string) {
  const pathname = new URL(path, SITE_URL).pathname.replace(/\/+$/, "") || "/";
  return `${SITE_URL}${pathname}`;
}

/** Safe inside JSON-LD and application/json script elements, including CMS text. */
export function serializeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

type PageHead = {
  meta: Array<{
    title?: string;
    name?: string;
    property?: string;
    content?: string;
    charSet?: string;
  }>;
  links?: Array<{ rel: string; href: string; type?: string }>;
  scripts?: Array<{ type: string; children: string }>;
};

/** One consistent set of metadata for both generated HTML and client navigation. */
export function completePageHead(head: PageHead) {
  const title = head.meta.find((meta) => meta.title)?.title || siteConfig.name;
  const description =
    head.meta.find((meta) => meta.name === "description")?.content ||
    siteConfig.description;
  const canonical = head.links?.find((link) => link.rel === "canonical")?.href;
  const url = canonical ? absolutePageUrl(canonical) : undefined;
  const links = head.links?.map((link) =>
    link.rel === "canonical" ? { ...link, href: url! } : link,
  );
  const meta = head.meta.filter(
    (entry) =>
      !entry.property?.startsWith("og:") && !entry.name?.startsWith("twitter:"),
  );
  meta.push(
    { property: "og:site_name", content: siteConfig.name },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: LOGO_PREVIEW_URL },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    {
      property: "og:image:alt",
      content: "eraTraveller logo on a white background",
    },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: LOGO_PREVIEW_URL },
    {
      name: "twitter:image:alt",
      content: "eraTraveller logo on a white background",
    },
  );
  if (url) meta.push({ property: "og:url", content: url });
  return {
    ...head,
    meta,
    ...(links ? { links } : {}),
  };
}
