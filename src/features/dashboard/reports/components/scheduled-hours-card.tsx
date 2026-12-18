"use client";

import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatRangeLabel, HOURS_DATA } from "../data/reports-data";
import type { ReportRange } from "../types";
import { ChartGridLines } from "./chart-grid-lines";

interface ScheduledHoursCardProps {
    range: ReportRange;
}

const TOOLTIP_STYLE: CSSProperties = {
    backgroundColor: "#ffffff",
    border: "1px solid #c3c6ca",
    borderRadius: 8,
    boxShadow: "0 6px 16px rgba(12, 18, 51, 0.08)",
    fontSize: 12,
    lineHeight: "16px",
    color: "#202226",
};

/**
 * "Scheduled hours vs verified connected hours" (Figma card, r24): six
 * grouped bars — connected `#2f8bff` left, scheduled `#1b1f4a` right, 26px
 * wide with a 4px gap — over the five full-width grid lines.
 */
export function ScheduledHoursCard({ range }: ScheduledHoursCardProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();

    const data = HOURS_DATA[range];
    const title = t("reports.charts.hours");

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-24 border border-gray-200 bg-card p-5 font-inter">
            <h2 className="text-16 font-semibold leading-[22px] text-gray-950">
                {title}
            </h2>

            <div
                className="relative h-[220px] w-[500px] max-w-full"
                role="img"
                aria-label={title}
            >
                <ChartGridLines />
                <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 10, right: 8, bottom: 10, left: 12 }}
                            barGap={4}
                        >
                            <XAxis dataKey="date" hide />
                            <YAxis hide domain={[0, 200]} />
                            <Tooltip
                                cursor={{ fill: "rgba(27, 31, 74, 0.06)" }}
                                contentStyle={TOOLTIP_STYLE}
                                labelFormatter={(label) =>
                                    formatRangeLabel(String(label), range, locale)
                                }
                                formatter={(value, name) => [
                                    `${value}h`,
                                    name === "scheduled"
                                        ? t("reports.charts.scheduled")
                                        : t("reports.charts.connected"),
                                ]}
                            />
                            {/* Left bar = verified connected hours. */}
                            <Bar
                                dataKey="connected"
                                fill="#2f8bff"
                                barSize={26}
                                isAnimationActive={false}
                            />
                            {/* Right bar = scheduled hours. */}
                            <Bar
                                dataKey="scheduled"
                                fill="#1b1f4a"
                                barSize={26}
                                isAnimationActive={false}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </section>
    );
}
