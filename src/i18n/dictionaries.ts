import "server-only";

import fs from "node:fs";
import path from "node:path";

import type { Lang } from "./config";
import es from "./dict/es.json";
import hi from "./dict/hi.json";
import pt from "./dict/pt.json";
import zh from "./dict/zh.json";

const DICTS: Record<Exclude<Lang, "en">, Record<string, string>> = { es, pt, hi, zh };

/**
 * Texts edited in WordPress (English), keyed by the English text in the code.
 * Written before each build by scripts/cms-pull.mjs; empty or missing means
 * "use the code", so the site never depends on WordPress being up.
 */
function loadCms(): Record<string, string> {
  try {
    const file = path.join(process.cwd(), "src", "content", "wp-content.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as { texts?: Record<string, string> };
    return data.texts ?? {};
  } catch {
    return {};
  }
}
const CMS = loadCms();

/**
 * English text in, translated text out; English when there is no translation yet.
 * A key may carry a context after "||" when the same English word needs two
 * translations ("Home" the page vs "Home||property" the form choice); the
 * context is never shown.
 */
export function translate(lang: Lang, english: string): string {
  const edited = CMS[english];
  if (edited !== undefined) {
    if (lang === "en") return edited;
    // Edited in WordPress: use its translation once someone adds it to the
    // dictionary; until then keep today's translation of the old text, so the
    // page stays fully in that language (cms-pull lists what to translate).
    const fresh = DICTS[lang][edited];
    if (!fresh && process.env.I18N_RECORD) record(edited);
    const hit = fresh?.trim() ? fresh : DICTS[lang][english];
    return hit && hit.trim() ? hit : edited;
  }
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
