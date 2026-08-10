import { siteConfig } from "@/config/site";

export const formatPrice = (value: number) =>
  `${siteConfig.currency} ${value.toLocaleString("en-US")}`;

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
