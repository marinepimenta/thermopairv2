import type { Metadata } from "next";

import { BlogHero, CategoryNav, PostList } from "@/components/thermopair/Blog";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, breadcrumbSchema } from "@/components/thermopair/Schema";
import { ClosingCta } from "@/components/thermopair/ServiceDetail";
import { container } from "@/components/thermopair/ui";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: { absolute: "HVAC Tips & Guides for Worcester County Homes | Thermopair Blog" },
  description:
    "Plain answers to common heating, cooling and maintenance questions from the Thermopair HVAC-R team: what to check first, when to call a pro and how to plan an upgrade.",
  alternates: { canonical: "/blog/" },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
        ])}
      />
      <BlogHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        eyebrow="Thermopair blog · HVAC tips and guides"
        title="Straight answers about heating and cooling"
        lead="What to check before you call, when a repair is worth it, and how to keep your system running through a New England winter."
      />
      <CategoryNav />
      <section aria-label="Latest posts" className="bg-white py-12 md:py-16">
        <div className={container}>
          <PostList posts={posts} featureFirst />
        </div>
      </section>
      <ClosingCta title="Something not working right now?" />
      <RequestForm />
    </PageShell>
  );
}
