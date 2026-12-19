"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { REPORT_RANGES } from "../data/reports-data";
import type { ReportRange } from "../types";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "../../../shared/components/segmented-tabs";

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
            <Button variant="gradient" size='xl'>
                {t("reports.email.schedule")}
            </Button>
        </div>
    );
}
