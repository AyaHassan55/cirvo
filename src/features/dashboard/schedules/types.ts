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
