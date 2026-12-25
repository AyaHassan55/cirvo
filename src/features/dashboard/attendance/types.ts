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

/** Requested next-intl keys for unknown API statuses are handled separately. */

export interface AttendanceRecordFilters {
    from?: string;
    to?: string;
    status?: AttendanceStatus | "all";
    role?: AttendanceRole | "all";
    teamId?: string;
    workspaceId?: string;
}

export interface AttendanceDashboardFilters {
    from?: string;
    to?: string;
    teamId?: string;
    workspaceId?: string;
}

export interface AttendanceRecordResource {
    id: string;
    status: AttendanceStatus;
    /** Raw status returned by the backend, kept for display fallbacks. */
    rawStatus: string;
    /** Membership id (matches organization presence membership ids). */
    membershipId: string | null;
    memberId: string | null;
    memberName: string;
    memberRole: AttendanceRole | null;
    memberPhone: string | null;
    teamName: string | null;
    scheduleName: string | null;
    localDate: string;
    startsAt: string | null;
    endsAt: string | null;
    timezone: string | null;
    firstJoinAt: string | null;
    lastLeaveAt: string | null;
    countedLateSeconds: number;
    connectedSeconds: number;
    disconnectedSeconds: number;
    disconnectCount: number;
    earlyLeaveSeconds: number;
    finalizedAt: string | null;
    corrected: boolean;
}

export interface AttendanceRecordListResult {
    items: AttendanceRecordResource[];
}

export interface AttendanceDashboardTotals {
    onTime: number;
    late: number;
    absent: number;
    partial: number;
    excused: number;
    /** Backend pending-review count (`pending_review`, legacy `pending`). */
    pendingReview: number;
    /** Alias kept for existing Attendance UI consumers. */
    pending: number;
    expected: number;
    punctualityRate: number | null;
    attendanceRate: number | null;
    avgCountedLateSeconds: number | null;
}

export interface AttendanceDashboardDay {
    date: string;
    onTime: number;
    late: number;
    absent: number;
    punctualityRate: number | null;
}

export interface AttendanceDashboardTeam {
    id: string;
    name: string;
    punctualityRate: number | null;
}

export interface AttendanceDashboardSummary {
    from: string | null;
    to: string | null;
    totals: AttendanceDashboardTotals;
    days: AttendanceDashboardDay[];
    teams: AttendanceDashboardTeam[];
}

export type CorrectionRequestStatus = "pending" | "applied" | "dismissed";

export interface CorrectionRequestParty {
    id: string;
    name: string;
}

export interface CorrectionRequestAttendanceSummary {
    id: string;
    scheduleName: string | null;
    localDate: string | null;
    startsAt: string | null;
    endsAt: string | null;
    timezone: string | null;
    status: string | null;
    memberId: string | null;
    memberName: string | null;
    memberRole: string | null;
}

export interface CorrectionRequestItem {
    id: string;
    kind: string | null;
    status: string;
    reason: string;
    requestedBy: CorrectionRequestParty | null;
    attendance: CorrectionRequestAttendanceSummary | null;
    createdAt: string | null;
    resolvedAt: string | null;
}

export interface CorrectionRequestListResult {
    items: CorrectionRequestItem[];
}

export interface DismissCorrectionRequestInput {
    correctionRequestId: string;
    reason?: string | null;
}

export interface AttendanceCleanupSummary {
    sessions: number;
    presence: number;
    events: number;
    before: string;
}

export type AttendanceFeedbackKey =
    | "loadFailed"
    | "statsLoadFailed"
    | "exportFailed"
    | "requestsLoadFailed"
    | "dismissFailed"
    | "dismissed"
    | "cleanupFailed"
    | "cleanupDone"
    | "validation"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "notFound"
    | "retry"
    | "retrying";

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

/** One correction/review request item in the legacy snake_case shape. */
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
