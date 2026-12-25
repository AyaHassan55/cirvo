"use client";

import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    Area,
    AreaChart,
    ReferenceDot,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { formatRangeLabel, PUNCTUALITY_DATA } from "../data/reports-data";
import type { ReportRange } from "../types";
import { ChartGridLines } from "./chart-grid-lines";

interface PunctualityTrendCardProps {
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
 * "Punctuality trend" (Figma card, r14): a straight-segment line with an
 * area fill over the five full-width grid lines — horizontal stroke gradient
 * `#7e68ff → #2f8bff → #1aa5d3`, vertical area gradient `#e7f2f8 → #a7c8d3`,
 * and a single dot on the first point only.
 */
export function PunctualityTrendCard({ range }: PunctualityTrendCardProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();

    const data = PUNCTUALITY_DATA[range].map((point, index) => ({
        ...point,
        index,
    }));
    const title = t("reports.charts.punctuality");
    const percentLabel = t("reports.charts.percent");

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-card p-5 font-inter">
            <div className="flex h-[22px] items-center justify-between">
                <h2 className="text-16 font-semibold leading-[22px] text-gray-950">
                    {title}
                </h2>
                <span className="text-14 font-medium leading-5 text-[#2f8bff]">
                    {percentLabel}
                </span>
            </div>

            <div
                className="relative h-[220px] w-[500px] max-w-full"
                role="img"
                aria-label={title}
            >
                <ChartGridLines />
                <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={data}
                            margin={{ top: 10, right: 10, bottom: 10, left: 10.4 }}
                        >
                            <defs>
                                <linearGradient
                                    id="reports-area-fill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop offset="0%" stopColor="#e7f2f8" />
                                    <stop offset="100%" stopColor="#a7c8d3" />
                                </linearGradient>
                                <linearGradient
                                    id="reports-line-stroke"
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="0"
                                >
                                    <stop offset="0%" stopColor="#7e68ff" />
                                    <stop offset="60%" stopColor="#2f8bff" />
                                    <stop offset="100%" stopColor="#1aa5d3" />
                                </linearGradient>
                            </defs>
                            {/* Number axis so points sit on the plot edges (Figma). */}
                            <XAxis
                                dataKey="index"
                                type="number"
                                domain={[0, data.length - 1]}
                                hide
                            />
                            <YAxis hide domain={[0, 100]} />
                            <Tooltip
                                cursor={{ stroke: "#c3c6ca" }}
                                contentStyle={TOOLTIP_STYLE}
                                labelFormatter={(label) => {
                                    const point = data[Number(label)];
                                    return point
                                        ? formatRangeLabel(point.date, range, locale)
                                        : "";
                                }}
                                formatter={(value) => [`${value}%`]}
                            />
                            <Area
                                type="linear"
                                dataKey="value"
                                stroke="url(#reports-line-stroke)"
                                strokeWidth={3}
                                fill="url(#reports-area-fill)"
                                dot={false}
                                isAnimationActive={false}
                            />
                            {/* Only the first point carries a dot in the design. */}
                            <ReferenceDot
                                x={0}
                                y={data[0]?.value ?? 0}
                                r={5}
                                fill="#2f8bff"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </section>
    );
}
