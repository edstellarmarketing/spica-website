// The visitor's language on the server: the language cookie, else the
// browser's preferred language, else English.
import { cookies, headers } from "next/headers";
import { isLang, LANG_COOKIE, makeT, type Dict, type Lang } from "./languages";

const loaders: Record<Exclude<Lang, "en">, () => Promise<{ default: Dict }>> = {
  es: () => import("./locales/es.json"),
  pt: () => import("./locales/pt.json"),
  fr: () => import("./locales/fr.json"),
  de: () => import("./locales/de.json"),
  it: () => import("./locales/it.json"),
  nl: () => import("./locales/nl.json"),
  pl: () => import("./locales/pl.json"),
  da: () => import("./locales/da.json"),
  nb: () => import("./locales/nb.json"),
  sv: () => import("./locales/sv.json"),
  fi: () => import("./locales/fi.json"),
  hi: () => import("./locales/hi.json"),
  te: () => import("./locales/te.json"),
  ja: () => import("./locales/ja.json"),
  zh: () => import("./locales/zh.json"),
  vi: () => import("./locales/vi.json"),
  ar: () => import("./locales/ar.json"),
};

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(c)) return c;
  const accept = (await headers()).get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const code = part.trim().split(";")[0].toLowerCase();
    const base = code === "no" || code.startsWith("nn") ? "nb" : code.split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

export async function getDict(lang?: Lang): Promise<Dict> {
  const l = lang ?? (await getLang());
  return l === "en" ? {} : (await loaders[l]()).default;
}

export async function getT() {
  return makeT(await getDict());
}
