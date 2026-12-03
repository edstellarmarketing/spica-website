import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Globe, Pencil, X } from "lucide-react";
import { AuthContext, saveLanguagePreference } from "@/hooks/useAuth";
import { LANGUAGES, changeAppLanguage } from "@/i18n";

import { tr } from "@/i18n/tr";
// `compact`: on phones only the globe shows; tapping it opens the list.
// `editable`: a larger control with a pencil, for the Profile settings card.
export function LanguageSwitcher({ compact, editable }: { compact?: boolean; editable?: boolean } = {}) {
  const { i18n } = useTranslation();
  // Optional context: this also renders on logged-out pages.
  const auth = useContext(AuthContext);
  const current = i18n.language?.split("-")[0] ?? "en";

  // Save first: switching language reloads the page.
  async function choose(code: string) {
    if (auth?.user) await saveLanguagePreference(code).catch(() => {});
    await changeAppLanguage(code);
  }

  if (editable) return <LanguagePicker current={current} choose={choose} />;

  return (
    <label className={`relative inline-flex items-center gap-1.5 text-xs text-muted ${compact ? "max-sm:p-1.5" : ""}`}>
      <Globe size={14} className={`shrink-0 ${compact ? "max-sm:h-[22px] max-sm:w-[22px]" : ""}`} />
      <span className="sr-only">{tr("Language")}</span>
      <select
        value={current}
        onChange={(e) => choose(e.target.value)}
        className={`appearance-none bg-transparent pe-1 text-xs font-medium text-ink hover:text-navy focus:outline-none cursor-pointer ${
          compact ? "max-sm:absolute max-sm:inset-0 max-sm:w-full max-sm:opacity-0" : ""
        }`}
      >
        {LANGUAGES.map(({ code, label }) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

// English names shown under each language's own name, so everyone can find theirs.
const ENGLISH_NAME: Record<string, string> = {
  en: "English", es: "Spanish", pt: "Portuguese", fr: "French", de: "German", it: "Italian", nl: "Dutch", pl: "Polish", da: "Danish",
  nb: "Norwegian", sv: "Swedish", fi: "Finnish", hi: "Hindi", te: "Telugu", ja: "Japanese", zh: "Chinese", vi: "Vietnamese", ar: "Arabic",
};

// Profile > Settings: the current language with a pencil; a click opens every
// available language to choose from.
function LanguagePicker({ current, choose }: { current: string; choose: (code: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // Bring the whole list into view when it opens.
  useEffect(() => {
    if (open) list.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const label = LANGUAGES.find((l) => l.code === current)?.label ?? "English";
  return (
    <div ref={box} className="flex flex-col gap-3">
      <div className="inline-flex w-fit items-center gap-2 rounded-input border border-rule ps-3 pe-1 py-1 text-sm font-medium text-ink">
        <Globe size={16} className="shrink-0 text-muted" />
        {label}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={tr("Change language")}
          title={tr("Change language")}
          className="h-8 w-8 rounded-full flex items-center justify-center text-muted hover:text-navy hover:bg-paper-warm cursor-pointer"
        >
          <Pencil size={14} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div ref={list} className="flex flex-col gap-2 scroll-mb-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">{tr("Choose a language")}</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1 rounded-pill border border-rule px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink hover:border-rule-strong cursor-pointer"
          >
            <X size={13} aria-hidden="true" />
            {tr("Close")}
          </button>
        </div>
        <div role="listbox" aria-label={tr("Languages")} className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {LANGUAGES.map(({ code, label: name }) => {
            const selected = code === current;
            return (
              <button
                key={code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setOpen(false);
                  if (!selected) void choose(code);
                }}
                className={`flex items-center justify-between gap-2 rounded-input border px-3 py-2 text-start cursor-pointer ${
                  selected ? "border-accent bg-accent/10" : "border-rule hover:border-rule-strong hover:bg-paper-warm/60"
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink truncate">{name}</span>
                  {ENGLISH_NAME[code] && ENGLISH_NAME[code] !== name && <span className="block text-xs text-muted truncate">{ENGLISH_NAME[code]}</span>}
                </span>
                {selected && <Check size={15} className="shrink-0 text-accent" />}
              </button>
            );
          })}
        </div>
        </div>
      )}
    </div>
  );
}
