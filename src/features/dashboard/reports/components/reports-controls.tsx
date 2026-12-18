"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { REPORT_RANGES } from "../data/reports-data";
import type { ReportRange } from "../types";

const RANGE_LABEL_KEYS: Record<ReportRange, string> = {
    daily: "reports.range.daily",
    weekly: "reports.range.weekly",
    monthly: "reports.range.monthly",
};

/** Figma pill widths: Daily 75, Weekly 111, Monthly 111 (they shrink if tight). */
const RANGE_WIDTHS: Record<ReportRange, string> = {
    daily: "w-[75px]",
    weekly: "w-[111px]",
    monthly: "w-[111px]",
};

interface ReportsControlsProps {
    range: ReportRange;
    onRangeChange: (range: ReportRange) => void;
}

/**
 * Controls row (Figma "Frame 443"): the Daily/Weekly/Monthly segmented
 * control (Monthly active) plus the gradient "Email schedule" action.
 * The range is real state — both charts re-render on every selection.
 */
export function ReportsControls({ range, onRangeChange }: ReportsControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-6">
            <div
                role="group"
                aria-label={t("reports.range.label")}
                className="flex h-12 w-[417px] max-w-full items-center justify-center rounded-lg bg-card px-4 py-2"
            >
                <div className="flex w-full items-center justify-center gap-6">
                    {REPORT_RANGES.map((option) => {
                        const active = option === range;

                        return (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onRangeChange(option)}
                                className={cn(
                                    "flex h-[30px] items-center justify-center whitespace-nowrap rounded-lg font-inter text-16 leading-[22px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                                    RANGE_WIDTHS[option],
                                    active
                                        ? "h-8 border border-[#4f3fe3] bg-[#b8b5eb] text-gray-950"
                                        : "text-gray-400 hover:text-gray-950",
                                )}
                            >
                                {t(RANGE_LABEL_KEYS[option])}
                            </button>
                        );
                    })}
                </div>
            </div>

            <button
                type="button"
                onClick={() => toast(t("reports.email.queued"))}
                className="flex h-10 shrink-0 items-center justify-center rounded-lg px-4 py-2 font-readex text-15 font-medium leading-[19.5px] text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                style={{
                    backgroundImage:
                        "linear-gradient(90deg, #7e68ff 0%, #1aa5d3 50%, #2f8bff 100%)",
                }}
            >
                {t("reports.email.schedule")}
            </button>
        </div>
    );
}
