import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogHero, CategoryNav, PostList } from "@/components/thermopair/Blog";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, breadcrumbSchema } from "@/components/thermopair/Schema";
import { ClosingCta } from "@/components/thermopair/ServiceDetail";
import { container } from "@/components/thermopair/ui";
import { langOf } from "@/i18n/config";
import { alternates, lp, setLang, t } from "@/i18n/server";
import { BLOG_CATEGORIES, CATEGORY_BY_SLUG, categoryHref, getPostsByCategory } from "@/lib/blog";

// Static export: the four categories always exist, even with no posts yet.
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lang?: string }>;
}): Promise<Metadata> {
  const p = await params;
  setLang(langOf(p));
  const { slug } = p;
  const cat = CATEGORY_BY_SLUG[slug];
  if (!cat) return {};
  return {
    title: t("{category} Tips & Guides", { category: t(cat.name) }),
    description: t("{description} From the Thermopair HVAC-R team in Worcester County, MA.", {
      description: t(cat.description),
    }),
    alternates: alternates(categoryHref(slug)),
  };
}

export default async function BlogCategoryPage({ params }: { params: Promise<{ slug: string; lang?: string }> }) {
  const p = await params;
  setLang(langOf(p));
  const { slug } = p;
  const original = CATEGORY_BY_SLUG[slug];
  if (!original) notFound();
  const cat = { ...original, name: t(original.name), description: t(original.description) };
  const posts = await getPostsByCategory(slug);

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: t("Home"), path: lp("/") },
          { name: t("Blog"), path: lp("/blog/") },
          { name: t(cat.name), path: lp(categoryHref(slug)) },
        ])}
      />
      <BlogHero
        crumbs={[{ label: t("Home"), href: "/" }, { label: t("Blog"), href: "/blog/" }, { label: t(cat.name) }]}
        eyebrow={t("Thermopair blog")}
        title={t(cat.name)}
        lead={cat.description}
      />
      <CategoryNav current={slug} />
      <section aria-label={t("{category} posts", { category: t(cat.name) })} className="bg-white py-12 md:py-16">
        <div className={container}>
          <PostList posts={posts} />
        </div>
      </section>
      <ClosingCta title="Need a technician instead?" />
      <RequestForm />
    </PageShell>
  );
}
