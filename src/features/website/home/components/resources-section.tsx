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
    iconClassName: "bg-[#F0F1F8] text-[#6B63F5]",
  },
  {
    icon: ShieldCheck,
    iconClassName: "bg-[#EAE9FC] text-[#6758E8]",
  },
  {
    icon: CircleHelp,
    iconClassName: "bg-[#EDF5F2] text-[#279875]",
  },
] as const;

export async function ResourcesSection() {
  const t = await getTranslations("home.resources");
  const items = t.raw("items") as Resource[];

  return (
    <section
      id="resources"
      className="relative isolate overflow-hidden bg-white py-12 sm:py-14"
    >
      <div className="website-container">
        {/* Heading */}
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold text-gray-950 leading-9 sm:text-3xl">
            {t("title")}
          </h2>
        </div>

        {/* Gradient line behind cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-8.75 z-0 h-1.75 w-screen -translate-x-1/2 bg-[linear-gradient(90deg,#2F8BFF_0%,#1AA5D3_49.52%,#7E68FF_100%)]"
        />

        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {items.slice(0, RESOURCE_PRESENTATION.length).map((item, index) => {
            const presentation = RESOURCE_PRESENTATION[index];
            if (!presentation) return null;

            const Icon = presentation.icon;

            return (
              <article
                key={item.title}
                className="flex min-h-33.75 flex-col rounded-xl border border-[#E5E8F1] bg-white py-7 px-6"
              >
                {/* Icon */}
                <div
                  className={`mb-3 flex size-9 items-center justify-center rounded-md ${presentation.iconClassName}`}
                >
                  <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                </div>

                {/* Content */}
                <h3 className="text-20 font-bold text-gray-950">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-base text-text-muted leading-5.5">
                  {item.description}
                </p>

                {/* Link */}
                <Link
                  href={item.href}
                  className="mt-auto inline-flex w-fit items-center gap-1 pt-2 text-base font-medium text-[#5145F5] leading-7 transition-colors hover:text-[#2998E5]"
                >
                  {item.linkLabel}
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}