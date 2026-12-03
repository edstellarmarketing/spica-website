"use client";
// Language menu for the website: saves the choice in a cookie for a year and
// reloads the page in that language.
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { LANG_COOKIE, LANGUAGES } from "@/lib/i18n/languages";
import { useLang, useT } from "@/lib/i18n/client";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const router = useRouter();
  return (
    <label className={`lang-switch ${className}`}>
      <Globe size={16} aria-hidden="true" />
      <span className="sr-only">{t("Language")}</span>
      <select
        value={lang}
        onChange={(e) => {
          document.cookie = `${LANG_COOKIE}=${e.target.value}; path=/; max-age=31536000; samesite=lax`;
          router.refresh();
        }}
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
