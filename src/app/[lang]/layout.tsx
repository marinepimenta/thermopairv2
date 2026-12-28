import { notFound } from "next/navigation";

import { LANG_META, OTHER_LANGS, isLang } from "@/i18n/config";
import { setLang } from "@/i18n/server";

/**
 * Mirror of the whole site in each non-English language: /es/, /pt/, /hi/, /zh/.
 * The pages under this folder re-export the English page files, which read
 * the language from their params; English itself stays at the root.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return OTHER_LANGS.map((lang) => ({ lang }));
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
