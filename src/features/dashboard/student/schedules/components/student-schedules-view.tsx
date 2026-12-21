"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { WeekGrid } from "@/features/dashboard/schedules/components/week-grid";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";

import { getStudentScheduleWeek } from "../data/schedules-data";
import type { SchedulePeriod } from "../types";

/**
 * Student "My schedule" (Figma 360:40679). Reuses the shared page header,
 * segmented control and the admin WeekGrid body.
 */
export function StudentSchedulesView() {
    const t = useTranslations("dashboardStudent.schedules");

    const [period, setPeriod] = useState<SchedulePeriod>("thisWeek");
    const week = getStudentScheduleWeek(period);
    const weekStart = new Date(`${week.weekStart}T00:00:00`);

    return (
        <div className="flex flex-col gap-6">
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    <SegmentedTabs<SchedulePeriod>
                        options={[
                            {
                                value: "thisWeek",
                                label: t("period.thisWeek"),
                            },
                            {
                                value: "nextWeek",
                                label: t("period.nextWeek"),
                            },
                        ]}
                        value={period}
                        onValueChange={setPeriod}
                        ariaLabel={t("period.label")}
                        variant="outlined"
                        className="h-10 w-fit max-w-none gap-1 rounded-8 px-1 py-1"
                        itemClassName="h-8 flex-none px-4 font-pjs text-14 data-[state=on]:border-gray-200 data-[state=on]:bg-white data-[state=on]:text-gray-950 dark:data-[state=on]:border-[#263147] dark:data-[state=on]:bg-[#1A2233]"
                    />
                }
            />

            <WeekGrid
                events={week.events}
                holidays={week.holidays}
                todayIndex={week.todayIndex}
                weekStart={weekStart}
                showGrace={false}
            />
        </div>
    );
}
