import "server-only";

import { cache, type ReactNode } from "react";

import { DEFAULT_LANG, LANG_META, LANGS, localizePath, type Lang } from "./config";
import { translate } from "./dictionaries";
import { format, rich } from "./format";

/**
 * The language of the page being rendered. Each page (and the [lang] layout)
 * calls setLang() first; server components below read it with getLang(),
 * t() and lp(). React's cache() is scoped to one render, so pages built in
 * parallel never see each other's language.
 */
const current = cache(() => ({ lang: DEFAULT_LANG as Lang }));

export function setLang(lang: Lang) {
  current().lang = lang;
}

export function getLang(): Lang {
  return current().lang;
}

/** Translate an English string for the current page. */
export function t(english: string, vars?: Record<string, string | number>): string {
  return format(translate(getLang(), english), vars);
}

/** Translate a sentence with inline markup: tRich("Call {phone}.", { phone: <a…/> }). */
export function tRich(english: string, nodes: Record<string, ReactNode>): ReactNode {
  return rich(translate(getLang(), english), nodes);
}

/** Path in the current language: lp("/services/") -> "/es/services/". */
export function lp(path: string): string {
  return localizePath(path, getLang());
}

/** Fields that are identifiers, file names or URLs, never shown as text. */
const SKIP = new Set(["slug", "href", "icon", "category", "folder", "file", "related", "src", "id", "value", "url", "audienceKey"]);

/** Deep-translate the text fields of a data object (a service, a town …). */
export function tr<T>(value: T, key?: string): T {
  if (key && SKIP.has(key)) return value;
  if (typeof value === "string") return translate(getLang(), value) as T;
  if (Array.isArray(value)) return value.map((v) => tr(v)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = tr(v, k);
    return out as T;
  }
  return value;
}

/** canonical + hreflang alternates for an English path, in the current language. */
export function alternates(path: string) {
  return {
    canonical: lp(path),
    languages: {
      ...Object.fromEntries(LANGS.map((l) => [LANG_META[l].hreflang, localizePath(path, l)])),
      "x-default": path,
    },
  };
}

export function ogLocale(): string {
  return LANG_META[getLang()].og;
}
