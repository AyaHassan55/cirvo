"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { REPORT_RANGES } from "../data/reports-data";
import type { ReportRange } from "../types";
import { Button } from "@/components/ui/button";

const RANGE_LABEL_KEYS: Record<ReportRange, string> = {
    daily: "reports.range.daily",
    weekly: "reports.range.weekly",
    monthly: "reports.range.monthly",
};


const RANGE_WIDTHS: Record<ReportRange, string> = {
    daily: "w-[75px]",
    weekly: "w-[111px]",
    monthly: "w-[111px]",
};

interface ReportsControlsProps {
    range: ReportRange;
    onRangeChange: (range: ReportRange) => void;
}


export function ReportsControls({ range, onRangeChange }: ReportsControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-6">
            <div
                role="group"
                aria-label={t("reports.range.label")}
                className="flex h-12 w-104.25 max-w-full items-center justify-center rounded-lg bg-card px-4 py-2"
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
                                    "flex h-7.5 items-center justify-center whitespace-nowrap rounded-lg font-inter text-16 leading-5.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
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


            <Button variant="gradient" size='xl'>
                {t("reports.email.schedule")}
            </Button>
        </div>
    );
}
