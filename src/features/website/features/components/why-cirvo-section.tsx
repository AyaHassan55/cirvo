
import { getTranslations } from "next-intl/server";
import {
    Link2,
    CalendarCheck,
    Shield,
    ChartNoAxesCombined,
} from "lucide-react";

import { ComparisonCard } from "./comparison/comparison-card";
import type { ComparisonItem } from "./comparison/comparison-types";

const traditionalIcons = [
    Link2,
    CalendarCheck,
    Shield,
    ChartNoAxesCombined,
];

export async function WhyCirvoSection() {
    const t = await getTranslations("features.comparison");

    const traditionalItemsRaw = t.raw("traditional.items");

    if (!Array.isArray(traditionalItemsRaw)) {
        throw new Error(
            "features.comparison.traditional.items must be an array"
        );
    }

    const traditionalItems = traditionalItemsRaw.map((item, index) => ({
        ...item,
        icon: traditionalIcons[index],
    }));

    const cirvoItems = t.raw("cirvo.items") as ComparisonItem[];

    return (
        <section className="bg-[#F3F3F3] py-16 sm:py-20 lg:py-24">
            <div className="website-container">
                {/* Section Heading */}
                <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
                    <h2 className="text-2xl font-bold tracking-tight text-[#252525] sm:text-3xl">
                        {t("title")}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#68728A] sm:text-base">
                        {t("description")}
                    </p>
                </div>

                {/* Comparison Cards */}
                <div
                    dir="ltr"
                    className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 lg:gap-5"
                >
                    <div dir="auto">
                        <ComparisonCard
                            title={t("traditional.title")}
                            items={traditionalItems}
                            variant="traditional"
                        />
                    </div>

                    <div dir="auto">
                        <ComparisonCard
                            title={t("cirvo.title")}
                            items={cirvoItems}
                            variant="cirvo"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
