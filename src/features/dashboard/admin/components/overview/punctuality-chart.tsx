"use client";

import { useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, YAxis } from "recharts";

import type { PunctualityPoint } from "../../data/overview-data";

interface PunctualityChartProps {
    data: PunctualityPoint[];
}

/**
 * 100% stacked bars over the last 14 days. Only 5 subtle grid lines, no axis
 * labels (matching Figma) — the legend in the header carries the meaning.
 */
export function PunctualityChart({ data }: PunctualityChartProps) {
    const t = useTranslations("dashboard");

    const legend = [
        { label: t("punctuality.legend.onTime"), color: "var(--dashboard-chart-blue)" },
        { label: t("punctuality.legend.late"), color: "var(--warning-500)" },
        { label: t("punctuality.legend.absent"), color: "var(--error-500)" },
    ];

    return (
        <section className="flex h-full flex-col gap-12 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("punctuality.title")}
                </h2>
                <div className="flex flex-wrap items-center gap-4">
                    {legend.map((entry) => (
                        <span
                            key={entry.label}
                            className="flex items-center gap-2 text-14 leading-5 text-foreground"
                        >
                            <span
                                aria-hidden
                                className="h-3 w-3 rounded-[2px]"
                                style={{ backgroundColor: entry.color }}
                            />
                            {entry.label}
                        </span>
                    ))}
                </div>
            </div>

            <div className="h-[220px] w-full" role="img" aria-label={t("punctuality.title")}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                        barCategoryGap="18%"
                    >
                        <CartesianGrid
                            stroke="var(--dashboard-chart-grid)"
                            strokeOpacity={0.6}
                            vertical={false}
                        />
                        {/* Hidden scale: 5 horizontal grid lines (0–100%). */}
                        <YAxis
                            hide
                            domain={[0, 100]}
                            ticks={[0, 25, 50, 75, 100]}
                        />
                        <Bar dataKey="onTime" stackId="day" fill="var(--dashboard-chart-blue)" isAnimationActive={false} />
                        <Bar dataKey="late" stackId="day" fill="var(--warning-600)" isAnimationActive={false} />
                        <Bar dataKey="absent" stackId="day" fill="var(--error-500)" isAnimationActive={false} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
