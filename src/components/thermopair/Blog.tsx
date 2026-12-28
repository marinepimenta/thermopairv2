import Image from "next/image";
import Link from "next/link";

import Breadcrumbs, { type Crumb } from "@/components/thermopair/Breadcrumbs";
import { container, padEnd, padStart } from "@/components/thermopair/ui";
import { LANG_META } from "@/i18n/config";
import { getLang, lp, t, tRich } from "@/i18n/server";
import {
  BLOG_CATEGORIES,
  CATEGORY_BY_SLUG,
  blogHref,
  categoryHref,
  formatPostDate,
  readingMinutes,
  type BlogPost,
} from "@/lib/blog";
import { cn } from "@/lib/utils";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Local images get the basePath; WordPress images are absolute URLs. */
export function postImageSrc(src: string) {
  return src.startsWith("/") ? `${BASE}${src}` : src;
}

/** On non-English pages: the posts themselves are only published in English. */
export function EnglishOnlyNote({ className }: { className?: string }) {
  if (getLang() === "en") return null;
  return <p className={cn("font-body text-[15px] text-steel-300", className)}>{t("Our articles are written in English.")}</p>;
}

/**
 * Gradient hero shared by the blog index and category pages. Callers pass
 * translated text and breadcrumb labels (Breadcrumbs localizes the hrefs).
 */
export function BlogHero({
  crumbs,
  eyebrow,
  title,
  lead,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <section aria-labelledby="blog-title" className="tp-dark tp-grad-hero text-white">
      <div className={cn(padStart, padEnd, "pb-12 pt-8 md:pb-16 md:pt-10")}>
        <Breadcrumbs items={crumbs} />
        <p className="mb-3 mt-8 font-body text-[14px] font-semibold uppercase tracking-[0.08em] text-heat">{eyebrow}</p>
        <h1
          id="blog-title"
          className="max-w-[22ch] font-heading text-[clamp(2.125rem,4.4vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.01em]"
        >
          {title}
        </h1>
        <p className="mt-5 max-w-[60ch] font-body text-[18px] leading-[1.65] text-steel-100">{lead}</p>
        <EnglishOnlyNote className="mt-4" />
      </div>
    </section>
  );
}

/** One-row category filter: plain text links, the current one underlined in ink. */
export function CategoryNav({ current }: { current?: string }) {
  const items = [{ slug: "", name: t("All posts"), href: lp("/blog/") }].concat(
    BLOG_CATEGORIES.map((c) => ({ slug: c.slug, name: t(c.name), href: lp(categoryHref(c.slug)) })),
  );
  return (
    <nav aria-label={t("Blog categories")} className="border-b border-steel-200 bg-white">
      <ul className={cn(container, "flex gap-6 overflow-x-auto py-4")}>
        {items.map((c) => {
          const active = (current ?? "") === c.slug;
          return (
            <li key={c.href} className="shrink-0">
              <Link
                href={c.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "font-body text-[15px] font-medium underline-offset-[6px] hover:underline",
                  active ? "font-semibold text-ink underline decoration-2" : "text-steel-700",
                )}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PostMeta({ post, className }: { post: BlogPost; className?: string }) {
  const cats = post.categorySlugs
    .map((s) => CATEGORY_BY_SLUG[s]?.name)
    .filter((name): name is string => Boolean(name))
    .map((name) => t(name));
  return (
    <p className={cn("font-body text-[15px] text-steel-600", className)}>
      {cats.length > 0 && <span className="font-semibold text-heat-text">{cats.join(" · ")}</span>}
      {cats.length > 0 && <span aria-hidden="true"> · </span>}
      <time dateTime={post.date}>{formatPostDate(post.date, LANG_META[getLang()].html)}</time>
      <span aria-hidden="true"> · </span>
      {t("{minutes} min read", { minutes: readingMinutes(post.html) })}
    </p>
  );
}

/** A ruled post row: photo (if any), category and date, title, excerpt, "Read more". */
export function PostRow({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  return (
    <Link
      href={lp(blogHref(post.slug))}
      className={cn(
        "group grid gap-5 border-t-2 border-ink py-6",
        featured ? "md:grid-cols-[1.2fr_1fr] md:gap-10" : post.image && "sm:grid-cols-[200px_1fr]",
      )}
    >
      {post.image && (
        <div className={cn("relative overflow-hidden bg-steel-100", featured ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-square")}>
          <Image
            src={postImageSrc(post.image.src)}
            alt={post.image.alt}
            fill
            priority={featured}
            sizes={featured ? "(max-width: 768px) 100vw, 55vw" : "(max-width: 640px) 100vw, 200px"}
            className="object-cover"
          />
        </div>
      )}
      <div className={cn(featured && "md:self-center")}>
        <PostMeta post={post} />
        <h3
          className={cn(
            "mt-2 font-heading font-bold leading-[1.25] text-ink group-hover:underline group-hover:underline-offset-4",
            featured ? "text-[clamp(1.5rem,2.6vw,2rem)]" : "text-[21px]",
          )}
        >
          {post.title}
        </h3>
        <p className="mt-2 max-w-[62ch] font-body text-[16px] leading-[1.6] text-steel-600">{post.excerpt}</p>
        <span className="mt-3 inline-block font-body text-[15px] font-semibold text-purple-deep underline underline-offset-4">
          {t("Read more")}
          <span className="sr-only"> {t("about {title}", { title: post.title })}</span>
        </span>
      </div>
    </Link>
  );
}

export function PostList({ posts, featureFirst = false }: { posts: BlogPost[]; featureFirst?: boolean }) {
  if (posts.length === 0) {
    return (
      <p className="border-t-2 border-ink py-6 font-body text-[17px] text-steel-600">
        {t("No posts here yet. Check back soon.")}
      </p>
    );
  }
  const [first, ...rest] = posts;
  return (
    <div>
      {featureFirst ? <PostRow post={first} featured /> : <PostRow post={first} />}
      <div className={cn(featureFirst && "grid gap-x-10 md:grid-cols-2")}>
        {rest.map((p) => (
          <PostRow key={p.slug} post={p} />
        ))}
      </div>
    </div>
  );
}

/** Shown on pages that render placeholder posts, so nobody mistakes them for real content. */
export function SampleNotice() {
  return (
    <div className="border-b border-heat/40 bg-heat-pale">
      <p className={cn(container, "py-3 font-body text-[15px] text-ink")}>
        {tRich("{label} Placeholder content shown until the WordPress blog is connected.", {
          label: <strong className="font-semibold">{t("Sample post.")}</strong>,
        })}
      </p>
    </div>
  );
}
