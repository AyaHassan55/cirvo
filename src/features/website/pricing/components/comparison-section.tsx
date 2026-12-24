import { getTranslations } from "next-intl/server";
import { FadeIn } from "@/features/website/components/shared/fade-in";
import type { PricingPlan } from "@/features/website/components/shared/pricing-types";

interface ComparisonCell {
    text: string;
    tone?: "positive" | "muted";
}

interface ComparisonRow {
    feature: string;
    cells: ComparisonCell[];
}

interface ComparisonGroup {
    title: string;
    rows: ComparisonRow[];
}

interface ComparisonTable {
    featureHeader: string;
    billingHeader: string;
}

interface ComparisonData {
    title: string;
    description: string;
    table: ComparisonTable;
    groups: ComparisonGroup[];
    footnote: string;
}

const FEATURED_PLAN_INDEX = 1;

const TONE_CLASSES: Record<NonNullable<ComparisonCell["tone"]>, string> = {
    positive: "text-[#4f3fe3]",
    muted: "text-[#838996]",
};

function cellClassName(cell: ComparisonCell): string {
    const tone = cell.tone ? TONE_CLASSES[cell.tone] : "text-[#202226]";

    return `text-base font-medium leading-[22px] ${tone}`;
}

export async function ComparisonSection() {
    const t = await getTranslations("pricing");
    const comparison = t.raw("comparison") as ComparisonData;
    const plans = t.raw("plans.monthly") as PricingPlan[];
    const monthlyPeriod = t("periods.monthly");

    return (
        <section className="bg-white py-16 sm:py-20 lg:py-[88px]">
            <div className="website-container">
                <FadeIn className="text-center">
                    <h2 className="text-[26px] font-bold leading-[32px] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                        {comparison.title}
                    </h2>

                    <p className="mt-4 text-base leading-7 text-[#5e678a] sm:text-lg">
                        {comparison.description}
                    </p>
                </FadeIn>

                <div className="mt-8 overflow-hidden rounded-3xl border border-[#dee3f0] bg-white">
                    <div className="hidden md:grid md:grid-cols-[13fr_9fr_9fr_9fr]">
                        <div className="flex min-h-[120px] flex-col justify-center bg-white px-6 py-3">
                            <span className="text-xl font-semibold leading-6 text-[#202226]">
                                {comparison.table.featureHeader}
                            </span>

                            <span className="mt-2 text-sm leading-5 text-[#838996]">
                                {comparison.table.billingHeader}
                            </span>
                        </div>

                        {plans.map((plan, index) => (
                            <div
                                key={plan.name}
                                className={`flex min-h-[120px] flex-col items-center justify-center gap-2 px-6 py-4 text-center ${index === FEATURED_PLAN_INDEX
                                        ? "bg-[#0e1530]"
                                        : "bg-white"
                                    }`}
                            >
                                {plan.badge && (
                                    <span className="text-xs font-medium leading-4 text-[#f2f2f3]">
                                        {plan.badge}
                                    </span>
                                )}

                                <span
                                    className={`text-xl font-semibold leading-6 ${index === FEATURED_PLAN_INDEX
                                            ? "text-[#f2f2f3]"
                                            : "text-[#202226]"
                                        }`}
                                >
                                    {plan.name}
                                </span>

                                <span
                                    className={`text-sm leading-5 ${index === FEATURED_PLAN_INDEX
                                            ? "text-[#f2f2f3]"
                                            : "text-[#838996]"
                                        }`}
                                >
                                    {`$${plan.price} / ${monthlyPeriod}`}
                                </span>
                            </div>
                        ))}
                    </div>

                    {comparison.groups.map((group) => (
                        <div key={group.title}>
                            <div className="bg-[#f2f2f3] px-6 py-3 text-sm font-semibold leading-5 text-[#202226]">
                                {group.title}
                            </div>

                            {group.rows.map((row) => (
                                <div
                                    key={row.feature}
                                    className="border-t border-[#dee3f0] md:grid md:grid-cols-[13fr_9fr_9fr_9fr]"
                                >
                                    <div className="px-6 pb-1 pt-3 text-sm font-medium leading-[22px] text-[#202226] md:flex md:items-center md:py-3.5 md:text-base">
                                        {row.feature}
                                    </div>

                                    {row.cells.map((cell, cellIndex) => (
                                        <div
                                            key={cellIndex}
                                            className={`flex items-center justify-between gap-4 border-t border-[#dee3f0] px-6 py-2.5 md:border-t-0 md:justify-center md:py-3.5 ${cellIndex === FEATURED_PLAN_INDEX
                                                    ? "bg-[#f2f2f3]"
                                                    : "bg-white"
                                                }`}
                                        >
                                            <span className="text-sm leading-5 text-[#838996] md:hidden">
                                                {plans[cellIndex]?.name}
                                            </span>

                                            <span className={cellClassName(cell)}>
                                                {cell.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

                <p className="mt-8 text-sm leading-5 text-[#838996]">
                    {comparison.footnote}
                </p>
            </div>
        </section>
    );
}
