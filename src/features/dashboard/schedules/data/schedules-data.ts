import { intlLocale } from "@/features/dashboard/shared/config/dates";

import type {
    ScheduleAudienceFilter,
    ScheduleEvent,
    ScheduleHoliday,
} from "../types";

/** Segmented-control options, left to right (Everyone · Mentors · Students). */
export const SCHEDULE_AUDIENCES: ScheduleAudienceFilter[] = [
    "all",
    "mentors",
    "students",
];

/** The design week: Sat 28 Nov → Fri 4 Dec 2026 (local, avoids TZ day-shift). */
const WEEK_START = new Date(2026, 10, 28);

/** Grid window: 9 AM → 9 PM, one 48px row per hour (Figma "Week grid"). */
export const GRID_START_HOUR = 9;
export const GRID_SLOTS = 13;
export const SLOT_PX = 48;
export const SLOT_MINUTES = 60;

/** Teams offered by the dialog's "Members or team" select (shared `filter.*`). */
export const AUDIENCE_TEAM_KEYS = ["allTeams", "frontend", "backend", "uiux"];

/** Timezones offered by the dialog (identifiers are locale-neutral). */
export const TIMEZONES = [
    "Africa/Cairo",
    "Asia/Riyadh",
    "UTC",
    "Europe/London",
    "America/New_York",
];

/**
 * The ten mock sessions of the Figma frame — positions, colors and audiences
 * reproduce node 360:19852 exactly; swap for `GET /api/schedules` later.
 */
export const SCHEDULE_EVENTS: ScheduleEvent[] = [
    {
        id: "frontend-sat",
        day: 0,
        start: 540,
        end: 780,
        color: "violet",
        audience: "students",
        title: "frontend",
    },
    {
        id: "omar-office",
        day: 0,
        start: 840,
        end: 960,
        color: "office",
        audience: "mentors",
        title: "omarOffice",
    },
    {
        id: "frontend-sun",
        day: 1,
        start: 540,
        end: 780,
        color: "violet",
        audience: "students",
        title: "frontend",
    },
    {
        id: "uiux-sun",
        day: 1,
        start: 780,
        end: 1020,
        color: "teal",
        audience: "students",
        title: "uiux",
    },
    {
        id: "backend-mon",
        day: 2,
        start: 600,
        end: 840,
        color: "blue",
        audience: "students",
        title: "backend",
    },
    {
        id: "hany-office",
        day: 2,
        start: 900,
        end: 1020,
        color: "office",
        audience: "mentors",
        title: "hanyOffice",
    },
    {
        id: "backend-tue",
        day: 3,
        start: 600,
        end: 840,
        color: "blue",
        audience: "students",
        title: "backend",
    },
    {
        id: "extra-tue",
        day: 3,
        start: 960,
        end: 1050,
        color: "extra",
        audience: "students",
        title: "extra",
    },
    {
        id: "evening-tue",
        day: 3,
        start: 1080,
        end: 1320,
        color: "violet",
        audience: "students",
        title: "evening",
    },
    {
        id: "uiux-wed",
        day: 4,
        start: 780,
        end: 1020,
        color: "teal",
        audience: "students",
        title: "uiux",
    },
    {
        id: "evening-wed",
        day: 4,
        start: 1080,
        end: 1320,
        color: "violet",
        audience: "students",
        title: "evening",
    },
    {
        id: "layla-review",
        day: 5,
        start: 660,
        end: 780,
        color: "office",
        audience: "mentors",
        title: "laylaReview",
    },
];

/** The full-column "Public holiday" block on Thursday (2 PM – 5 PM). */
export const SCHEDULE_HOLIDAYS: ScheduleHoliday[] = [
    { id: "public-holiday", day: 5, start: 840, end: 1020 },
];

/** The seven day indices of the design week, in grid order. */
export const WEEK_DAY_INDICES = [0, 1, 2, 3, 4, 5, 6] as const;

/** The dialog's default weekday selection (Sat · Mon · Tue · Thu). */
export const DEFAULT_DAYS = [true, false, true, true, false, true, false];

/** "Sat" / "السبت" — weekday-only label for the dialog checkboxes. */
export function formatWeekdayShort(dayIndex: number, locale: string): string {
    const date = new Date(
        WEEK_START.getFullYear(),
        WEEK_START.getMonth(),
        WEEK_START.getDate() + dayIndex,
    );
    return new Intl.DateTimeFormat(intlLocale(locale), {
        weekday: "short",
    }).format(date);
}

/** Minutes-from-midnight → `<input type="time">` value ("18:00"). */
export function toTimeInputValue(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/** "18:00" → minutes-from-midnight (NaN-safe). */
export function fromTimeInputValue(value: string): number {
    const [hours, mins] = value.split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(mins)) return Number.NaN;
    return hours * 60 + mins;
}

/** "Sat 28" / "السبت 28" — weekday + day number of the week. */
export function formatDayLabel(
    dayIndex: number,
    locale: string,
    weekStart: Date = WEEK_START,
): string {
    const date = new Date(
        weekStart.getFullYear(),
        weekStart.getMonth(),
        weekStart.getDate() + dayIndex,
    );
    const tag = intlLocale(locale);
    const weekday = new Intl.DateTimeFormat(tag, { weekday: "short" }).format(date);
    const day = new Intl.DateTimeFormat(tag, { day: "numeric" }).format(date);
    return `${weekday} ${day}`;
}

/** "9 AM" / "9 ص" — hour label at the top of a grid row. */
export function formatHourLabel(hour: number, locale: string): string {
    const date = new Date(2026, 0, 1, hour);
    return new Intl.DateTimeFormat(intlLocale(locale), {
        hour: "numeric",
        hour12: true,
    }).format(date);
}

/** "9:00 AM – 1:00 PM" — the time line printed inside an event. */
export function formatTimeRange(
    start: number,
    end: number,
    locale: string,
): string {
    const format = (minutes: number) =>
        new Intl.DateTimeFormat(intlLocale(locale), {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60));

    return `${format(start)} – ${format(end)}`;
}
