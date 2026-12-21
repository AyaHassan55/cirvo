import type {
    ScheduleEvent,
    ScheduleHoliday,
} from "@/features/dashboard/schedules/types";

/** Segmented control on the student schedule page. */
export type SchedulePeriod = "thisWeek" | "nextWeek";

/** One week rendered by the shared WeekGrid. */
export interface StudentScheduleWeek {
    period: SchedulePeriod;
    /** ISO date (`yyyy-mm-dd`) of the Saturday that starts the week. */
    weekStart: string;
    /** Day index (0 = Sat) highlighted as today, when the week contains it. */
    todayIndex?: number;
    events: ScheduleEvent[];
    holidays: ScheduleHoliday[];
}
