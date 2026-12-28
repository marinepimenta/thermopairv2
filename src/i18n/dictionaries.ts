import "server-only";

import type { Lang } from "./config";
import es from "./dict/es.json";
import hi from "./dict/hi.json";
import pt from "./dict/pt.json";
import zh from "./dict/zh.json";

const DICTS: Record<Exclude<Lang, "en">, Record<string, string>> = { es, pt, hi, zh };

/** English text in, translated text out; English when there is no translation yet. */
export function translate(lang: Lang, english: string): string {
  if (lang === "en") return english;
  const hit = DICTS[lang][english];
  return hit && hit.trim() ? hit : english;
}
