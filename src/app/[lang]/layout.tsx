import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LANG_META, OTHER_LANGS, isLang, langOf } from "@/i18n/config";
import { ogLocale, setLang, t } from "@/i18n/server";
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from "@/lib/site";

/**
 * Mirror of the whole site in each non-English language: /es/, /pt/, /hi/, /zh/.
 * The pages under this folder re-export the English page files, which read
 * the language from their params; English itself stays at the root.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return OTHER_LANGS.map((lang) => ({ lang }));
}

/** Same defaults as the root layout, in this language (pages override title/description). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  setLang(langOf(await params));
  const title = t("HVAC & Refrigeration Service in Worcester County, MA | Thermopair");
  const description = t(
    "Heating, cooling and commercial refrigeration repair for homes and businesses across Worcester County, MA. 24/7 emergency service.",
  );
  return {
    openGraph: {
      type: "website",
      siteName: "Thermopair HVAC-R",
      locale: ogLocale(),
      title,
      description,
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: t(OG_IMAGE_ALT) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE_PATH] },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  setLang(lang);
  return (
    <>
      {/* The root layout renders <html lang="en">; correct it before paint. */}
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(LANG_META[lang].html)}` }} />
      {children}
    </>
  );
}
