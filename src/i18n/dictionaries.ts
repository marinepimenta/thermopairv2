import "server-only";

import fs from "node:fs";

import type { Lang } from "./config";
import es from "./dict/es.json";
import hi from "./dict/hi.json";
import pt from "./dict/pt.json";
import zh from "./dict/zh.json";

const DICTS: Record<Exclude<Lang, "en">, Record<string, string>> = { es, pt, hi, zh };

/**
 * English text in, translated text out; English when there is no translation yet.
 * A key may carry a context after "||" when the same English word needs two
 * translations ("Home" the page vs "Home||property" the form choice); the
 * context is never shown.
 */
export function translate(lang: Lang, english: string): string {
  const hit = lang === "en" ? undefined : DICTS[lang][english];
  if (!hit && lang !== "en" && process.env.I18N_RECORD) record(english);
  return hit && hit.trim() ? hit : stripContext(english);
}

export function stripContext(english: string): string {
  const i = english.indexOf("||");
  return i === -1 ? english : english.slice(0, i);
}

/** I18N_RECORD=missing.txt next build: lists every English string a page asked for that has no translation. */
function record(english: string) {
  try {
    fs.appendFileSync(process.env.I18N_RECORD as string, JSON.stringify(english) + "\n");
  } catch {
    /* recording is best-effort */
  }
}
