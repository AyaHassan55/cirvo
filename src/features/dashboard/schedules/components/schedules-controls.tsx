"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { SCHEDULE_AUDIENCES } from "../data/schedules-data";
import type { ScheduleAudienceFilter } from "../types";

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

/**
 * Schedules toolbar (Figma "Frame 443"): the Everyone · Mentors · Students
 * segmented control and the gradient "New schedule" button.
 */
export function SchedulesControls({
    filter,
    onFilterChange,
    onNewSchedule,
}: SchedulesControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div
                role="group"
                aria-label={t("schedules.filter.label")}
                className="flex h-12 w-full max-w-[417px] items-center justify-center rounded-8 bg-card px-4 py-2"
            >
                <div className="flex w-full items-center justify-center gap-4 sm:gap-6">
                    {SCHEDULE_AUDIENCES.map((option) => {
                        const active = option === filter;

                        return (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onFilterChange(option)}
                                className={`flex min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-8 font-inter text-16 leading-5.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:w-[111px] sm:flex-none ${
                                    active
                                        ? "h-8 border border-primary-500 bg-dashboard-primary-selected text-gray-950"
                                        : "h-7.5 text-gray-400 hover:text-gray-950"
                                }`}
                            >
                                {t(AUDIENCE_LABEL_KEYS[option])}
                            </button>
                        );
                    })}
                </div>
            </div>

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
