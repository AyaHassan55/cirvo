import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  ChartNoAxesCombined,
  CircleHelp,
  ShieldCheck,
} from "lucide-react";

type Resource = {
  title: string;
  description: string;
  linkLabel: string;
  href: string;
};

const RESOURCE_PRESENTATION = [
  {
    icon: ChartNoAxesCombined,
    iconClassName: "bg-[#F0F1F5] text-[#4F3FE3]",
  },
  {
    icon: ShieldCheck,
    iconClassName: "bg-[#D7D5EC] text-[#4F3FE3]",
  },
  {
    icon: CircleHelp,
    iconClassName: "bg-[#EFF5F3] text-[#0F7B54]",
  },
] as const;

export async function ResourcesSection() {
  const t = await getTranslations("home.resources");
  const items = t.raw("items") as Resource[];

  return (
    <section
      id="resources"
      className="relative isolate overflow-hidden bg-white py-14 sm:py-16 lg:pb-[105px] lg:pt-[106px]"
    >
      <div className="website-container">
        {/* Heading */}
        <div className="text-center">
          <h2 className="text-balance text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
            {t("title")}
          </h2>
        </div>

        <div className="relative mt-8 sm:mt-10 lg:mt-12">
          {/* Gradient line behind cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[73px] z-0 hidden h-1 w-screen -translate-x-1/2 bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49%,#2F8BFF_100%)] lg:block"
          />

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.slice(0, RESOURCE_PRESENTATION.length).map((item, index) => {
              const presentation = RESOURCE_PRESENTATION[index];
              if (!presentation) return null;

              const Icon = presentation.icon;

              return (
                <article
                  key={item.title}
                  className="flex min-h-[268px] flex-col rounded-[20px] border border-[#ECEEF4] bg-white px-[25px] pb-[29px] pt-[29px]"
                >
                  {/* Icon */}
                  <div
                    className={`flex size-12 items-center justify-center rounded-[12px] ${presentation.iconClassName}`}
                  >
                    <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
                  </div>

                  {/* Content */}
                  <h3 className="mt-6 text-[20px] font-bold leading-[24px] text-[#202226]">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-[330px] text-[16px] font-normal leading-[22px] text-[#5E678A]">
                    {item.description}
                  </p>

                  {/* Link */}
                  <Link
                    href={item.href}
                    className="website-btn website-btn-link mt-auto w-fit"
                  >
                    {item.linkLabel}
                    <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
