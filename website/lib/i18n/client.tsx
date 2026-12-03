"use client";
// The current language's words for client components; the server layout
// passes in only that language's dictionary.
import { createContext, useContext, useMemo } from "react";
import { makeT, type Dict, type Lang, type TFn } from "./languages";

const Ctx = createContext<{ lang: Lang; t: TFn }>({ lang: "en", t: (s) => s });

export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(dict) }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx).t;
export const useLang = () => useContext(Ctx).lang;
