"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";

import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import LanguageSwitcher from "./LanguageSwitcher";
import { LOGO_SRC, PHONE_DISPLAY, PHONE_HREF, btnPrimary, container } from "./ui";

/**
 * Single-page anchors only: no hover-only dropdowns (they fail keyboard and
 * touch). The header is sticky (not fixed), so it never covers the first
 * section, and it is always solid white so the logo and phone stay legible.
 */
const NAV = [
  { label: "Services", href: "/services/" },
  { label: "Refrigeration", href: "/services/commercial-refrigeration/" },
  { label: "How we work", href: "/#how-we-work" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Service area||nav", href: "/service-area/" },
  { label: "Blog", href: "/blog/" },
  { label: "FAQ||nav", href: "/#faq" },
];

export default function SiteHeader() {
  const { t, lp } = useI18n();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Esc closes the mobile menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Phones: the language tabs get their own slim bar above the header. */}
      <div className="tp-dark bg-steel-950 md:hidden">
        <div className={cn(container, "flex h-10 items-center justify-center")}>
          <LanguageSwitcher />
        </div>
      </div>

      {/* Utility bar: urgency + location + language tabs, desktop/tablet only. */}
      <div className="tp-dark hidden bg-steel-950 text-steel-300 md:block">
        <div
          className={cn(
            container,
            "flex h-10 items-center justify-between font-body text-[14px]",
          )}
        >
          <p className="flex items-center gap-6">
            <span className="font-semibold text-white">{t("24/7 emergency service")}</span>
            <span className="hidden lg:inline">{t("Based in Dracut, Massachusetts")}</span>
          </p>
          <div className="flex items-center gap-5">
            <p className="tp-num hidden lg:block">{t("Office: Mon–Fri, 8 AM – 5 PM")}</p>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-steel-200 bg-white">
        <div className={cn(container, "flex h-[68px] items-center gap-4 md:h-[76px]")}>
          <Link href={lp("/")} className="flex shrink-0 items-center" aria-label={t("Thermopair HVAC-R, home")}>
            <Image
              src={LOGO_SRC}
              alt=""
              width={268}
              height={45}
              loading="eager"
              className="h-[26px] w-auto md:h-[32px]"
            />
          </Link>

          <nav aria-label={t("Main")} className="ml-auto hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={lp(item.href)}
                    className="whitespace-nowrap px-2 py-2 font-body text-[14px] font-medium 2xl:px-2.5 2xl:text-[15px] text-steel-700 underline-offset-8 transition-colors duration-200 hover:text-ink hover:underline"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 xl:ml-3">
            <a
              href={PHONE_HREF}
              className="hidden min-h-11 items-center whitespace-nowrap px-3 font-body text-[16px] xl:px-2 2xl:px-3 font-semibold text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              <span className="tp-num">{PHONE_DISPLAY}</span>
            </a>
            <a href="#request-service" className={cn(btnPrimary, "hidden min-h-11 whitespace-nowrap px-5 text-[15px] md:inline-flex xl:px-4 2xl:px-5")}>
              {t("Request service||header")}
            </a>
            <a
              href={PHONE_HREF}
              aria-label={t("Call Thermopair at {phone}", { phone: PHONE_DISPLAY })}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-steel-300 text-ink sm:hidden"
            >
              <Phone aria-hidden="true" className="h-5 w-5" />
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("Close menu") : t("Open menu")}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-steel-300 text-ink xl:hidden"
            >
              {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          hidden={!open}
          className="max-h-[calc(100svh-68px)] overflow-y-auto border-t border-steel-200 bg-white xl:hidden"
        >
          <nav aria-label={t("Mobile")} className={cn(container, "py-3")}>
            <ul>
              {NAV.map((item) => (
                <li key={item.href} className="border-b border-steel-200 last:border-b-0">
                  <Link
                    href={lp(item.href)}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center font-body text-[17px] font-medium text-ink"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2 pb-2">
              <a href="#request-service" onClick={() => setOpen(false)} className={btnPrimary}>
                {t("Request service")}
              </a>
              <p className="pt-2 text-center font-body text-[14px] text-steel-600">
                {t("24/7 emergency service · Based in Dracut, MA")}
              </p>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
