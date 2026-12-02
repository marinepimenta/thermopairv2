import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogHero, CategoryNav, PostList } from "@/components/thermopair/Blog";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, breadcrumbSchema } from "@/components/thermopair/Schema";
import { ClosingCta } from "@/components/thermopair/ServiceDetail";
import { container } from "@/components/thermopair/ui";
import { BLOG_CATEGORIES, CATEGORY_BY_SLUG, categoryHref, getPostsByCategory } from "@/lib/blog";

// Static export: the four categories always exist, even with no posts yet.
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORY_BY_SLUG[slug];
  if (!cat) return {};
  return {
    title: `${cat.name} Tips & Guides`,
    description: `${cat.description} From the Thermopair HVAC-R team in Worcester County, MA.`,
    alternates: { canonical: categoryHref(slug) },
  };
}

export default async function BlogCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORY_BY_SLUG[slug];
  if (!cat) notFound();
  const posts = await getPostsByCategory(slug);

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: cat.name, path: categoryHref(slug) },
        ])}
      />
      <BlogHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog/" }, { label: cat.name }]}
        eyebrow="Thermopair blog"
        title={cat.name}
        lead={cat.description}
      />
      <CategoryNav current={slug} />
      <section aria-label={`${cat.name} posts`} className="bg-white py-12 md:py-16">
        <div className={container}>
          <PostList posts={posts} />
        </div>
      </section>
      <ClosingCta title="Need a technician instead?" />
      <RequestForm />
    </PageShell>
  );
}
