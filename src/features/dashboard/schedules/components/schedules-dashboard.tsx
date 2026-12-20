"use client";

import { useState } from "react";

import { SCHEDULE_EVENTS, SCHEDULE_HOLIDAYS } from "../data/schedules-data";
import type { ScheduleAudienceFilter } from "../types";
import { NewScheduleDialog } from "./new-schedule-dialog";
import { SchedulesControls } from "./schedules-controls";
import { WeekGrid } from "./week-grid";

/**
 * Schedules page body: the audience filter, the week grid it filters and the
 * "New schedule" dialog. Page heading stays in the shared `DashboardPageHeader`.
 */
export function SchedulesDashboard() {
    const [filter, setFilter] = useState<ScheduleAudienceFilter>("all");
    const [dialogOpen, setDialogOpen] = useState(false);

    const events =
        filter === "all"
            ? SCHEDULE_EVENTS
            : SCHEDULE_EVENTS.filter((event) => event.audience === filter);

    return (
        <>
            <SchedulesControls
                filter={filter}
                onFilterChange={setFilter}
                onNewSchedule={() => setDialogOpen(true)}
            />
            <WeekGrid events={events} holidays={SCHEDULE_HOLIDAYS} />
            {dialogOpen && (
                <NewScheduleDialog onClose={() => setDialogOpen(false)} />
            )}
        </>
    );
}
