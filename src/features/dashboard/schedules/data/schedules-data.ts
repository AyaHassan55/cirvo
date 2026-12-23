import { intlLocale } from "@/features/dashboard/shared/config/dates";

import type {
    ScheduleAudienceFilter,
    ScheduleEvent,
    ScheduleResource,
    ScheduledSessionResource,
} from "../types";
import {
    getScheduleWeekday,
    toScheduleGridDay,
} from "../schemas/schedule.schema";

/** Segmented-control options, left to right (Everyone · Mentors · Students). */
export const SCHEDULE_AUDIENCES: ScheduleAudienceFilter[] = [
    "all",
    "mentors",
    "students",
];

export function getCurrentWeekStart(): Date {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - ((date.getDay() + 1) % 7));
    return date;
}

/** Grid window: 9 AM → 9 PM, one 48px row per hour (Figma "Week grid"). */
export const GRID_START_HOUR = 9;
export const GRID_SLOTS = 13;
export const SLOT_PX = 48;
export const SLOT_MINUTES = 60;

/** The seven day indices of the design week, in grid order. */
export const WEEK_DAY_INDICES = [0, 1, 2, 3, 4, 5, 6] as const;

const EVENT_COLORS: ScheduleEvent["color"][] = [
    "violet",
    "blue",
    "teal",
    "office",
    "extra",
];

function toMinutes(value: string): number | null {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function getScheduleEvents(
    schedules: ScheduleResource[],
    weekStart: Date = getCurrentWeekStart(),
): ScheduleEvent[] {
    const weekDates = WEEK_DAY_INDICES.map((day) => {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + day);
        return toDateKey(date);
    });

    return schedules.flatMap((schedule) => {
        const start = toMinutes(schedule.startTime);
        const end = toMinutes(schedule.endTime);
        if (start === null || end === null || end <= start) return [];

        const scheduleDays =
            schedule.kind === "weekly"
                ? schedule.days
                      .filter((weekday) => weekday >= 1 && weekday <= 7)
                      .map(toScheduleGridDay)
                : (() => {
                      const weekday = getScheduleWeekday(schedule.startsOn);
                      const gridDay =
                          weekday === null ? null : toScheduleGridDay(weekday);
                      return gridDay === null ||
                          weekDates[gridDay] !== schedule.startsOn
                          ? []
                          : [gridDay];
                  })();
        const activeDays = scheduleDays.filter((gridDay) => {
            const date = weekDates[gridDay];
            return (
                date >= schedule.startsOn &&
                (!schedule.endsOn || date <= schedule.endsOn)
            );
        });
        const colorIndex = Array.from(schedule.id).reduce(
            (total, character) => total + character.charCodeAt(0),
            0,
        ) % EVENT_COLORS.length;
        const audience =
            schedule.membership?.role === "mentor"
                ? "mentors"
                : schedule.membership?.role === "student"
                  ? "students"
                  : undefined;

        return activeDays.map((day) => ({
            id: `${schedule.id}-${day}`,
            day,
            start,
            end,
            color: EVENT_COLORS[colorIndex],
            title: schedule.name,
            scheduleId: schedule.id,
            graceMinutes: schedule.graceMinutes,
            audience,
        }));
    });
}

/** "Sat 28" / "السبت 28" — weekday + day number of the week. */
export function formatDayLabel(
    dayIndex: number,
    locale: string,
    weekStart: Date = getCurrentWeekStart(),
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

export function formatScheduledSessionTimeRange(
    session: ScheduledSessionResource,
    locale: string,
): string {
    const start = new Date(session.startsAt);
    const end = new Date(session.endsAt);
    if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf())) {
        return `${session.startsAt} – ${session.endsAt}`;
    }

    const options: Intl.DateTimeFormatOptions = {
        hour: "numeric",
        minute: "2-digit",
    };
    if (session.timezone) options.timeZone = session.timezone;

    try {
        const formatter = new Intl.DateTimeFormat(intlLocale(locale), options);
        return `${formatter.format(start)} – ${formatter.format(end)}`;
    } catch {
        return `${session.startsAt} – ${session.endsAt}`;
    }
}
