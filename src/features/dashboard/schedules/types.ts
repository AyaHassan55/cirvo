/** Who a recurring session is for (segmented control on the Schedules page). */
export type ScheduleAudience = "mentors" | "students";

/** Segmented-control state: everyone, or a single audience. */
export type ScheduleAudienceFilter = "all" | ScheduleAudience;

/** Figma event fills — resolved to design tokens in `week-grid.tsx`. */
export type ScheduleEventColor =
    | "violet"
    | "blue"
    | "teal"
    | "office"
    | "extra";

/** i18n key suffixes under `dashboard.schedules.events.*`. */
export type ScheduleEventTitle =
    | "frontend"
    | "backend"
    | "uiux"
    | "evening"
    | "extra"
    | "omarOffice"
    | "hanyOffice"
    | "laylaReview"
    | "officeHoursOptional"
    | "projectReview";

/** One recurring block on the week grid (Figma "Event"). */
export interface ScheduleEvent {
    id: string;
    /** 0 = Sat … 6 = Fri — the design week starts on Saturday. */
    day: number;
    /** Minutes from midnight. */
    start: number;
    /** Minutes from midnight (exclusive end). */
    end: number;
    color: ScheduleEventColor;
    audience: ScheduleAudience;
    title: ScheduleEventTitle;
}

/** Full-width non-bookable day on the grid (Figma "Holiday"). */
export interface ScheduleHoliday {
    id: string;
    day: number;
    start: number;
    end: number;
}
