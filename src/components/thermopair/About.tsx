import Image from "next/image";

import { t } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { OWNER_IMG, SectionHeading, padStart } from "./ui";

const VALUES = [
  { title: "We answer and call back", text: "Responsiveness is the reason we exist." },
  { title: "Plain-language answers", text: "You’ll understand the problem and your options." },
  { title: "Care for your property", text: "Your home or business is treated with respect." },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="tp-dark grid bg-steel-900 text-white lg:grid-cols-2">
      <div className={cn("px-4 py-16 sm:px-6 lg:py-20 lg:pr-16", padStart)}>
        <SectionHeading
          id="about-title"
          surface="dark"
          eyebrow={t("About Thermopair")}
          title={t("Locally owned. Personally accountable.")}
          lead={t(
            "Wanderson started Thermopair after dealing with a broken heating system — and a service company that never called back. So he built the opposite. Thermopair is owner-operated: the technician who works on your system is the owner. He answers promptly, explains your options clearly and treats every home and business with care.",
          )}
        />
        <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          {VALUES.map(({ title, text }) => (
            <li key={title} className="border-t border-white/25 pt-4">
              <h3 className="font-heading text-[18px] font-bold text-white">{t(title)}</h3>
              <p className="mt-1 font-body text-[15px] leading-[1.55] text-steel-300">{t(text)}</p>
            </li>
          ))}
        </ul>
        <div id="experience" className="mt-10 border-l-2 border-heat pl-5">
          <h3 className="font-heading text-[18px] font-bold text-white">{t("Experience")}</h3>
          <blockquote className="mt-2 font-body text-[16px] leading-[1.6] text-steel-100">
            {t(
              "“I worked on the first installation of a Daikin ZEAS CO₂ (R744) refrigeration unit in the United States, for the cold rooms of a new Bazaar Supermarkets store in Lynn, Massachusetts.”",
            )}
          </blockquote>
          <p className="mt-2 font-body text-[14px] text-steel-300">{t("Wanderson, owner")}</p>
        </div>
      </div>
      <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px]">
        <Image
          src={`${OWNER_IMG}/wanderson-rooftop-2.jpg`}
          alt={t("Wanderson, Thermopair’s owner, at work on a commercial rooftop")}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-[40%_50%]"
        />
      </div>
    </section>
  );
}
