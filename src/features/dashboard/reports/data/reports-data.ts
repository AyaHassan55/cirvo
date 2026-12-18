import { intlLocale } from "@/features/dashboard/shared/config/dates";

import type {
    HoursBar,
    PunctualityPoint,
    ReportRange,
    ReportRow,
} from "../types";

/** Segmented-control options, left to right (Figma: Daily · Weekly · Monthly). */
export const REPORT_RANGES: ReportRange[] = ["daily", "weekly", "monthly"];

/**
 * Scheduled vs verified connected hours per bucket (hours). The `monthly`
 * series reproduces Figma node 360:20108 exactly; the other ranges are
 * plausible mocks until the reports endpoint exists.
 */
const MONTHLY_HOURS: HoursBar[] = [
    { date: "2026-07-01T12:00:00", scheduled: 160, connected: 147.5 },
    { date: "2026-08-01T12:00:00", scheduled: 180, connected: 170 },
    { date: "2026-09-01T12:00:00", scheduled: 160, connected: 155 },
    { date: "2026-10-01T12:00:00", scheduled: 180, connected: 165 },
    { date: "2026-11-01T12:00:00", scheduled: 160, connected: 140 },
    { date: "2026-12-01T12:00:00", scheduled: 160, connected: 150 },
];

const WEEKLY_HOURS: HoursBar[] = [
    { date: "2026-12-14T12:00:00", scheduled: 160, connected: 150 },
    { date: "2026-12-15T12:00:00", scheduled: 175, connected: 168 },
    { date: "2026-12-16T12:00:00", scheduled: 170, connected: 160 },
    { date: "2026-12-17T12:00:00", scheduled: 180, connected: 170 },
    { date: "2026-12-18T12:00:00", scheduled: 175, connected: 166 },
    { date: "2026-12-19T12:00:00", scheduled: 140, connected: 132 },
    { date: "2026-12-20T12:00:00", scheduled: 120, connected: 110 },
];

const DAILY_HOURS: HoursBar[] = [
    { date: "2026-12-18T08:00:00", scheduled: 140, connected: 132 },
    { date: "2026-12-18T10:00:00", scheduled: 170, connected: 160 },
    { date: "2026-12-18T12:00:00", scheduled: 180, connected: 168 },
    { date: "2026-12-18T14:00:00", scheduled: 175, connected: 165 },
    { date: "2026-12-18T16:00:00", scheduled: 160, connected: 150 },
    { date: "2026-12-18T18:00:00", scheduled: 120, connected: 112 },
];

/** Punctuality trend (percent). `monthly` matches the 12 Figma points exactly. */
const MONTHLY_PUNCTUALITY: PunctualityPoint[] = [
    { date: "2026-01-01T12:00:00", value: 82.5 },
    { date: "2026-02-01T12:00:00", value: 75 },
    { date: "2026-03-01T12:00:00", value: 77.5 },
    { date: "2026-04-01T12:00:00", value: 70 },
    { date: "2026-05-01T12:00:00", value: 72.5 },
    { date: "2026-06-01T12:00:00", value: 65 },
    { date: "2026-07-01T12:00:00", value: 67.5 },
    { date: "2026-08-01T12:00:00", value: 57.5 },
    { date: "2026-09-01T12:00:00", value: 60 },
    { date: "2026-10-01T12:00:00", value: 50 },
    { date: "2026-11-01T12:00:00", value: 52.5 },
    { date: "2026-12-01T12:00:00", value: 45 },
];

const WEEKLY_PUNCTUALITY: PunctualityPoint[] = [
    { date: "2026-12-14T12:00:00", value: 80 },
    { date: "2026-12-15T12:00:00", value: 76 },
    { date: "2026-12-16T12:00:00", value: 74 },
    { date: "2026-12-17T12:00:00", value: 78 },
    { date: "2026-12-18T12:00:00", value: 72 },
    { date: "2026-12-19T12:00:00", value: 68 },
    { date: "2026-12-20T12:00:00", value: 71 },
];

const DAILY_PUNCTUALITY: PunctualityPoint[] = [
    { date: "2026-12-18T08:00:00", value: 85 },
    { date: "2026-12-18T09:00:00", value: 80 },
    { date: "2026-12-18T10:00:00", value: 78 },
    { date: "2026-12-18T11:00:00", value: 75 },
    { date: "2026-12-18T12:00:00", value: 72 },
    { date: "2026-12-18T13:00:00", value: 70 },
    { date: "2026-12-18T14:00:00", value: 68 },
    { date: "2026-12-18T15:00:00", value: 66 },
    { date: "2026-12-18T16:00:00", value: 64 },
    { date: "2026-12-18T17:00:00", value: 62 },
    { date: "2026-12-18T18:00:00", value: 60 },
    { date: "2026-12-18T19:00:00", value: 58 },
];

export const HOURS_DATA: Record<ReportRange, HoursBar[]> = {
    daily: DAILY_HOURS,
    weekly: WEEKLY_HOURS,
    monthly: MONTHLY_HOURS,
};

export const PUNCTUALITY_DATA: Record<ReportRange, PunctualityPoint[]> = {
    daily: DAILY_PUNCTUALITY,
    weekly: WEEKLY_PUNCTUALITY,
    monthly: MONTHLY_PUNCTUALITY,
};

/** The 10 rows of the "By member" table (Figma mock data). */
export const REPORT_ROWS: ReportRow[] = [
    {
        id: "omar-haddad",
        initials: "OH",
        name: "Omar Haddad",
        team: "frontend",
        role: "mentor",
        sessions: "20 / 20",
        punctuality: 98,
        avgLateness: "0 min",
        connected: "76h / 80h",
        leftEarly: 0,
    },
    {
        id: "sara-nabil",
        initials: "SN",
        name: "Sara Nabil",
        team: "frontend",
        role: "student",
        sessions: "19 / 20",
        punctuality: 91,
        avgLateness: "3 min",
        connected: "74h / 80h",
        leftEarly: 1,
    },
    {
        id: "youssef-kamal",
        initials: "YK",
        name: "Youssef Kamal",
        team: "backend",
        role: "student",
        sessions: "18 / 20",
        punctuality: 84,
        avgLateness: "6 min",
        connected: "72h / 80h",
        leftEarly: 2,
    },
    {
        id: "layla-mansour",
        initials: "LM",
        name: "Layla Mansour",
        team: "uiux",
        role: "mentor",
        sessions: "17 / 20",
        punctuality: 77,
        avgLateness: "0 min",
        connected: "70h / 80h",
        leftEarly: 0,
    },
    {
        id: "karim-saeed",
        initials: "KS",
        name: "Karim Saeed",
        team: "backend",
        role: "student",
        sessions: "20 / 20",
        punctuality: 92,
        avgLateness: "3 min",
        connected: "68h / 80h",
        leftEarly: 1,
    },
    {
        id: "nour-hassan",
        initials: "NH",
        name: "Nour Hassan",
        team: "uiux",
        role: "student",
        sessions: "19 / 20",
        punctuality: 85,
        avgLateness: "6 min",
        connected: "66h / 80h",
        leftEarly: 2,
    },
    {
        id: "hany-fathy",
        initials: "HF",
        name: "Hany Fathy",
        team: "backend",
        role: "mentor",
        sessions: "18 / 20",
        punctuality: 78,
        avgLateness: "0 min",
        connected: "64h / 80h",
        leftEarly: 0,
    },
    {
        id: "mariam-tarek",
        initials: "MT",
        name: "Mariam Tarek",
        team: "frontend",
        role: "student",
        sessions: "17 / 20",
        punctuality: 93,
        avgLateness: "3 min",
        connected: "76h / 80h",
        leftEarly: 1,
    },
    {
        id: "ahmed-samir",
        initials: "AS",
        name: "Ahmed Samir",
        team: "backend",
        role: "student",
        sessions: "20 / 20",
        punctuality: 86,
        avgLateness: "6 min",
        connected: "74h / 80h",
        leftEarly: 2,
    },
    {
        id: "farida-ali",
        initials: "FA",
        name: "Farida Ali",
        team: "uiux",
        role: "student",
        sessions: "19 / 20",
        punctuality: 79,
        avgLateness: "0 min",
        connected: "72h / 80h",
        leftEarly: 0,
    },
];

/**
 * Mock fetch seam for the by-member rows — swap for
 * `GET /api/reports/members` when the backend lands.
 */
export async function getReportRows(): Promise<ReportRow[]> {
    return REPORT_ROWS;
}

/** Locale-aware tooltip label for a chart anchor date and active range. */
export function formatRangeLabel(
    isoDate: string,
    range: ReportRange,
    locale: string,
): string {
    const date = new Date(isoDate);
    const options: Intl.DateTimeFormatOptions =
        range === "daily"
            ? { hour: "numeric" }
            : range === "weekly"
              ? { weekday: "short" }
              : { month: "short" };

    return new Intl.DateTimeFormat(intlLocale(locale), options).format(date);
}
