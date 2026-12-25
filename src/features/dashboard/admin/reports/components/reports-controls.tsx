"use client";

import { useTranslations } from "next-intl";
import { REPORT_RANGES } from "../data/reports-data";
import type { ReportRange } from "../types";
import { SegmentedTabs } from "../../../shared/components/segmented-tabs";

const RANGE_LABEL_KEYS: Record<ReportRange, string> = {
    daily: "reports.range.daily",
    weekly: "reports.range.weekly",
    monthly: "reports.range.monthly",
};


interface ReportsControlsProps {
    range: ReportRange;
    onRangeChange: (range: ReportRange) => void;
}


export function ReportsControls({ range, onRangeChange }: ReportsControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-6">
            <SegmentedTabs
                options={REPORT_RANGES.map((option) => ({
                    value: option,
                    label: t(RANGE_LABEL_KEYS[option]),
                }))}
                value={range}
                onValueChange={onRangeChange}
                ariaLabel={t('reports.range.label')}
                variant="outlined"
            />
            <button
                type="button"
                onClick={() =>
                    document
                        .getElementById("report-settings")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="inline-flex h-12 items-center justify-center rounded-lg bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] px-4 text-14 font-medium text-white transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            >
                {t("reports.email.schedule")}
            </button>
        </div>
    );
}
