import { Languages } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => setLanguage(language === "en" ? "ar" : "en")}
      aria-label={
        language === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"
      }
      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-primary/15 px-3 text-xs font-semibold text-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Languages className="size-3.5" aria-hidden="true" />
      <span
        lang={language === "en" ? "ar" : "en"}
        className={language === "en" ? "font-arabic" : undefined}
      >
        {language === "en" ? "العربية" : "English"}
      </span>
    </button>
  );
}
