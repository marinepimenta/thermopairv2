/**
 * Blog data layer.
 *
 * Posts are written in WordPress (hosted on Flywheel) and read here through
 * the WordPress REST API at build time. The site is a static export, so a new
 * post shows up on the next build (push to main, or a manual run of the
 * deploy workflow).
 *
 * Configuration: set WORDPRESS_API_URL to the WordPress REST root, e.g.
 *   WORDPRESS_API_URL=https://example.flywheelsites.com/wp-json
 *   (or https://example.flywheelsites.com/?rest_route= without pretty permalinks)
 * Until it is set, the blog renders the sample posts in `blog-samples.ts` so
 * the pages can be designed and reviewed before the WordPress site exists.
 *
 * While the Flywheel site has privacy mode on, every request needs the
 * privacy-mode login. Put it in WORDPRESS_AUTH as "username:password" (a
 * GitHub Actions secret, never in the code). The sample posts also stay up
 * while WordPress has no published posts or still refuses the request (401),
 * so the live blog never goes empty.
 */

import { SAMPLE_POSTS } from "./blog-samples";

export type BlogCategory = {
  slug: string;
  name: string;
  description: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  /** Plain-text summary for lists and meta descriptions. */
  excerpt: string;
  /** Post body as HTML. */
  html: string;
  /** ISO date. */
  date: string;
  modified: string;
  categorySlugs: string[];
  author?: string;
  image?: { src: string; alt: string };
  /** True for placeholder content shown before WordPress is connected. */
  sample?: boolean;
};

/**
 * The four categories from the blog plan. WordPress must use these same
 * slugs; any other WordPress category is ignored by the site.
 */
export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    slug: "cooling",
    name: "Cooling",
    description: "Air conditioning problems, summer comfort and efficiency.",
  },
  {
    slug: "heating",
    name: "Heating",
    description: "Furnaces, heat pumps and getting ready for a New England winter.",
  },
  {
    slug: "maintenance-tips",
    name: "Maintenance & Tips",
    description: "Preventive maintenance, filters and seasonal checklists.",
  },
  {
    slug: "buying-guides",
    name: "Buying Guides",
    description: "Replacing equipment: options, costs and what to ask before you buy.",
  },
];

export const CATEGORY_BY_SLUG: Record<string, BlogCategory> = Object.fromEntries(
  BLOG_CATEGORIES.map((c) => [c.slug, c]),
);

export const blogHref = (slug: string) => `/blog/${slug}/`;
export const categoryHref = (slug: string) => `/blog/category/${slug}/`;

const API_URL = process.env.WORDPRESS_API_URL?.replace(/\/+$/, "");

/** True once WORDPRESS_API_URL is configured. */
export const WORDPRESS_CONNECTED = Boolean(API_URL);

/* ------------------------------------------------------------------ */
/* WordPress REST API                                                  */
/* ------------------------------------------------------------------ */

type WpRendered = { rendered: string };

type WpPost = {
  slug: string;
  date_gmt: string;
  modified_gmt: string;
  title: WpRendered;
  excerpt: WpRendered;
  content: WpRendered;
  categories: number[];
  _embedded?: {
    author?: { name?: string }[];
    "wp:featuredmedia"?: { source_url?: string; alt_text?: string }[];
    "wp:term"?: { id: number; slug: string; taxonomy: string }[][];
  };
};

const AUTH = process.env.WORDPRESS_AUTH?.trim();

class WordPressAuthError extends Error {}

/**
 * Sites without "pretty" permalinks don't answer on /wp-json, only on
 * /?rest_route=. When WORDPRESS_API_URL ends in "?rest_route=", the route goes
 * after it and the query string joins with "&" instead of "?".
 */
function wpUrl(path: string) {
  if (API_URL?.includes("rest_route=")) {
    const [route, query] = path.split("?");
    return `${API_URL}${route}${query ? `&${query}` : ""}`;
  }
  return `${API_URL}${path}`;
}

/** WordPress's default "Hello world!" post, never shown on the site. */
const IGNORED_SLUGS = new Set(["hello-world"]);

async function wpFetch<T>(path: string): Promise<{ data: T; totalPages: number }> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (AUTH) headers.Authorization = `Basic ${Buffer.from(AUTH).toString("base64")}`;
  const res = await fetch(wpUrl(path), { headers });
  if (res.status === 401) {
    throw new WordPressAuthError(`WordPress refused the request (401). Privacy mode on without WORDPRESS_AUTH?`);
  }
  if (!res.ok) {
    throw new Error(`WordPress request failed: ${res.status} ${res.statusText} (${path})`);
  }
  const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
  return { data: (await res.json()) as T, totalPages };
}

/** Decode the few entities WordPress puts in titles and excerpts. */
function decodeEntities(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripTags(html: string) {
  return decodeEntities(html.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

/**
 * The HTML comes from Thermopair's own WordPress, but scripts, iframes and
 * inline event handlers are still removed so a pasted snippet can never run
 * on the site.
 */
function sanitizeHtml(html: string) {
  return html
    .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, "$1=$2#$2");
}

function toBlogPost(p: WpPost): BlogPost {
  const terms = p._embedded?.["wp:term"]?.flat() ?? [];
  const categorySlugs = terms
    .filter((t) => t.taxonomy === "category" && CATEGORY_BY_SLUG[t.slug])
    .map((t) => t.slug);
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  return {
    slug: p.slug,
    title: stripTags(p.title.rendered),
    excerpt: stripTags(p.excerpt.rendered).replace(/\s*\[(?:&hellip;|…)\]\s*$/, "…"),
    html: sanitizeHtml(p.content.rendered),
    date: `${p.date_gmt}Z`,
    modified: `${p.modified_gmt}Z`,
    categorySlugs,
    author: p._embedded?.author?.[0]?.name,
    image: media?.source_url ? { src: media.source_url, alt: media.alt_text ?? "" } : undefined,
  };
}

let cache: Promise<BlogPost[]> | null = null;

async function fetchAllFromWordPress(): Promise<BlogPost[]> {
  const fields = "slug,date_gmt,modified_gmt,title,excerpt,content,categories,_links,_embedded";
  const posts: BlogPost[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const { data, totalPages: tp } = await wpFetch<WpPost[]>(
      `/wp/v2/posts?status=publish&per_page=100&page=${page}&_embed=author,wp:featuredmedia,wp:term&_fields=${fields}`,
    );
    posts.push(...data.filter((p) => !IGNORED_SLUGS.has(p.slug)).map(toBlogPost));
    totalPages = tp;
    page += 1;
  } while (page <= totalPages);
  return posts;
}

/**
 * WordPress posts, or the sample posts while WordPress has none published or
 * still refuses access. Any other error fails the build, so an outage keeps
 * the last good version of the site live instead of swapping in samples.
 */
async function fetchWithFallback(): Promise<BlogPost[]> {
  try {
    const posts = await fetchAllFromWordPress();
    if (posts.length === 0) {
      console.warn("[blog] WordPress has no published posts yet; showing the sample posts.");
      return SAMPLE_POSTS;
    }
    return posts;
  } catch (err) {
    if (err instanceof WordPressAuthError) {
      console.warn(`[blog] ${err.message} Showing the sample posts.`);
      return SAMPLE_POSTS;
    }
    throw err;
  }
}

/* ------------------------------------------------------------------ */
/* Public API used by the pages                                        */
/* ------------------------------------------------------------------ */

/** All published posts, newest first. */
export function getAllPosts(): Promise<BlogPost[]> {
  if (!cache) {
    cache = (WORDPRESS_CONNECTED ? fetchWithFallback() : Promise.resolve(SAMPLE_POSTS)).then((posts) =>
      [...posts].sort((a, b) => b.date.localeCompare(a.date)),
    );
  }
  return cache;
}

export async function getPost(slug: string): Promise<BlogPost | undefined> {
  return (await getAllPosts()).find((p) => p.slug === slug);
}

export async function getPostsByCategory(slug: string): Promise<BlogPost[]> {
  return (await getAllPosts()).filter((p) => p.categorySlugs.includes(slug));
}

/** Up to `limit` other posts, same category first. */
export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const others = (await getAllPosts()).filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.categorySlugs.some((c) => post.categorySlugs.includes(c)));
  const rest = others.filter((p) => !same.includes(p));
  return [...same, ...rest].slice(0, limit);
}

/** `locale` is a BCP 47 tag (the page language's LANG_META[lang].html). */
export function formatPostDate(iso: string, locale = "en-US") {
  return new Date(iso).toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

/** Rough reading time at 225 words a minute. */
export function readingMinutes(html: string) {
  const words = stripTags(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 225));
}
