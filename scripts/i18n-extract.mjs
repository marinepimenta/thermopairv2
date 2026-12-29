#!/usr/bin/env node
/**
 * Lists every English string the site translates, so the dictionaries in
 * src/i18n/dict/*.json can be kept complete.
 *
 *   node scripts/i18n-extract.mjs            # report missing translations
 *   node scripts/i18n-extract.mjs --write    # also write src/i18n/strings.json
 *
 * Always regenerates src/i18n/client-keys.ts (strings used by client components).
 * Static: reads t("…") / tRich("…") calls, text fields of module constants in
 * components and pages, and the copy in src/lib/*.ts. Uses the project's
 * TypeScript (or a global one) to parse the files.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const req = createRequire(path.join(root, "package.json"));
let ts;
try {
  ts = req("typescript");
} catch {
  ts = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js"))("typescript");
}

const SRC = path.join(root, "src");
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p.includes(`${path.sep}components${path.sep}sites`) || e.name === "i18n" || e.name === "[lang]") continue;
      walk(p);
    } else if (/\.(ts|tsx)$/.test(e.name)) files.push(p);
  }
})(SRC);

const NON_TEXT_KEYS = new Set([
  "className", "href", "src", "slug", "icon", "category", "folder", "file", "related", "id", "url", "d",
  "viewBox", "key", "type", "name", "autoComplete", "inputMode", "rel", "target", "sizes", "fill", "stroke",
  "loading", "fetchPriority", "referrerPolicy", "htmlFor", "role", "wpSlug", "author", "quote", "nearby",
  "featured", "image", "date", "modified", "mapUrl", "instagram",
]);

function looksLikeText(s) {
  if (!/[A-Za-z\u00C0-\uFFFF]/.test(s)) return false;
  if (/^(https?:|\/|#|tel:|mailto:|\.\/|@\/)/.test(s)) return false;
  if (/\.(jpe?g|png|svg|webp|css|ts|tsx|json)$/.test(s)) return false;
  if (/^[a-z0-9_.\-/:#@?=&%[\]()!>*,]+$/.test(s)) return false; // slugs, ids, single css classes
  if (!/[A-Z]/.test(s) && /(^|\s)[a-z]+-[a-z0-9[\]-]+(\s|$)/.test(s) && !/[’'.?!,]/.test(s)) return false; // class lists
  return true;
}

const all = new Map(); // text -> Set(files)
const client = new Set();
let ownerOf = () => ""; // set per file: slug of the service/town a lib string belongs to
const add = (s, file, isClient, force = false) => {
  // A literal passed to t() is always a key; elsewhere, guess from its shape.
  if (!force && !looksLikeText(s)) return;
  if (!/[A-Za-z\u00C0-\uFFFF]/.test(s)) return;
  if (!all.has(s)) all.set(s, new Set());
  all.get(s).add(path.relative(root, file) + ownerOf());
  if (isClient) client.add(s);
};

for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  // Blog posts (samples included) stay in English, like the WordPress posts.
  if (["utils.ts", "blog-samples.ts"].includes(path.basename(file))) continue;
  const isClient = /^\s*["']use client["']/.test(code);
  const isLib = file.includes(`${path.sep}lib${path.sep}`);
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

  let currentNode = null;
  ownerOf = () => {
    // For lib data (services, towns): the slug of the nearest object that has one.
    if (!isLib || !currentNode) return "";
    for (let p = currentNode.parent; p; p = p.parent) {
      if (ts.isObjectLiteralExpression(p)) {
        const slug = p.properties.find((pr) => ts.isPropertyAssignment(pr) && pr.name.getText(sf) === "slug");
        if (slug && ts.isStringLiteral(slug.initializer)) return "#" + slug.initializer.text;
      }
    }
    return "";
  };
  const visit = (node, depthInFn) => {
    currentNode = node;
    const isFn = ts.isFunctionLike(node);
    const d = depthInFn + (isFn ? 1 : 0);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const text = node.text;
      const parent = node.parent;
      // t("…") / tRich("…") anywhere.
      if (ts.isCallExpression(parent) && parent.arguments[0] === node) {
        const callee = parent.expression.getText(sf);
        if (/^(t|tRich|tx)$/.test(callee) || /\.(t|tRich)$/.test(callee)) {
          add(text, file, isClient, true);
          return;
        }
      }
      // Skip import paths, type unions, JSX className etc.
      if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent)) return;
      if (ts.isJsxAttribute(parent)) {
        const name = parent.name.getText(sf);
        const tag = parent.parent.parent.tagName?.getText(sf) ?? "";
        if (/^[A-Z]/.test(tag) && ["title", "eyebrow", "lead", "label", "legend", "help", "cta"].includes(name)) add(text, file, isClient);
        return;
      }
      // Default prop values: ClosingCta({ title = "Ready to get started?" }).
      if ((ts.isBindingElement(parent) || ts.isParameter(parent)) && parent.initializer === node) {
        add(text, file, isClient);
        return;
      }
      if (ts.isPropertyAssignment(parent)) {
        const key = parent.name.getText(sf).replace(/["']/g, "");
        // Blog category names are display text; town names stay English.
        const textName = key === "name" && path.basename(file) === "blog.ts";
        if (NON_TEXT_KEYS.has(key) && !textName) return;
        if (parent.initializer !== node) return;
        if (isLib || d === 0 || isClient) add(text, file, isClient);
        return;
      }
      if (ts.isArrayLiteralExpression(parent)) {
        // Arrays of strings: module constants (symptom lists …) and lib data.
        const owner = parent.parent;
        if (ts.isPropertyAssignment(owner) && NON_TEXT_KEYS.has(owner.name.getText(sf))) return;
        if (isLib || d === 0) add(text, file, isClient);
        return;
      }
      if (ts.isVariableDeclaration(parent) && (isLib || d === 0) && /^[A-Z_]+$/.test(parent.name.getText(sf))) {
        add(text, file, isClient);
      }
      return;
    }
    ts.forEachChild(node, (c) => visit(c, d));
  };
  visit(sf, 0);
}

const keys = [...all.keys()].sort();
const clientKeys = [...client].sort();
fs.writeFileSync(
  path.join(SRC, "i18n", "client-keys.ts"),
  `// Generated by scripts/i18n-extract.mjs — the English strings that client\n// components translate with useI18n(). Do not edit by hand.\nexport const CLIENT_KEYS: string[] = ${JSON.stringify(clientKeys, null, 2)};\n`,
);
if (process.argv.includes("--write")) {
  fs.writeFileSync(path.join(SRC, "i18n", "strings.json"), JSON.stringify(keys, null, 2) + "\n");
}
// --map: where each string comes from, for scripts/cms-catalog.mjs.
if (process.argv.includes("--map")) {
  const map = Object.fromEntries(keys.map((k) => [k, [...all.get(k)].sort()]));
  fs.mkdirSync(path.join(root, "cms"), { recursive: true });
  fs.writeFileSync(path.join(root, "cms", "strings-map.json"), JSON.stringify(map, null, 1) + "\n");
}
console.log(`${keys.length} strings (${clientKeys.length} used by client components)`);
for (const l of ["es", "pt", "hi", "zh"]) {
  const dict = JSON.parse(fs.readFileSync(path.join(SRC, "i18n", "dict", `${l}.json`), "utf8"));
  const missing = keys.filter((k) => !dict[k]);
  console.log(`${l}: ${missing.length} missing`);
  if (process.argv.includes("--verbose")) for (const m of missing) console.log(`  ${m}`);
}
