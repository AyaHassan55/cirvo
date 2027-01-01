"use client";

import { useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, YAxis } from "recharts";

interface StatusChartProps {
    active: number;
    pending: number;
    other: number;
}

interface StatusChartPoint {
    label: string;
    active: number;
    pending: number;
    other: number;
}

const DAYS = 14;

/**
 * 100% stacked bars over the last 14 days, mirroring the Figma "Punctuality"
 * chart. Share percentages are derived from the platform overview totals.
 */
export function StatusChart({ active, pending, other }: StatusChartProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    const total = active + pending + other;
    let activeShare = 0;
    let pendingShare = 0;
    let otherShare = 0;

    if (total > 0) {
        activeShare = Math.round((active / total) * 100);
        pendingShare = Math.round((pending / total) * 100);
        otherShare = Math.max(0, 100 - activeShare - pendingShare);
    }

    const data: StatusChartPoint[] = Array.from(
        { length: DAYS },
        (_, index) => ({
            label: String(index + 1),
            active: activeShare,
            pending: pendingShare,
            other: otherShare,
        }),
    );

    const legend = [
        {
            label: t("overview.chart.legend.active"),
            color: "var(--dashboard-chart-blue)",
        },
        {
            label: t("overview.chart.legend.pending"),
            color: "var(--warning-500)",
        },
        {
            label: t("overview.chart.legend.other"),
            color: "var(--error-500)",
        },
    ];

    return (
        <section className="flex h-full flex-col gap-12 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("overview.chart.title")}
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

            <div
                className="h-[220px] w-full"
                role="img"
                aria-label={t("overview.chart.title")}
            >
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
                        <Bar
                            dataKey="active"
                            stackId="status"
                            fill="var(--dashboard-chart-blue)"
                            isAnimationActive={false}
                        />
                        <Bar
                            dataKey="pending"
                            stackId="status"
                            fill="var(--warning-600)"
                            isAnimationActive={false}
                        />
                        <Bar
                            dataKey="other"
                            stackId="status"
                            fill="var(--error-500)"
                            isAnimationActive={false}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
