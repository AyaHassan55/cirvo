export const MEMBER_ROLES = ["admin", "mentor", "student"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const MEMBER_STATUSES = [
    "active",
    "invited",
    "suspended",
    "deactivated",
] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export const MEMBER_FILTERS = [
    "all",
    "mentors",
    "students",
    "pendingInvites",
] as const;
export type MemberFilter = (typeof MEMBER_FILTERS)[number];

export interface MemberAvatar {
    color: string | null;
    face: string | null;
    skin: string | null;
    hair: string | null;
    hair_color: string | null;
}

export interface MemberUser {
    id: string;
    name: string;
    phone: string | null;
    avatar: MemberAvatar | null;
}

export interface MemberTeam {
    id: string;
    name: string;
}

export interface Member {
    id: string;
    role: MemberRole;
    status: MemberStatus;
    user: MemberUser;
    teams: MemberTeam[];
    lastSeenAt: string | null;
    sessionsRevokedAt: string | null;
    createdAt: string;
}

export interface MembersPaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface MembersListResult {
    items: Member[];
    meta: MembersPaginationMeta;
}

export interface MembersQueryParams {
    role?: MemberRole;
    status?: MemberStatus;
    search?: string;
    teamId?: string;
    page: number;
}

export interface CreateMemberInput {
    name: string;
    phone: string;
    country?: string;
    role: MemberRole;
}

export interface UpdateMemberInput {
    role?: MemberRole;
    status?: MemberStatus;
    reason?: string | null;
}

export interface RevokeMemberSessionsInput {
    reason?: string | null;
}

export interface MentorshipResponse {
    teams: MemberTeam[];
    mentors: Member[];
    students: Member[];
}

export interface CreateMemberFormValues {
    name: string;
    phone: string;
    countryCode: string;
    role: MemberRole;
}

export type MembersErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "SERVER_ERROR"
    | "INVALID_RESPONSE"
    | "NO_ORGANIZATION";

export interface MembersActionError {
    code: MembersErrorCode;
    message: string;
    errors?: Record<string, string[]>;
}

export type MembersActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: MembersActionError };
