"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import { DEFAULT_LANG, localizePath, type Lang } from "./config";
import { format, rich } from "./format";

type Ctx = { lang: Lang; strings: Record<string, string> };

const LangContext = createContext<Ctx>({ lang: DEFAULT_LANG, strings: {} });

/**
 * Client components (header, forms, reviews carousel) get only the strings
 * they use, picked on the server by PageShell, so a page never ships the
 * whole dictionary to the browser.
 */
export function LangProvider({ lang, strings, children }: Ctx & { children: ReactNode }) {
  const value = useMemo(() => ({ lang, strings }), [lang, strings]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const { lang, strings } = useContext(LangContext);
  return useMemo(() => {
    const tx = (english: string) => strings[english] ?? english.split("||")[0];
    return {
      lang,
      t: (english: string, vars?: Record<string, string | number>) => format(tx(english), vars),
      tRich: (english: string, nodes: Record<string, ReactNode>) => rich(tx(english), nodes),
      lp: (path: string) => localizePath(path, lang),
    };
  }, [lang, strings]);
}
