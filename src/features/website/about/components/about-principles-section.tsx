import { getTranslations } from "next-intl/server";
import {
    LockKeyhole,
    ShieldCheck,
    Star,
    type LucideIcon,
} from "lucide-react";

interface Principle {
    eyebrow?: string;
    title: string;
    description: string;
}

interface PrincipleBar {
    label: string;
    value: number;
}

const principleStyles: {
    icon: LucideIcon;
    boxClassName: string;
    iconClassName: string;
}[] = [
    {
        icon: Star,
        boxClassName: "bg-[#f0f1f5]",
        iconClassName: "text-[#2f8bff]",
    },
    {
        icon: LockKeyhole,
        boxClassName: "bg-[#d7d5ec]",
        iconClassName: "text-[#7e68ff]",
    },
    {
        icon: ShieldCheck,
        boxClassName: "bg-[#f0f1f5]",
        iconClassName: "text-[#2f8bff]",
    },
];

export async function AboutPrinciplesSection() {
    const t = await getTranslations("about.principles");
    const items = t.raw("items") as Principle[];
    const bars = t.raw("card.bars") as PrincipleBar[];

    return (
        <section className="bg-[#f2f2f3] py-16 lg:py-[88px]">
            <div className="website-container">
                <div className="mx-auto max-w-[1280px]">
                    <h2 className="text-center text-[28px] font-bold leading-[1.2] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                        {t("title")}
                    </h2>

                    <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:mt-10 lg:grid-cols-[519px_minmax(0,1fr)] lg:gap-6">
                        <div className="grid gap-5">
                            {items.map((item, index) => {
                                const active = index === 2;
                                const style = principleStyles[index];
                                const Icon = style.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className={`flex items-center gap-4 rounded-[16px] px-4 py-3.5 transition-colors sm:px-5 ${
                                            active
                                                ? "border-2 border-[#2f8bff] bg-white"
                                                : "border border-transparent bg-white/45"
                                        }`}
                                    >
                                        <span
                                            className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] ${style.boxClassName} ${style.iconClassName}`}
                                        >
                                            <Icon
                                                aria-hidden="true"
                                                className="size-6"
                                                strokeWidth={1.9}
                                            />
                                        </span>

                                        <div className="min-w-0">
                                            {item.eyebrow && (
                                                <p className="mb-1 text-sm font-medium leading-5 text-[#5e678a]">
                                                    {item.eyebrow}
                                                </p>
                                            )}
                                            <h3 className="text-lg font-bold leading-6 text-[#202226] sm:text-xl">
                                                {item.title}
                                            </h3>
                                            {item.description && (
                                                <p className="mt-1 text-sm leading-5 text-[#5e678a]">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="relative isolate overflow-hidden rounded-[24px] bg-[#0e1530] px-6 py-8 text-[#f2f2f3] sm:p-8 lg:min-h-[332px]">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -end-10 -top-14 -z-10 size-56 rounded-full bg-[#a7c8d3]/25 blur-3xl"
                            />

                            <p className="text-xs font-bold leading-5 text-[#f2f2f3]/86">
                                {t("card.eyebrow")}
                            </p>

                            <h3 className="mt-5 max-w-[521px] text-balance text-[24px] font-bold leading-[1.25] sm:text-[28px] sm:leading-9">
                                {t("card.title")}
                            </h3>

                            <div className="mt-6 grid grid-cols-1 gap-6 rounded-[16px] bg-[#1c2647] p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_260px] lg:grid-cols-[minmax(0,1fr)_300px]">
                                <div>
                                    <p className="text-sm font-bold leading-5 text-[#f2f2f3]/86">
                                        {t("card.innerTitle")}
                                    </p>
                                    <p className="mt-2 text-sm leading-[22px] text-[#f2f2f3]/86">
                                        {t("card.innerDescription")}
                                    </p>
                                </div>

                                <ul className="space-y-3">
                                    {bars.map((bar, index) => (
                                        <li key={bar.label}>
                                            <span className="text-xs leading-4 text-[#f2f2f3]/86">
                                                {bar.label}
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#c3c6ca]"
                                            >
                                                <span
                                                    className={`block h-full rounded-full ${bar.value >= 60 ? "bg-[#2f8bff]" : index === 2 ? "bg-[#838996]" : "bg-[#1aa5d3]"}`}
                                                    style={{
                                                        width: `${bar.value}%`,
                                                    }}
                                                />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
