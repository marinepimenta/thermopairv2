#!/usr/bin/env node
/**
 * Runs before every build (npm "prebuild"). Reads the texts and photos edited
 * in WordPress and writes src/content/wp-content.json, which
 * src/i18n/dictionaries.ts applies on top of the copy in the code.
 *
 * Safety first: if WordPress is not configured, is down, answers with an
 * error or takes too long, the file is written empty and the site is built
 * exactly from the code, as before. The build never fails because of this.
 *
 *   WORDPRESS_API_URL   REST root (…/wp-json or …/?rest_route=), same as the blog
 *   WORDPRESS_AUTH      optional "user:password" (Flywheel privacy mode)
 *   CMS_CONTENT_FILE    optional: read this local JSON instead of WordPress
 *                       (same shape as the WordPress answer), for previews
 *   CMS_WRITE_IMAGES=1  also replace photos in public/ (always on in GitHub Actions)
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(root, "src", "content", "wp-content.json");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "cms", "catalog.json"), "utf8"));
const API = process.env.WORDPRESS_API_URL?.replace(/\/+$/, "");
const AUTH = process.env.WORDPRESS_AUTH?.trim();
const WRITE_IMAGES = process.env.CMS_WRITE_IMAGES === "1" || process.env.GITHUB_ACTIONS === "true";
const MAX_IMAGE = 5 * 1024 * 1024;

const result = { source: "code", fetchedAt: new Date().toISOString(), texts: {}, images: {}, warnings: [] };
const save = () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(result, null, 1) + "\n");
};

function wpUrl(route, query) {
  if (API.includes("rest_route=")) return `${API}${route}${query ? `&${query}` : ""}`;
  return `${API}${route}${query ? `?${query}` : ""}`;
}

async function get(url, asBuffer = false) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const headers = AUTH ? { Authorization: `Basic ${Buffer.from(AUTH).toString("base64")}` } : {};
    const res = await fetch(url, { headers, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return asBuffer ? { buf: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") ?? "" } : res.json();
  } finally {
    clearTimeout(timer);
  }
}

const norm = (s) => s.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").trim();
const vars = (s) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(",");

async function main() {
  let pages;
  if (process.env.CMS_CONTENT_FILE) {
    pages = JSON.parse(fs.readFileSync(process.env.CMS_CONTENT_FILE, "utf8"));
    result.source = `file:${path.basename(process.env.CMS_CONTENT_FILE)}`;
  } else if (API) {
    // By id, so renaming a page in WordPress changes nothing (ids: cms/wp-pages.json).
    const ids = catalog.pages.map((p) => p.id).filter(Boolean).join(",");
    if (!ids) throw new Error("no WordPress page ids in cms/catalog.json");
    pages = await get(wpUrl("/wp/v2/pages", `include=${ids}&_fields=id,slug,acf&acf_format=standard&per_page=20`));
    result.source = "wordpress";
  } else {
    console.log("cms: WORDPRESS_API_URL not set, building from the code only");
    return;
  }

  const acf = Object.assign({}, ...pages.map((p) => (p.acf && typeof p.acf === "object" ? p.acf : {})));
  if (Object.keys(acf).length === 0) result.warnings.push("No fields came back: are the pages published and the field groups set to Show in REST API?");

  for (const [id, english] of Object.entries(catalog.texts)) {
    const value = acf[id];
    if (typeof value !== "string" || !norm(value)) continue;
    const original = english.split("||")[0];
    if (norm(value) === norm(original)) continue;
    // A placeholder like {phone} that goes missing would print the raw token or drop the phone number.
    if (vars(value) !== vars(original)) {
      result.warnings.push(`Kept the code's text for "${original.slice(0, 60)}": the edit must keep ${vars(original) || "no {placeholders}"}`);
      continue;
    }
    result.texts[english] = norm(value);
  }

  for (const [id, rel] of Object.entries(catalog.images)) {
    let value = acf[id];
    if (value && typeof value === "object") value = value.url;
    if (typeof value !== "string" || !/^https:\/\//.test(value)) continue;
    result.images[rel] = value;
    if (!WRITE_IMAGES) continue;
    try {
      const { buf, type } = await get(value, true);
      if (!/^image\/jpe?g/.test(type) || buf.length > MAX_IMAGE) throw new Error(`not a JPG under 5 MB (${type}, ${buf.length} bytes)`);
      fs.writeFileSync(path.join(root, "public", rel), buf);
    } catch (e) {
      delete result.images[rel];
      result.warnings.push(`Kept the current photo ${rel}: ${e.message}`);
    }
  }
}

/** Edited texts with no translation yet: the other languages keep today's translation until one is added. */
function untranslated() {
  for (const lang of ["es", "pt", "hi", "zh"]) {
    const dict = JSON.parse(fs.readFileSync(path.join(root, "src", "i18n", "dict", `${lang}.json`), "utf8"));
    const missing = Object.values(result.texts).filter((t) => !dict[t]);
    if (missing.length) result.warnings.push(`${lang}: ${missing.length} edited text(s) still need a translation (old translation shown)`);
  }
}

try {
  await main();
  untranslated();
} catch (e) {
  result.texts = {};
  result.images = {};
  result.source = "code";
  result.warnings.push(`WordPress could not be read, built from the code: ${e.message}`);
}
save();
console.log(`cms: ${Object.keys(result.texts).length} edited texts, ${Object.keys(result.images).length} photos from ${result.source}`);
for (const w of result.warnings) console.log(`cms warning: ${w}`);
