// The website's languages: the Spica app's 16 plus Portuguese and Arabic. Spica's tests are in
// English; only the website's text is translated.
export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "pt", label: "Português" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "nl", label: "Nederlands" },
  { code: "pl", label: "Polski" },
  { code: "da", label: "Dansk" },
  { code: "nb", label: "Norsk" },
  { code: "sv", label: "Svenska" },
  { code: "fi", label: "Suomi" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文（简体）" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "ar", label: "العربية" },
] as const;
export type Lang = (typeof LANGUAGES)[number]["code"];
/** Languages written right to left. */
export const RTL_LANGS: readonly string[] = ["ar"];
export const isRtl = (lang: string) => RTL_LANGS.includes(lang);
export const LANG_COOKIE = "spica_lang";
export const isLang = (x: unknown): x is Lang => typeof x === "string" && LANGUAGES.some((l) => l.code === x);

export type Dict = Record<string, string>;
export type TFn = (text: string, vars?: Record<string, string | number>) => string;

// English text is the key; a missing translation shows the English.
export function makeT(dict: Dict): TFn {
  return (text, vars) => {
    const s = dict[text] ?? text;
    return vars ? s.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => String(vars[k] ?? "")) : s;
  };
}

// Translates a value from page data (a label, a note) when it is a string;
// anything else is shown as it is.
export function tx<T>(t: TFn, value: T): T | string {
  return typeof value === "string" ? t(value) : value;
}
