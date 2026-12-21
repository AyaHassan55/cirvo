import type { SchedulePeriod, StudentScheduleWeek } from "../types";

/**
 * Temporary in-memory source for the student schedule page
 * (Figma 360:40679). Replace with the real API payload later; the view only
 * depends on `StudentScheduleWeek`.
 */
const STUDENT_SCHEDULE_WEEKS: Record<SchedulePeriod, StudentScheduleWeek> = {
    thisWeek: {
        period: "thisWeek",
        weekStart: "2026-11-28",
        todayIndex: 3,
        events: [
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
                id: "office-hours-sat",
                day: 0,
                start: 840,
                end: 960,
                color: "office",
                audience: "students",
                title: "officeHoursOptional",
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
                id: "frontend-tue",
                day: 3,
                start: 1080,
                end: 1320,
                color: "violet",
                audience: "students",
                title: "frontend",
            },
            {
                id: "project-review-wed",
                day: 4,
                start: 1080,
                end: 1200,
                color: "extra",
                audience: "students",
                title: "projectReview",
            },
            {
                id: "frontend-thu",
                day: 5,
                start: 1080,
                end: 1320,
                color: "violet",
                audience: "students",
                title: "frontend",
            },
        ],
        holidays: [],
    },
    nextWeek: {
        period: "nextWeek",
        weekStart: "2026-12-05",
        events: [
            {
                id: "next-frontend-sat",
                day: 0,
                start: 540,
                end: 780,
                color: "violet",
                audience: "students",
                title: "frontend",
            },
            {
                id: "next-backend-mon",
                day: 2,
                start: 600,
                end: 840,
                color: "blue",
                audience: "students",
                title: "backend",
            },
            {
                id: "next-office-tue",
                day: 3,
                start: 840,
                end: 960,
                color: "office",
                audience: "students",
                title: "officeHoursOptional",
            },
            {
                id: "next-project-wed",
                day: 4,
                start: 1080,
                end: 1200,
                color: "extra",
                audience: "students",
                title: "projectReview",
            },
            {
                id: "next-frontend-thu",
                day: 5,
                start: 1080,
                end: 1320,
                color: "violet",
                audience: "students",
                title: "frontend",
            },
        ],
        holidays: [],
    },
};

export function getStudentScheduleWeek(
    period: SchedulePeriod,
): StudentScheduleWeek {
    return STUDENT_SCHEDULE_WEEKS[period];
}
