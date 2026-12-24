/** Dashboards that share the My Attendance feature. */
export type MyAttendanceRole = "mentor" | "student";

/** Attendance state of a session or calendar day. */
export type MyAttendanceStatus =
    | "onTime"
    | "late"
    | "absent"
    | "excused"
    | "partial";

/** A calendar cell can additionally have no record at all. */
export type MyAttendanceDayStatus = MyAttendanceStatus | "none";

/** The four KPI cards drawn in the design. */
export type AttendanceMetricId =
    | "punctuality"
    | "sessionsAttended"
    | "avgLateness"
    | "connectedHours";

export type AttendanceMetricUnit = "percent" | "minutes" | "hours";

/** One KPI card. Values stay numeric so a real API can replace the mock. */
export interface AttendanceMetric {
    id: AttendanceMetricId;
    value: number;
    /** Present for counters such as "22 / 23". */
    total?: number;
    unit?: AttendanceMetricUnit;
    /** Percentage-point change versus the previous period. */
    delta?: number;
    /** Renders the dark gradient card from the design. */
    highlighted?: boolean;
}

export interface AttendanceCalendarDay {
    /** ISO date, `yyyy-mm-dd`. */
    date: string;
    day: number;
    status: MyAttendanceDayStatus;
    isToday?: boolean;
}

export interface AttendanceCalendarMonth {
    year: number;
    /** 1-12. */
    month: number;
    /** Empty cells before day 1, based on the configured week start. */
    leadingBlanks: number;
    days: AttendanceCalendarDay[];
}

export interface AttendanceSession {
    id: string;
    /** Backend-provided session name; never translated. */
    title: string;
    /** ISO date, `yyyy-mm-dd`. */
    date: string;
    status: MyAttendanceStatus;
    /** Only for late sessions; rendered inside the status pill. */
    lateMinutes?: number;
}

/** Everything the presentation layer needs for one role. */
export interface MyAttendanceData {
    role: MyAttendanceRole;
    metrics: AttendanceMetric[];
    calendar: AttendanceCalendarMonth;
    recentSessions: AttendanceSession[];
}
