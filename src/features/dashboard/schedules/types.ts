import type { Member, MemberTeam } from "@/features/dashboard/members/types";

export type ScheduleKind = "weekly" | "one_off";
export type ScheduleAudience = "mentors" | "students";
export type ScheduleAudienceFilter = "all" | ScheduleAudience;
export type ScheduleEventColor = "violet" | "blue" | "teal" | "office" | "extra";

export interface ScheduleBreak {
    start: string;
    end: string;
}

/** Room response shape is not defined by the available backend contract. */
export type ScheduleRoomResource = Record<string, unknown>;

export interface ScheduleResource {
    id: string;
    name: string;
    kind: ScheduleKind;
    membership: Member | null;
    team: MemberTeam | null;
    room: ScheduleRoomResource | null;
    days: number[];
    startsOn: string;
    endsOn: string | null;
    startTime: string;
    endTime: string;
    timezone: string | null;
    graceMinutes: number;
    minAttendanceMinutes: number | null;
    breakMinutes: number;
    breaks: ScheduleBreak[];
    createdAt: string;
    updatedAt: string;
}

export interface SchedulePaginationLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface SchedulePaginationMeta {
    currentPage: number;
    from: number | null;
    lastPage: number;
    links: SchedulePaginationLink[];
    path: string;
    perPage: number;
    to: number | null;
    total: number;
}

export interface ScheduleListResult {
    items: ScheduleResource[];
    meta: SchedulePaginationMeta;
}

export type ScheduleExceptionKind = "leave" | "absence" | "holiday";

export interface CreateScheduleExceptionInput {
    kind: ScheduleExceptionKind;
    membershipId?: string | null;
    startsOn: string;
    endsOn: string;
    reason?: string | null;
}

export interface ScheduleExceptionFormValues {
    kind: ScheduleExceptionKind;
    membershipId: string;
    startsOn: string;
    endsOn: string;
    reason: string;
}

export interface ScheduleExceptionResource {
    id: string;
    kind: ScheduleExceptionKind;
    membership: Member | null;
    startsOn: string;
    endsOn: string;
    reason: string | null;
    createdAt: string;
}

export interface ScheduleExceptionListResult {
    items: ScheduleExceptionResource[];
    meta: SchedulePaginationMeta;
}

export interface ScheduleFilters {
    membershipId?: string;
    teamId?: string;
    search?: string;
    page: number;
}

export interface ScheduleExceptionFilters {
    from?: string;
    to?: string;
    membershipId?: string;
    page: number;
}

export type ScheduledSessionState = "scheduled" | "excused" | "cancelled";

export interface ScheduledSessionMembership {
    id: string;
    role: Member["role"];
    status: Member["status"];
    user: Member["user"];
    teams?: MemberTeam[];
    mentors?: unknown;
    lastSeenAt?: string | null;
    sessionsRevokedAt?: string | null;
    organization?: unknown;
    createdAt?: string | null;
}

export interface ScheduledSessionRoom {
    id?: string;
    name?: string;
    privacy?: string | null;
    guestsAllowed?: boolean | null;
    bounds?: unknown;
    floor?: unknown;
    microphoneAllowed?: boolean | null;
    cameraAllowed?: boolean | null;
    screenShareAllowed?: boolean | null;
    recordingAllowed?: boolean | null;
    members?: unknown;
    createdAt?: string | null;
}

export interface ScheduledSessionPolicy {
    name?: string | null;
    breaks?: ScheduleBreak[];
    endTime?: string | null;
    timezone?: string | null;
    startTime?: string | null;
    breakMinutes?: number | null;
    graceMinutes?: number | null;
    breakWindowMinutes?: number | null;
    minAttendanceMinutes?: number | null;
}

export interface ScheduledSessionRecording {
    id?: string;
    workspaceId?: string | null;
    roomId?: string | null;
    roomName?: string | null;
    startedBy?: unknown;
    status?: string | null;
    startedAt?: string | null;
    endedAt?: string | null;
    sizeBytes?: number | string | null;
    durationSeconds?: number | null;
    uploadStatus?: string | null;
    uploadAttempts?: number | null;
    uploadProgress?: number | null;
    nextAttemptAt?: string | null;
    lastError?: string | null;
    stopReason?: string | null;
    driveFileId?: string | null;
    driveUrl?: string | null;
    uploadedAt?: string | null;
    transcriptStatus?: string | null;
    transcriptError?: string | null;
    transcribedAt?: string | null;
    transcript?: unknown;
}

export interface ScheduledSessionResource {
    id: string;
    scheduleId: string;
    membership?: ScheduledSessionMembership | null;
    room?: ScheduledSessionRoom | null;
    localDate: string;
    startsAt: string;
    endsAt: string;
    timezone?: string | null;
    policy?: ScheduledSessionPolicy | null;
    state: ScheduledSessionState;
    exceptionId?: string | null;
    recordings?: ScheduledSessionRecording[] | null;
}

export interface ScheduledSessionFilters {
    from: string;
    to: string;
    membershipId?: string;
    teamId?: string;
    state?: ScheduledSessionState;
}

export interface ScheduledSessionListResult {
    items: ScheduledSessionResource[];
}

export interface CreateScheduleInput {
    kind: ScheduleKind;
    membershipId?: string;
    teamId?: string;
    name: string;
    days?: number[];
    startsOn: string;
    endsOn?: string | null;
    startTime: string;
    endTime: string;
    timezone?: string | null;
    graceMinutes?: number;
    minAttendanceMinutes?: number | null;
    breakMinutes?: number;
    roomId?: string | null;
}

export interface UpdateScheduleInput {
    name?: string;
    days?: number[];
    startsOn?: string;
    endsOn?: string | null;
    startTime?: string;
    endTime?: string;
    timezone?: string | null;
    graceMinutes?: number;
    minAttendanceMinutes?: number | null;
    breakMinutes?: number;
    roomId?: string | null;
    reason?: string | null;
}

export type ScheduleErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "SERVER_ERROR"
    | "INVALID_RESPONSE"
    | "NOT_FOUND"
    | "NO_ORGANIZATION";

export interface ScheduleActionError {
    code: ScheduleErrorCode;
    message: string;
    errors?: Record<string, string[]>;
}

export type ScheduleActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: ScheduleActionError };

/** Calendar event derived from a real API schedule. */
export interface ScheduleEvent {
    id: string;
    day: number;
    start: number;
    end: number;
    color: ScheduleEventColor;
    title: string;
    scheduleId: string;
    graceMinutes: number;
    audience?: ScheduleAudience;
}

export interface ScheduleHoliday {
    id: string;
    day: number;
    start: number;
    end: number;
}
