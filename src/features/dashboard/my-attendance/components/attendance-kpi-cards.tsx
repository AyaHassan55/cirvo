import type { ReactNode } from "react";
import { Triangle } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { AttendanceMetric } from "../types";

interface AttendanceKpiCardsProps {
    metrics: AttendanceMetric[];
}

/**
 * The dark gradient card from the design. `rtl:` flips the gradient so its
 * dark end always sits on the reading start side.
 */
const HIGHLIGHTED_CARD =
    "border-transparent bg-[linear-gradient(90deg,#0C193B_0%,#1B1F4A_55%,#0E7490_100%)] text-white rtl:bg-[linear-gradient(270deg,#0C193B_0%,#1B1F4A_55%,#0E7490_100%)]";

export async function AttendanceKpiCards({ metrics }: AttendanceKpiCardsProps) {
    const t = await getTranslations("dashboardMyAttendance");

    const formatValue = (metric: AttendanceMetric): ReactNode => {
        if (metric.total !== undefined) {
            // Explicit LTR keeps "22 / 23" from being reordered in Arabic.
            return (
                <bdi dir="ltr">
                    {metric.value} / {metric.total}
                </bdi>
            );
        }

        switch (metric.unit) {
            case "percent":
                return `${metric.value}%`;
            case "minutes":
                return t("kpis.units.minutes", { value: metric.value });
            case "hours":
                return t("kpis.units.hours", { value: metric.value });
            default:
                return String(metric.value);
        }
    };

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => {
                const highlighted = metric.highlighted === true;

                return (
                    <article
                        key={metric.id}
                        className={cn(
                            "flex min-h-[87px] flex-col justify-center gap-1 rounded-16 border px-5 py-3",
                            highlighted
                                ? HIGHLIGHTED_CARD
                                : "border-gray-200 bg-card",
                        )}
                    >
                        <p
                            className={cn(
                                "text-14 leading-5",
                                highlighted ? "text-white/80" : "text-gray-400",
                            )}
                        >
                            {t(`kpis.${metric.id}`)}
                        </p>

                        <p
                            className={cn(
                                "text-24 font-bold leading-8",
                                highlighted ? "text-white" : "text-gray-950",
                            )}
                        >
                            {formatValue(metric)}
                        </p>

                        {metric.delta !== undefined && (
                            <p
                                className={cn(
                                    "flex items-center gap-1 text-12 leading-4",
                                    highlighted
                                        ? "text-white"
                                        : "text-success-500",
                                )}
                            >
                                <Triangle
                                    aria-hidden
                                    strokeWidth={0}
                                    className={cn(
                                        "size-2 fill-current",
                                        metric.delta < 0 && "rotate-180",
                                    )}
                                />
                                <span aria-hidden>
                                    {Math.abs(metric.delta)}%
                                </span>
                                <span className="sr-only">
                                    {t("kpis.delta", {
                                        value: Math.abs(metric.delta),
                                    })}
                                </span>
                            </p>
                        )}
                    </article>
                );
            })}
        </div>
    );
}
