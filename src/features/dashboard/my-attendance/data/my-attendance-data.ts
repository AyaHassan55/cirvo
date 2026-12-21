import type {
    AttendanceCalendarMonth,
    AttendanceMetric,
    AttendanceSession,
    MyAttendanceData,
    MyAttendanceDayStatus,
    MyAttendanceRole,
} from "../types";

/**
 * Temporary in-memory source for My Attendance.
 *
 * The UI only consumes `MyAttendanceData`. When the backend exists, replace
 * the getter at the bottom of this file with the real API call (and map its
 * response into the same shape) without touching any component.
 */

/** December statuses drawn in the Figma calendar, in day order. */
const DECEMBER_2026_STATUSES: MyAttendanceDayStatus[] = [
    "onTime", "onTime", "onTime", "late", "onTime", "none", "onTime",
    "onTime", "onTime", "absent", "onTime", "onTime", "none", "onTime",
    "onTime", "late", "onTime", "onTime", "partial", "onTime", "onTime",
    "none", "excused", "onTime", "onTime", "onTime", "none", "none",
    "none", "none", "none",
];

const DECEMBER_2026: AttendanceCalendarMonth = {
    year: 2026,
    month: 12,
    /**
     * The Figma frame fills the grid sequentially from the first cell, so the
     * mock mirrors it exactly. Real data can supply the real month offset.
     */
    leadingBlanks: 0,
    days: DECEMBER_2026_STATUSES.map((status, index) => {
        const day = index + 1;

        return {
            date: `2026-12-${String(day).padStart(2, "0")}`,
            day,
            status,
            isToday: day === 2,
        };
    }),
};

const MENTOR_METRICS: AttendanceMetric[] = [
    { id: "punctuality", value: 96, unit: "percent", delta: 2, highlighted: true },
    { id: "sessionsAttended", value: 22, total: 23 },
    { id: "avgLateness", value: 1, unit: "minutes" },
    { id: "connectedHours", value: 84, unit: "hours" },
];

const STUDENT_METRICS: AttendanceMetric[] = [
    { id: "punctuality", value: 92, unit: "percent", delta: 1, highlighted: true },
    { id: "sessionsAttended", value: 18, total: 20 },
    { id: "avgLateness", value: 4, unit: "minutes" },
    { id: "connectedHours", value: 62, unit: "hours" },
];

const MENTOR_SESSIONS: AttendanceSession[] = [
    {
        id: "frontend-cohort-morning",
        title: "Frontend cohort, 9:00 AM",
        date: "2026-11-29",
        status: "onTime",
    },
    {
        id: "office-hours",
        title: "Office hours, 2:00 PM",
        date: "2026-11-28",
        status: "onTime",
    },
    {
        id: "frontend-cohort-review",
        title: "Frontend cohort, 9:00 AM",
        date: "2026-11-28",
        status: "late",
        lateMinutes: 4,
    },
    {
        id: "project-review",
        title: "Project review, 6:00 PM",
        date: "2026-11-26",
        status: "onTime",
    },
    {
        id: "frontend-cohort-evening",
        title: "Frontend cohort, 6:00 PM",
        date: "2026-11-25",
        status: "excused",
    },
];

const STUDENT_SESSIONS: AttendanceSession[] = [
    {
        id: "frontend-standup",
        title: "Frontend standup, 10:00 AM",
        date: "2026-11-29",
        status: "onTime",
    },
    {
        id: "component-lab",
        title: "Component architecture lab, 12:30 PM",
        date: "2026-11-28",
        status: "late",
        lateMinutes: 7,
    },
    {
        id: "mentorship-check-in",
        title: "1:1 mentorship check-in, 4:00 PM",
        date: "2026-11-27",
        status: "onTime",
    },
    {
        id: "uiux-review",
        title: "UI/UX review, 1:00 PM",
        date: "2026-11-26",
        status: "partial",
    },
    {
        id: "office-hours-student",
        title: "Office hours, 2:00 PM",
        date: "2026-11-25",
        status: "absent",
    },
];

const MOCK_ATTENDANCE: Record<MyAttendanceRole, MyAttendanceData> = {
    mentor: {
        role: "mentor",
        metrics: MENTOR_METRICS,
        calendar: DECEMBER_2026,
        recentSessions: MENTOR_SESSIONS,
    },
    student: {
        role: "student",
        metrics: STUDENT_METRICS,
        calendar: DECEMBER_2026,
        recentSessions: STUDENT_SESSIONS,
    },
};

/**
 * Async from day one so it can stream behind Suspense exactly as it will
 * once it hits the network. No artificial delay.
 */
export async function getMyAttendanceData(
    role: MyAttendanceRole,
): Promise<MyAttendanceData> {
    return MOCK_ATTENDANCE[role];
}
