#!/usr/bin/env node
/**
 * Builds the list of texts and photos that can be edited in WordPress.
 *
 *   node scripts/i18n-extract.mjs --map     # where each English string lives
 *   node scripts/cms-catalog.mjs [--pages cms/wp-pages.json]
 *
 * Writes:
 *   cms/catalog.json           id -> English text / photo path (read by cms-pull.mjs)
 *   cms/scf-field-groups.json  field groups to import in WordPress
 *                              (Secure Custom Fields > Tools > Import)
 *
 * Each text becomes one field, pre-filled with today's English copy and
 * grouped by page and section. A field's id is a hash of its English text,
 * so it stays the same as long as that text is not changed in the code.
 * Kept in the code on purpose (not in WordPress): forms, reviews, privacy
 * policy, blog chrome, breadcrumbs, language switcher.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const map = JSON.parse(fs.readFileSync(path.join(root, "cms", "strings-map.json"), "utf8"));
const pagesArg = process.argv.indexOf("--pages");
const pagesFile = pagesArg > -1 ? process.argv[pagesArg + 1] : path.join(root, "cms", "wp-pages.json");
const pageIds = fs.existsSync(pagesFile) ? JSON.parse(fs.readFileSync(pagesFile, "utf8")) : {};

const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 10);

/** WordPress pages that hold the fields, in priority order. */
const PAGES = [
  { slug: "site-inicio", title: "Site · Página inicial" },
  { slug: "site-servicos", title: "Site · Serviços" },
  { slug: "site-area-atendida", title: "Site · Área atendida" },
  { slug: "site-trabalhe-conosco", title: "Site · Trabalhe conosco" },
  { slug: "site-geral", title: "Site · Topo, rodapé e geral" },
  { slug: "site-fotos", title: "Site · Fotos" },
];

/** Source file -> [page slug, tab label]. Files not listed stay in the code. */
const SECTIONS = {
  "src/app/page.tsx": ["site-inicio", "Título e descrição da página"],
  "src/components/thermopair/Hero.tsx": ["site-inicio", "Topo (destaque)"],
  "src/components/thermopair/PathChooser.tsx": ["site-inicio", "Casa ou empresa"],
  "src/components/thermopair/Services.tsx": ["site-inicio", "Serviços (resumo)"],
  "src/components/thermopair/HowWeWork.tsx": ["site-inicio", "Como trabalhamos"],
  "src/components/thermopair/About.tsx": ["site-inicio", "Sobre a Thermopair"],
  "src/components/thermopair/Refrigeration.tsx": ["site-inicio", "Refrigeração comercial"],
  "src/components/thermopair/RecentWork.tsx": ["site-inicio", "Trabalhos recentes"],
  "src/components/thermopair/ServiceArea.tsx": ["site-inicio", "Área atendida (resumo)"],
  "src/components/thermopair/Faq.tsx": ["site-inicio", "Perguntas frequentes"],
  "src/app/services/page.tsx": ["site-servicos", "Página de serviços"],
  "src/app/services/[slug]/page.tsx": ["site-servicos", "Modelo da página de cada serviço"],
  "src/components/thermopair/ServiceDetail.tsx": ["site-servicos", "Modelo da página de cada serviço"],
  "src/components/thermopair/ServiceCard.tsx": ["site-servicos", "Página de serviços"],
  "src/lib/services.ts": ["site-servicos", "Categorias de serviço"],
  "src/app/service-area/page.tsx": ["site-area-atendida", "Página de área atendida"],
  "src/app/service-area/[town]/page.tsx": ["site-area-atendida", "Modelo da página de cada cidade"],
  "src/components/thermopair/AreaDetail.tsx": ["site-area-atendida", "Modelo da página de cada cidade"],
  "src/lib/areas.ts": ["site-area-atendida", "Textos gerais das cidades"],
  "src/app/join-our-team/page.tsx": ["site-trabalhe-conosco", "Página Trabalhe conosco"],
  "src/components/thermopair/SiteHeader.tsx": ["site-geral", "Topo do site (menu)"],
  "src/components/thermopair/SiteFooter.tsx": ["site-geral", "Rodapé"],
  "src/app/layout.tsx": ["site-geral", "Título e descrição padrão"],
  "src/lib/site.ts": ["site-geral", "Dados da empresa"],
  "src/components/thermopair/PageShell.tsx": ["site-geral", "Título e descrição padrão"],
};

/** Readable tab names for each service and town (from the code's own titles). */
function titlesFrom(file, key) {
  const code = fs.readFileSync(path.join(root, file), "utf8");
  const out = {};
  const re = new RegExp(`slug:\\s*"([^"]+)",[\\s\\S]*?${key}:\\s*"([^"]+)"`, "g");
  for (const m of code.matchAll(re)) out[m[1]] ??= m[2];
  return out;
}
const serviceTitles = titlesFrom("src/lib/services.ts", "title");
const townTitles = titlesFrom("src/lib/areas.ts", "name");

const order = (f) => Object.keys(SECTIONS).indexOf(f);
const catalog = { texts: {}, images: {} };
const tabs = new Map(); // page -> Map(tab -> fields)
const tabRank = new Map(); // page|tab -> sort order (section order, then service/town order)
const addField = (page, tab, field, rank = 0) => {
  const k = `${page}|${tab}`;
  tabRank.set(k, Math.min(tabRank.get(k) ?? Infinity, rank));
  if (!tabs.has(page)) tabs.set(page, new Map());
  const t = tabs.get(page);
  if (!t.has(tab)) t.set(tab, []);
  t.get(tab).push(field);
};

const strip = (s) => s.split("||")[0];
for (const [english, where] of Object.entries(map)) {
  const places = where.filter((w) => SECTIONS[w.split("#")[0]]).sort((a, b) => order(a.split("#")[0]) - order(b.split("#")[0]));
  if (places.length === 0) continue;
  const [file, owner] = places[0].split("#");
  let [page, tab] = SECTIONS[file];
  const ownerList = file === "src/lib/services.ts" ? Object.keys(serviceTitles) : Object.keys(townTitles);
  const rank = order(file) * 100 + (owner ? 1 + ownerList.indexOf(owner) : 0);
  if (owner && file === "src/lib/services.ts") tab = `Serviço: ${serviceTitles[owner] ?? owner}`;
  if (owner && file === "src/lib/areas.ts") tab = `Cidade: ${townTitles[owner] ?? owner}`;
  const id = `t_${hash(english)}`;
  catalog.texts[id] = english;
  const text = strip(english);
  const notes = [];
  const vars = text.match(/\{\w+\}/g);
  if (vars) notes.push(`Mantenha ${[...new Set(vars)].join(", ")} exatamente assim: o site troca pelo valor certo.`);
  const pages = new Set(where.map((w) => w.split("#")[0]));
  if (pages.size > 1) notes.push("Este texto aparece em mais de um lugar do site, e a mudança vale para todos.");
  notes.push("Escreva em inglês. Deixe vazio para voltar ao texto original.");
  addField(page, tab, {
    key: `field_${id}`,
    label: text.length > 80 ? `${text.slice(0, 77)}…` : text,
    name: id,
    type: text.length > 90 || text.includes("\n") ? "textarea" : "text",
    instructions: notes.join(" "),
    default_value: text,
    ...(text.length > 90 ? { rows: 3, new_lines: "" } : {}),
  }, rank);
}

// Photos: every .jpg in public/ that the code points to.
const src = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(e.name)) src.push(fs.readFileSync(p, "utf8"));
  }
})(path.join(root, "src"));
const code = src.join("\n");
const jpgs = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.jpe?g$/i.test(e.name)) jpgs.push(path.relative(path.join(root, "public"), p));
  }
})(path.join(root, "public"));
for (const rel of jpgs.sort()) {
  const name = path.basename(rel);
  if (!code.includes(name)) continue;
  const id = `img_${hash(rel)}`;
  catalog.images[id] = rel;
  const folder = rel.includes("/owner/") ? "Fotos do Wanderson" : rel.includes("/work/") ? "Trabalhos" : rel.includes("og-default") ? "Compartilhamento" : "Fotos de apoio";
  addField("site-fotos", folder, {
    key: `field_${id}`,
    label: name,
    name: id,
    type: "image",
    instructions:
      "Escolha uma foto JPG para substituir esta. Use de preferência o mesmo formato (horizontal ou vertical). Deixe vazio para manter a foto atual." +
      (rel.includes("og-default") ? " É a imagem que aparece quando alguém compartilha o link do site." : ""),
    return_format: "url",
    preview_size: "medium",
    library: "all",
    mime_types: "jpg,jpeg",
    max_size: 5,
  }, ["Fotos do Wanderson", "Trabalhos", "Fotos de apoio", "Compartilhamento"].indexOf(folder));
}

const groups = PAGES.filter((p) => tabs.has(p.slug)).map((p, i) => {
  const fields = [];
  const sorted = [...tabs.get(p.slug)].sort((a, b) => tabRank.get(`${p.slug}|${a[0]}`) - tabRank.get(`${p.slug}|${b[0]}`));
  for (const [tab, list] of sorted) {
    fields.push({ key: `field_tab_${hash(p.slug + tab)}`, label: tab, name: "", type: "tab", placement: "top", endpoint: 0 });
    fields.push(...list);
  }
  return {
    key: `group_thermopair_${p.slug.replace(/-/g, "_")}`,
    title: p.title,
    fields,
    location: [[{ param: "page", operator: "==", value: String(pageIds[p.slug] ?? `PAGE_ID:${p.slug}`) }]],
    menu_order: i,
    position: "acf_after_title",
    style: "seamless",
    label_placement: "top",
    instruction_placement: "field",
    hide_on_screen: ["the_content", "excerpt", "discussion", "comments", "author", "format", "featured_image", "categories", "tags", "send-trackbacks"],
    active: true,
    show_in_rest: 1,
    description: "Conteúdo do site da Thermopair. Gerado por scripts/cms-catalog.mjs; não edite os campos aqui, só os valores nas páginas.",
  };
});

fs.writeFileSync(path.join(root, "cms", "catalog.json"), JSON.stringify({ pages: PAGES.map((p) => ({ ...p, id: pageIds[p.slug] ?? null })), ...catalog }, null, 1) + "\n");
fs.writeFileSync(path.join(root, "cms", "scf-field-groups.json"), JSON.stringify(groups, null, 1) + "\n");
const count = (s) => [...(tabs.get(s)?.values() ?? [])].reduce((n, l) => n + l.length, 0);
console.log(`${Object.keys(catalog.texts).length} texts, ${Object.keys(catalog.images).length} photos`);
for (const p of PAGES) console.log(`  ${p.title}: ${count(p.slug)} fields in ${tabs.get(p.slug)?.size ?? 0} tabs`);
