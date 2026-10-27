import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { useQuery } from "@tanstack/react-query";
import { contentService } from "@/services/content";
import { arabic } from "./ar";
const foldedArabic = new Map(
  Object.entries(arabic).map(([key, value]) => [key.toLowerCase(), value]),
);

export type Language = "en" | "ar";
export const LANGUAGE_STORAGE_KEY = "eraTraveller:language";
let preferred: Language | undefined;
const listeners = new Set<() => void>();
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;
function getLanguage(): Language {
  if (typeof window === "undefined") return "en";
  if (!preferred) {
    try {
      preferred =
        localStorage.getItem(LANGUAGE_STORAGE_KEY) === "ar" ? "ar" : "en";
    } catch {
      preferred = "en";
    }
  }
  return preferred;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function arabicDurationCount(value: string, unit: "day" | "night") {
  const count = Number(value);
  if (unit === "night" && count === 0) return "دون مبيت";
  if (count === 1) return unit === "day" ? "يوم واحد" : "ليلة واحدة";
  if (count === 2) return unit === "day" ? "يومان" : "ليلتان";
  return `${value} ${unit === "day" ? (count <= 10 ? "أيام" : "يومًا") : count <= 10 ? "ليالٍ" : "ليلة"}`;
}

export function translateArabic(
  source: string,
  overrides: Record<string, string> = {},
): string {
  const key = source.replace(/\s+/g, " ").trim();
  if (!key) return source;
  if (Object.hasOwn(overrides, key) && !overrides[key]?.trim()) return source;
  let result =
    (Object.hasOwn(overrides, key) ? overrides[key]?.trim() : undefined) ||
    foldedArabic.get(key.toLowerCase());
  if (!result) {
    const duration = key.match(/^(\d+) days?\s*[·/]\s*(\d+) nights?$/i);
    const day = key.match(/^Day (\d+)$/i);
    const count = key.match(
      /^(\d+) (packages?|reviews?|travellers?|travelers?|results?|days?|nights?)$/i,
    );
    const price = key.match(/^SAR\s*([\d,.]+)$/);
    if (duration)
      result = `${arabicDurationCount(duration[1]!, "day")} · ${arabicDurationCount(duration[2]!, "night")}`;
    else if (day) result = `اليوم ${day[1]}`;
    else if (count)
      result = /^days?$/i.test(count[2]!)
        ? arabicDurationCount(count[1]!, "day")
        : /^nights?$/i.test(count[2]!)
          ? arabicDurationCount(count[1]!, "night")
          : `${count[1]} ${arabic[count[2]!.toLowerCase()] || count[2]}`;
    else if (price) result = `${price[1]} ر.س`;
    if (!result) {
      const label = key.match(
        /^(Previous|Next|Explore|Show details for|Back to photo for|Close details for|Enquire about|View image|Open|Show|Loading|Play|Pause) (.+)$/,
      );
      const prefixes: Record<string, string> = {
        Previous: "السابق",
        Next: "التالي",
        Explore: "استكشف",
        "Show details for": "عرض تفاصيل",
        "Back to photo for": "العودة إلى صورة",
        "Close details for": "إغلاق تفاصيل",
        "Enquire about": "استفسر عن",
        "View image": "عرض الصورة",
        Open: "افتح",
        Show: "اعرض",
        Loading: "جارٍ تحميل",
        Play: "تشغيل",
        Pause: "إيقاف",
      };
      const stars = key.match(/^(\d+(?:\.\d+)?) out of 5 stars$/);
      const rating = key.match(/^(\d+) stars?$/);
      const date = key.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
      const months: Record<string, string> = {
        Jan: "يناير",
        Feb: "فبراير",
        Mar: "مارس",
        Apr: "أبريل",
        May: "مايو",
        Jun: "يونيو",
        Jul: "يوليو",
        Aug: "أغسطس",
        Sep: "سبتمبر",
        Oct: "أكتوبر",
        Nov: "نوفمبر",
        Dec: "ديسمبر",
      };
      if (label) {
        const title = label[2]!.replace(/ automatic scrolling$/, "");
        result = `${prefixes[label[1]!]}: ${translateArabic(title, overrides)}${label[2]!.endsWith(" automatic scrolling") ? " — التمرير التلقائي" : ""}`;
      } else if (stars) result = `${stars[1]} من 5 نجوم`;
      else if (rating) result = `${rating[1]} من 5 نجوم`;
      else if (date)
        result = `${date[1]} ${months[date[2]!] || date[2]} ${date[3]}`;
      else if (key.endsWith(" profile"))
        result = `الصورة الشخصية لـ ${key.slice(0, -8)}`;
      else if (key.endsWith(" photo gallery"))
        result = `معرض صور ${translateArabic(key.slice(0, -14), overrides)}`;
      else if (key.includes(", ")) {
        const parts = key.split(", ");
        if (parts.every((part) => overrides[part] || arabic[part]))
          result = parts
            .map((part) => translateArabic(part, overrides))
            .join("، ");
      }
    }
  }
  if (!result) return source;
  return (
    (source.match(/^\s*/)?.[0] || "") +
    result +
    (source.match(/\s*$/)?.[0] || "")
  );
}

type Translation = (source: string | number | null | undefined) => string;
const LanguageContext = createContext({
  language: "en" as Language,
  isRTL: false,
  t: ((value) => String(value ?? "")) as Translation,
  setLanguage: (_language: Language) => {},
});

export function LanguageProvider({
  children,
  admin = false,
}: {
  children: ReactNode;
  admin?: boolean;
}) {
  const selected = useSyncExternalStore(
    subscribe,
    getLanguage,
    () => "en" as Language,
  );
  const language = admin ? "en" : selected;
  const content = useQuery({
    queryKey: ["site-content"],
    queryFn: contentService.published,
    staleTime: 60_000,
    retry: 1,
    enabled: !admin,
  });
  const overrides = content.data?.translations?.ar;
  const t = useCallback<Translation>(
    (source) => {
      const value = String(source ?? "");
      return language === "ar" ? translateArabic(value, overrides) : value;
    },
    [language, overrides],
  );
  const setLanguage = useCallback((next: Language) => {
    preferred = next;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* The switch still works without storage. */
    }
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    listeners.forEach((listener) => listener());
  }, []);
  useBrowserLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.removeAttribute("data-language-pending");
  }, [language]);
  const value = useMemo(
    () => ({ language, isRTL: language === "ar", t, setLanguage }),
    [language, t, setLanguage],
  );
  return (
    <LanguageContext.Provider value={value}>
      <DirectionProvider dir={language === "ar" ? "rtl" : "ltr"}>
        {children}
      </DirectionProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function TranslatedText({ children }: { children: string }) {
  return <>{useLanguage().t(children)}</>;
}
