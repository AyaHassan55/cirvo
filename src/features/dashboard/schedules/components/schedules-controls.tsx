"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { SCHEDULE_AUDIENCES } from "../data/schedules-data";
import type { ScheduleAudienceFilter } from "../types";
import { SegmentedTabs } from "../../shared/components/segmented-tabs";

const AUDIENCE_LABEL_KEYS: Record<ScheduleAudienceFilter, string> = {
    all: "schedules.filter.everyone",
    mentors: "schedules.filter.mentors",
    students: "schedules.filter.students",
};

interface SchedulesControlsProps {
    filter: ScheduleAudienceFilter;
    onFilterChange: (filter: ScheduleAudienceFilter) => void;
    onNewSchedule: () => void;
}


export function SchedulesControls({
    filter,
    onFilterChange,
    onNewSchedule,
}: SchedulesControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">

            <SegmentedTabs
                options={SCHEDULE_AUDIENCES.map((option) => ({
                    value: option,
                    label: t(AUDIENCE_LABEL_KEYS[option]),
                }))}
                value={filter}
                onValueChange={onFilterChange}
                ariaLabel={t("schedules.filter.label")}
                variant="outlined"
                className="self-start sm:self-auto"
            />

            <Button
                variant="gradient"
                onClick={onNewSchedule}
                className="h-10 gap-2 rounded-8 px-4 font-readex text-[15px] leading-[1.3] font-medium"
            >
                <Plus aria-hidden className="size-6" />
                {t("schedules.newSchedule")}
            </Button>
        </div>
    );
}
