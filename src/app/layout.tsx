import type { Metadata } from "next";
import { Sofia_Sans_Condensed, Work_Sans } from "next/font/google";
import "./globals.css";

import { JsonLd, businessSchema } from "@/components/thermopair/Schema";
import { IS_STAGING, OG_IMAGE_ALT, OG_IMAGE_PATH, SITE_URL } from "@/lib/site";

// Corpo de texto — Work Sans (Google Fonts), para textos longos e informação.
const workSans = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

// Títulos — Sofia Sans Condensed (Google Fonts), para títulos e textos de
// destaque. Teste de 2026-12: substitui a Sentient. Os arquivos da Sentient
// continuam em public/fonts caso a marca volte para ela.
const sofiaSans = Sofia_Sans_Condensed({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  fallback: ["Arial Narrow", "system-ui", "sans-serif"],
});

/**
 * Title was 77 characters and the description 226 — both truncated in
 * results. Trimmed to the ~60 / ~155 that Google actually shows, leading with
 * the commercial-refrigeration angle because that is the differentiated,
 * lower-competition intent.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HVAC & Refrigeration Service in Worcester County, MA | Thermopair",
    template: "%s | Thermopair HVAC-R",
  },
  description:
    "Heating, cooling and commercial refrigeration repair for homes and businesses across Worcester County, MA. Walk-in coolers, rooftop units, furnaces. 24/7 emergency service.",
  alternates: { canonical: "/" },
  // The review build stays out of the index so it never competes with the
  // production domain for the same content.
  robots: IS_STAGING
    ? { index: false, follow: false, nocache: true }
    : { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Thermopair HVAC-R",
    locale: "en_US",
    url: SITE_URL,
    title: "HVAC & Refrigeration Service in Worcester County, MA | Thermopair",
    description:
      "Heating, cooling and commercial refrigeration repair for homes and businesses across Worcester County, MA. 24/7 emergency service.",
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HVAC & Refrigeration Service in Worcester County, MA | Thermopair",
    description:
      "Heating, cooling and commercial refrigeration repair across Worcester County, MA. 24/7 emergency service.",
    images: [OG_IMAGE_PATH],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${workSans.variable} ${sofiaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* One business entity for the whole site; other pages reference its @id. */}
        <JsonLd data={businessSchema()} />
        {children}
      </body>
    </html>
  );
}
