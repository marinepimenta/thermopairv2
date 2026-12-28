"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "@/i18n/client";
import { LANGS, LANG_META, localizePath, splitLangPath } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Language tabs: EN · ES · PT · हिन्दी · 中文. Each tab links to the same page
 * in the other language. Every label is written in its own language, so a
 * visitor who can't read the current one still finds theirs.
 */
export default function LanguageSwitcher({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname() || "/";
  const { rest } = splitLangPath(pathname);

  return (
    <nav aria-label={t("Language")} className={className}>
      <ul className="flex items-center gap-0.5">
        {LANGS.map((l) => {
          const active = l === lang;
          return (
            <li key={l}>
              <Link
                href={localizePath(rest, l)}
                hrefLang={LANG_META[l].html}
                lang={LANG_META[l].html}
                aria-current={active ? "true" : undefined}
                title={LANG_META[l].label}
                prefetch={false}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-[4px] px-2 font-body text-[13px] font-semibold leading-none transition-colors duration-200",
                  tone === "dark"
                    ? active
                      ? "bg-white text-ink"
                      : "text-steel-300 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-ink text-white"
                      : "text-steel-700 hover:bg-steel-100 hover:text-ink",
                )}
              >
                <span aria-hidden="true">{LANG_META[l].short}</span>
                <span className="sr-only">{LANG_META[l].label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
