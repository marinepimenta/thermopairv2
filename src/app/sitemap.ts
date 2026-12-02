import type { MetadataRoute } from "next";

import { TOWNS, areaHref } from "@/lib/areas";
import { SERVICES, serviceHref } from "@/lib/services";
import { BLOG_CATEGORIES, blogHref, categoryHref, getAllPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

/**
 * Generated from the same arrays that build the pages, so a new service or
 * town appears in the sitemap automatically and can never drift out of sync.
 *
 * Priorities reflect commercial value rather than depth: the emergency and
 * commercial-refrigeration pages are the ones worth crawling often, because
 * they are the differentiated, high-intent services.
 */

/** Services whose search intent is urgent or commercially distinctive. */
const PRIORITY_SERVICES = new Set([
  "commercial-refrigeration",
  "emergency-hvac",
  "commercial-hvac",
  "residential-hvac",
]);

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  // Placeholder posts stay out of the sitemap.
  const posts = (await getAllPosts()).filter((p) => !p.sample);

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/services/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/service-area/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...SERVICES.map((s) => ({
      url: absoluteUrl(serviceHref(s.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: PRIORITY_SERVICES.has(s.slug) ? 0.9 : 0.7,
    })),
    ...TOWNS.map((t) => ({
      url: absoluteUrl(areaHref(t.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: absoluteUrl("/blog/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...BLOG_CATEGORIES.map((c) => ({
      url: absoluteUrl(categoryHref(c.slug)),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(blogHref(p.slug)),
      lastModified: new Date(p.modified),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: absoluteUrl("/join-our-team/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/privacy-policy/"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
