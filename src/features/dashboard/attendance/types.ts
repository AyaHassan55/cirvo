/** Attendance statuses drawn in Figma (table pills + stat cards). */
export type AttendanceStatus = "ontime" | "late" | "pending" | "excused" | "absent" | "partial";

export type AttendanceRole = "mentor" | "student";

export type AttendanceTeam = "frontend" | "backend" | "uiux";

/** One row of the designed attendance table (Figma node 360:19105). */
export interface AttendanceRow {
    id: string;
    name: string;
    initials: string;
    role: AttendanceRole;
    team: AttendanceTeam;
    /** Session date this row belongs to — the date filter matches on it. */
    date: string;
    /** e.g. "9:00 AM – 1:00 PM". */
    scheduled: string;
    /** `null` renders the designed "—" placeholder. */
    firstJoin: string | null;
    /** Counted lateness in minutes (0 renders as "0"). */
    latenessMin: number;
    /** Formatted connected time, `null` renders the designed "—". */
    connectedLabel: string | null;
    /** Progress fill ratio — see `getAttendanceRows` for the design value. */
    connectedRatio: number;
    disconnects: number;
    status: AttendanceStatus;
}

/** One of the six designed stat cards. */
export interface AttendanceStat {
    id: string;
    /** next-intl key, e.g. `attendance.stats.onTime`. */
    labelKey: string;
    count: number;
    /** Pill dot/text color. */
    color: string;
    /** Solid pill background tint from the design. */
    background: string;
}

/** One `<select>` option: raw value + next-intl label key. */
export interface AttendanceFilterOption {
    value: string;
    labelKey: string;
}
