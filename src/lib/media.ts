import { bundledImages } from "@/data/images";

/** Starter content saved by the dev server used source URLs, which do not exist after a build. */
export function resolveMediaUrl(value: string): string {
  const source = value.match(
    /^(?:https?:\/\/[^/]+)?\/src\/assets\/([^/?#]+)(?:[?#].*)?$/,
  );
  const filename = source?.[1];
  return filename && Object.hasOwn(bundledImages, filename)
    ? (bundledImages[filename] ?? value)
    : value;
}

/** Works with both public models and the CMS's JSON drafts without changing uploaded URLs. */
export function resolveMediaReferences<T>(value: T): T {
  if (typeof value === "string") return resolveMediaUrl(value) as T;
  if (Array.isArray(value)) return value.map(resolveMediaReferences) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveMediaReferences(item),
      ]),
    ) as T;
  }
  return value;
}
