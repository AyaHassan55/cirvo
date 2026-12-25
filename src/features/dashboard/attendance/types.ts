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

/** Attendance manual correction form values. */
export interface AttendanceCorrectionFormValues {
    status: "on_time" | "late" | "absent" | "partial" | "excused";
    counted_late_minutes?: number | null;
    reason: string;
}

/** Review request form values. */
export interface ReviewRequestFormValues {
    attendance_session_id: string;
    reason: string;
}

/** One correction/review request item. */
export interface CorrectionRequest {
    id: string;
    kind: string;
    status: string;
    reason: string;
    requested_by: {
        id: string;
        name: string;
    };
    attendance: {
        id: string;
        membership: {
            id: string;
            role: string;
            user: {
                id: string;
                name: string;
            };
        };
        schedule_name: string;
        local_date: string;
        starts_at: string;
        ends_at: string;
        timezone: string;
        status: string;
    };
    created_at: string;
    resolved_at: string | null;
}

/** Correction request form values. */
export interface CorrectionRequestFormValues {
    attendance_session_id: string;
    reason: string;
}

/** One correction/review request item. */
export interface CorrectionRequest {
    id: string;
    kind: string;
    status: string;
    reason: string;
    requested_by: {
        id: string;
        name: string;
    };
    attendance: {
        id: string;
        membership: {
            id: string;
            role: string;
            user: {
                id: string;
                name: string;
            };
        };
        schedule_name: string;
        local_date: string;
        starts_at: string;
        ends_at: string;
        timezone: string;
        status: string;
    };
    created_at: string;
    resolved_at: string | null;
}
