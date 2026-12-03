import i18n from "@/i18n";
import { appLocale } from "@/lib/locale";

// Numbers put into a sentence are written the reader's way: 12,500 / 12.500 /
// 12 500, and 0.85 / 0,85. Whole numbers under 10,000 (counts, years) are left
// as they are, and "count" stays a number because it picks the plural form.
function localNumbers(vars: Record<string, unknown>): Record<string, unknown> {
  let out: Record<string, unknown> | null = null;
  for (const [k, v] of Object.entries(vars)) {
    if (k === "count" || typeof v !== "number" || !Number.isFinite(v)) continue;
    if (Number.isInteger(v) && Math.abs(v) < 10000) continue;
    out ??= { ...vars };
    out[k] = new Intl.NumberFormat(appLocale(), { maximumFractionDigits: 2 }).format(v);
  }
  return out ?? vars;
}

// Screen text in plain English: tr("Onboard Organization"),
// tr("{{n}} learners", { n }). The English text is the key; other languages
// come from locales/<code>/ui.json, and anything missing shows in English.
export function tr(text: string, vars?: Record<string, unknown>): string {
  return i18n.t(text, { ns: "ui", keySeparator: false, nsSeparator: false, defaultValue: text, ...(vars ? localNumbers(vars) : vars) }) as string;
}
