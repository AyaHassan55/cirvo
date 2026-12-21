import { intlLocale } from "@/features/dashboard/shared/config/dates";

import type { AttendanceCalendarMonth } from "../types";

/** The design's week starts on Saturday. */
export const WEEKDAY_KEYS = [
    "sat",
    "sun",
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
] as const;

export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

/** Rounds a month up to complete weeks so the grid keeps its 7 columns. */
export function getCalendarCellCount(month: AttendanceCalendarMonth): number {
    const usedCells = month.leadingBlanks + month.days.length;
    return Math.ceil(usedCells / 7) * 7;
}

/** "December 2026" / "ديسمبر 2026" (Latin numerals in Arabic). */
export function formatMonthTitle(
    year: number,
    month: number,
    locale: string,
): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "long",
        year: "numeric",
    }).format(new Date(year, month - 1, 1));
}

/** "Nov 29" / "29 نوفمبر". */
export function formatSessionDate(isoDate: string, locale: string): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "short",
        day: "numeric",
    }).format(new Date(`${isoDate}T00:00:00`));
}

/** Full accessible label for a calendar day. */
export function formatDayLabel(isoDate: string, locale: string): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date(`${isoDate}T00:00:00`));
}
