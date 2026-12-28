import type { Metadata } from "next";

import About from "@/components/thermopair/About";
import Faq, { FAQS } from "@/components/thermopair/Faq";
import { JsonLd, faqSchema } from "@/components/thermopair/Schema";
import Hero from "@/components/thermopair/Hero";
import HowWeWork from "@/components/thermopair/HowWeWork";
import PageShell from "@/components/thermopair/PageShell";
import PathChooser from "@/components/thermopair/PathChooser";
import RecentWork from "@/components/thermopair/RecentWork";
import Refrigeration from "@/components/thermopair/Refrigeration";
import RequestForm from "@/components/thermopair/RequestForm";
import Reviews from "@/components/thermopair/Reviews";
import ServiceArea from "@/components/thermopair/ServiceArea";
import Services from "@/components/thermopair/Services";
import { langOf } from "@/i18n/config";
import { alternates, lp, ogLocale, setLang, t, tr } from "@/i18n/server";
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from "@/lib/site";

/**
 * Thermopair HVAC-R home. Other pages: /services (hub) and
 * /services/[slug] (one page per service, data in src/lib/services.ts).
 * The previous clone lives untouched in
 * src/components/sites/blivecleaning-com-9414df84/ for comparison.
 */
export async function generateMetadata({ params }: { params: Promise<{ lang?: string }> }): Promise<Metadata> {
  setLang(langOf(await params));
  const title = t("HVAC & Refrigeration Service in Worcester County, MA | Thermopair");
  const description = t(
    "Heating, cooling and commercial refrigeration repair for homes and businesses across Worcester County, MA. Walk-in coolers, rooftop units, furnaces. 24/7 emergency service.",
  );
  return {
    title: { absolute: title },
    description,
    alternates: alternates("/"),
    // A page's openGraph/twitter replace the layout's whole object, so the
    // shared image, type and site name are repeated here.
    openGraph: {
      type: "website",
      siteName: "Thermopair HVAC-R",
      locale: ogLocale(),
      url: lp("/"),
      title,
      description,
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: t(OG_IMAGE_ALT) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE_PATH] },
  };
}

export default async function Home({ params }: { params: Promise<{ lang?: string }> }) {
  setLang(langOf(await params));
  return (
    <PageShell>
      {/* Mirrors the FAQ section below — the markup must match the visible text. */}
      <JsonLd data={faqSchema(tr(FAQS))} />
      <Hero />
      <PathChooser />
      {/* The differentiator comes right after the chooser, before the full service list. */}
      <Refrigeration />
      {/* Real job photos right after refrigeration: most of them are refrigeration work. */}
      <RecentWork />
      <Services />
      <HowWeWork />
      <Reviews />
      <About />
      <ServiceArea />
      <Faq />
      <RequestForm />
    </PageShell>
  );
}
