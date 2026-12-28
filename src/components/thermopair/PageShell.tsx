import { LangProvider } from "@/i18n/client";
import { CLIENT_KEYS } from "@/i18n/client-keys";
import { LANG_META } from "@/i18n/config";
import { getLang, t } from "@/i18n/server";
import { SERVICES } from "@/lib/services";

import MobileCallBar from "./MobileCallBar";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/**
 * Shared chrome for every page: skip link, header, main landmark, footer, mobile call bar.
 * "relative" + overflow-x-clip: absolutely positioned bits (sr-only text,
 * decorations) are clipped here too, so nothing can widen the page on phones.
 *
 * Also hands the client components (header, forms, reviews) the translated
 * strings they need for this page's language.
 */
export default function PageShell({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  const strings: Record<string, string> =
    lang === "en"
      ? {}
      : Object.fromEntries([...CLIENT_KEYS, ...SERVICES.map((s) => s.title)].map((k) => [k, t(k)]));

  return (
    <LangProvider lang={lang} strings={strings}>
      <div lang={LANG_META[lang].html} className="tp-page relative flex min-h-full flex-col overflow-x-clip pb-[76px] lg:pb-0">
        <a
          href="#main"
          className="sr-only z-[60] rounded-md bg-ink px-4 py-3 font-body text-[16px] font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t("Skip to main content")}
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <MobileCallBar />
      </div>
    </LangProvider>
  );
}
