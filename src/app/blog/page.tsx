import type { Metadata } from "next";

import { BlogHero, CategoryNav, PostList } from "@/components/thermopair/Blog";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, breadcrumbSchema } from "@/components/thermopair/Schema";
import { ClosingCta } from "@/components/thermopair/ServiceDetail";
import { container } from "@/components/thermopair/ui";
import { langOf } from "@/i18n/config";
import { alternates, lp, setLang, t } from "@/i18n/server";
import { getAllPosts } from "@/lib/blog";

export async function generateMetadata({ params }: { params: Promise<{ lang?: string }> }): Promise<Metadata> {
  const p = await params;
  setLang(langOf(p));
  return {
    title: { absolute: t("HVAC Tips & Guides for Worcester County Homes | Thermopair Blog") },
    description: t(
      "Plain answers to common heating, cooling and maintenance questions from the Thermopair HVAC-R team: what to check first, when to call a pro and how to plan an upgrade.",
    ),
    alternates: alternates("/blog/"),
  };
}

export default async function BlogIndexPage({ params }: { params: Promise<{ lang?: string }> }) {
  const p = await params;
  setLang(langOf(p));
  const posts = await getAllPosts();

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: t("Home"), path: lp("/") },
          { name: t("Blog"), path: lp("/blog/") },
        ])}
      />
      <BlogHero
        crumbs={[{ label: t("Home"), href: "/" }, { label: t("Blog") }]}
        eyebrow={t("Thermopair blog · HVAC tips and guides")}
        title={t("Straight answers about heating and cooling")}
        lead={t(
          "What to check before you call, when a repair is worth it, and how to keep your system running through a New England winter.",
        )}
      />
      <CategoryNav />
      <section aria-label={t("Latest posts")} className="bg-white py-12 md:py-16">
        <div className={container}>
          <PostList posts={posts} featureFirst />
        </div>
      </section>
      <ClosingCta title="Something not working right now?" />
      <RequestForm />
    </PageShell>
  );
}
