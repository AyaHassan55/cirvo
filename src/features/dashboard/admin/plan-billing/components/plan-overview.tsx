import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { USAGE_METRICS } from "../data/plan-billing-data";

/**
 * "Usage this month" metrics card (Figma 360:18634) beside the dark
 * "Current plan" card (Figma 360:18668). Stacked below `lg`, side by side
 * from `lg` up, with the dark card top-aligned as in the design.
 */
export function PlanOverview() {
    const t = useTranslations("dashboardAdminPlanBilling");

    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl border border-[#C3C6CA] bg-white p-5">
                <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                    {t("usage.title")}
                </h2>

                {USAGE_METRICS.map((metric) => (
                    <div key={metric.id} className="flex flex-col gap-1.5 pb-1.5">
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-inter text-14 leading-5 text-gray-950">
                                {t(`usage.metrics.${metric.id}`)}
                            </span>
                            <span
                                dir="ltr"
                                className="font-inter text-14 leading-5 text-gray-300"
                            >
                                {metric.value}
                            </span>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#C3C6CA]">
                            <div
                                className="h-full rounded-full bg-dashboard-plan-progress"
                                style={{ width: `${metric.ratio * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </section>

            <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl bg-dashboard-plan-card p-6">
                <p className="font-inter text-14 leading-5 text-gray-50 opacity-75">
                    {t("plan.label")}
                </p>
                <p className="font-inter text-24 font-bold leading-[30px] text-gray-50">
                    {t("plan.name")}
                </p>
                <p className="font-inter text-14 leading-5 text-gray-50 opacity-80">
                    {t("plan.detail")}
                </p>

                <div className="flex flex-wrap gap-2 pt-3">
                    <Button
                        type="button"
                        variant="gradient"
                        className="h-10 w-[213px] rounded-lg px-4 font-pjs text-14 font-semibold"
                    >
                        {t("plan.addPaymentMethod")}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 w-[159px] rounded-lg px-4 font-pjs text-14 font-semibold text-gray-400"
                    >
                        {t("plan.comparePlans")}
                    </Button>
                </div>
            </section>
        </div>
    );
}
