import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AreaDetail, { areaFaqs } from "@/components/thermopair/AreaDetail";
import PageShell from "@/components/thermopair/PageShell";
import RequestForm from "@/components/thermopair/RequestForm";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/thermopair/Schema";
import { langOf } from "@/i18n/config";
import { alternates, lp, ogLocale, setLang, t } from "@/i18n/server";
import { TOWNS, TOWN_BY_SLUG, areaHref } from "@/lib/areas";

// Static export: only the towns below exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return TOWNS.map((t) => ({ town: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ town: string; lang?: string }>;
}): Promise<Metadata> {
  const p = await params;
  setLang(langOf(p));
  const { town: slug } = p;
  const town = TOWN_BY_SLUG[slug];
  if (!town) return {};

  // Absolute: the town name must survive truncation, so the brand goes last
  // and only if it fits.
  const title = t("HVAC & Refrigeration Service in {town}, MA | Thermopair", { town: town.name });
  const description = t(town.metaDescription);

  return {
    title: { absolute: title },
    description,
    alternates: alternates(areaHref(slug)),
    openGraph: {
      type: "article",
      title,
      description,
      url: lp(areaHref(slug)),
      locale: ogLocale(),
    },
    twitter: { title, description },
  };
}

export default async function AreaPage({
  params,
}: {
  params: Promise<{ town: string; lang?: string }>;
}) {
  const p = await params;
  setLang(langOf(p));
  const { town: slug } = p;
  const town = TOWN_BY_SLUG[slug];
  if (!town) notFound();

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: t("Home"), path: lp("/") },
          { name: t("Service area"), path: lp("/service-area/") },
          { name: town.name, path: lp(areaHref(slug)) },
        ])}
      />
      <JsonLd data={faqSchema(areaFaqs(town))} />

      <AreaDetail town={town} />
      <RequestForm />
    </PageShell>
  );
}
