import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";

import { EnglishOnlyNote, PostMeta, PostRow, SampleNotice, postImageSrc } from "@/components/thermopair/Blog";
import Breadcrumbs from "@/components/thermopair/Breadcrumbs";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, blogPostingSchema, breadcrumbSchema } from "@/components/thermopair/Schema";
import { PHONE_DISPLAY, PHONE_HREF, btnOnLight, btnPrimary, container, padEnd, padStart } from "@/components/thermopair/ui";
import { langOf } from "@/i18n/config";
import { alternates, lp, ogLocale, setLang, t, tRich } from "@/i18n/server";
import { blogHref, getAllPosts, getPost, getRelatedPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

// Static export: one page per post known at build time.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lang?: string }>;
}): Promise<Metadata> {
  const p = await params;
  setLang(langOf(p));
  const { slug } = p;
  const post = await getPost(slug);
  if (!post) return {};
  const image = post.image ? postImageSrc(post.image.src) : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: alternates(blogHref(slug)),
    // Placeholder posts must never be indexed.
    ...(post.sample ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: lp(blogHref(slug)),
      locale: ogLocale(),
      publishedTime: post.date,
      modifiedTime: post.modified,
      ...(image ? { images: [{ url: image, alt: post.image?.alt }] } : {}),
    },
    twitter: { title: post.title, description: post.excerpt },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string; lang?: string }> }) {
  const p = await params;
  setLang(langOf(p));
  const { slug } = p;
  const post = await getPost(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const image = post.image ? postImageSrc(post.image.src) : undefined;

  return (
    <PageShell>
      <JsonLd
        data={blogPostingSchema({
          title: post.title,
          description: post.excerpt,
          path: lp(blogHref(slug)),
          datePublished: post.date,
          dateModified: post.modified,
          image: image ? (image.startsWith("/") ? absoluteUrl(image) : image) : undefined,
          author: post.author,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: t("Home"), path: lp("/") },
          { name: t("Blog"), path: lp("/blog/") },
          { name: post.title, path: lp(blogHref(slug)) },
        ])}
      />

      {post.sample && <SampleNotice />}

      <article aria-labelledby="post-title">
        <header className={cn("tp-dark tp-grad-hero text-white", post.image && "lg:grid lg:grid-cols-2")}>
          <div className={cn(padStart, post.image ? "pr-4 sm:pr-6 lg:pr-12" : padEnd, "pb-12 pt-8 md:pb-16 md:pt-10")}>
            <Breadcrumbs
              items={[{ label: t("Home"), href: "/" }, { label: t("Blog"), href: "/blog/" }, { label: post.title }]}
            />
            <h1
              id="post-title"
              className="mt-8 max-w-[22ch] font-heading text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.01em]"
            >
              {post.title}
            </h1>
            <p className="mt-5 max-w-[56ch] font-body text-[18px] leading-[1.65] text-steel-100">{post.excerpt}</p>
            <PostMeta post={post} className="mt-6 text-steel-300 [&_span.text-heat-text]:text-heat" />
            <EnglishOnlyNote className="mt-3" />
          </div>
          {post.image && image && (
            <div className="relative aspect-[4/3] lg:aspect-auto">
              <Image src={image} alt={post.image.alt} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
          )}
        </header>

        <div className={cn(container, "grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,68ch)_1fr]")}>
          <div className="tp-prose" dangerouslySetInnerHTML={{ __html: post.html }} />

          <aside aria-labelledby="help-title" className="lg:pt-2">
            <div className="border-t-2 border-ink pt-5 lg:sticky lg:top-28">
              <h2 id="help-title" className="font-heading text-[20px] font-bold leading-[1.3] text-ink">
                {t("Need help with this?")}
              </h2>
              <p className="mt-2 font-body text-[16px] leading-[1.6] text-steel-600">
                {t(
                  "We diagnose first, give you a clear estimate and check with you before any extra repair. Emergency service 24/7.",
                )}
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <a href={PHONE_HREF} className={btnPrimary}>
                  <Phone aria-hidden="true" className="h-[18px] w-[18px]" />
                  {tRich("Call {phone}", { phone: <span className="tp-num">{PHONE_DISPLAY}</span> })}
                </a>
                <a href="#request-service" className={btnOnLight}>{t("Request service")}</a>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-paper py-12 md:py-16">
          <div className={container}>
            <h2 id="related-title" className="font-heading text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-[1.15] text-ink">
              {t("Keep reading")}
            </h2>
            <div className="mt-6 grid gap-x-10 md:grid-cols-3">
              {related.map((p) => (
                <PostRow key={p.slug} post={{ ...p, image: undefined }} />
              ))}
            </div>
          </div>
        </section>
      )}

      <RequestForm />
    </PageShell>
  );
}
