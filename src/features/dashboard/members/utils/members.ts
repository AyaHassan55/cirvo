import type { User } from "@/lib/auth/auth.types";

import type {
    Member,
    MembersActionError,
    MembersErrorCode,
    MembersListResult,
    MembersPaginationMeta,
    MembersQueryParams,
    MemberStatus,
    MemberTeam,
} from "../types";

export const MEMBER_FILTER_TO_PARAMS: Record<
    MembersQueryParams extends never ? never : "all" | "mentors" | "students" | "pendingInvites",
    Pick<MembersQueryParams, "role" | "status">
> = {
    all: {},
    mentors: { role: "mentor" },
    students: { role: "student" },
    pendingInvites: { status: "invited" },
};

export const MEMBER_ROLE_OPTIONS = ["admin", "mentor", "student"] as const;

export const MEMBER_STATUS_TRANSLATION_KEYS: Record<MemberStatus, string> = {
    active: "members.status.active",
    invited: "members.status.invited",
    suspended: "members.status.suspended",
    deactivated: "members.status.deactivated",
};

export function isMemberStatus(value: string): value is MemberStatus {
    return (
        value === "active" ||
        value === "invited" ||
        value === "suspended" ||
        value === "deactivated"
    );
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Resolves the primary organization id from the session user. Supports both
 * the normalized `organizationId` field and the raw backend membership shape
 * (`organization.id`) so older sessions keep working.
 */
export function resolveOrganizationId(user: User | null): string | null {
    const membership = user?.memberships?.[0] as unknown;
    if (!isRecord(membership)) {
        return null;
    }

    if (
        typeof membership.organizationId === "string" &&
        membership.organizationId.length > 0
    ) {
        return membership.organizationId;
    }

    if (
        typeof membership.organization_id === "string" &&
        membership.organization_id.length > 0
    ) {
        return membership.organization_id;
    }

    if (
        isRecord(membership.organization) &&
        typeof membership.organization.id === "string" &&
        membership.organization.id.length > 0
    ) {
        return membership.organization.id;
    }

    return null;
}

export function normalizeMembersQueryParams(
    params: MembersQueryParams,
): MembersQueryParams {
    const search = params.search?.trim();
    const teamId = params.teamId?.trim();

    return {
        ...(params.role ? { role: params.role } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(search ? { search } : {}),
        ...(teamId ? { teamId } : {}),
        page: Math.max(1, Math.trunc(params.page)),
    };
}

/**
 * Professional initials fallback for member names in English and Arabic.
 * Uses the first letter of the first and last name, preserving Arabic letters.
 */
export function getMemberInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return "?";
    }

    const firstWord = Array.from(words[0]);
    const firstInitial = firstWord[0] ?? "";

    if (words.length === 1) {
        return firstInitial.toUpperCase();
    }

    const lastWord = Array.from(words[words.length - 1]);
    const lastInitial = lastWord[0] ?? "";

    return `${firstInitial}${lastInitial}`.toUpperCase();
}

const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTIONAL_COLOR_PATTERN =
    /^(?:rgb|rgba|hsl|hsla)\([0-9.,%\s/+-]+\)$/i;
const NAMED_COLOR_PATTERN = /^[a-z]{3,20}$/i;

/**
 * Backend avatar colors are trusted style inputs, but they still need to be
 * validated before being placed into inline SVG styles.
 */
export function getSafeAvatarColor(
    value: string | null | undefined,
    fallback: string,
): string {
    if (typeof value !== "string") {
        return fallback;
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return fallback;
    }

    if (
        HEX_COLOR_PATTERN.test(trimmed) ||
        FUNCTIONAL_COLOR_PATTERN.test(trimmed) ||
        NAMED_COLOR_PATTERN.test(trimmed)
    ) {
        return trimmed;
    }

    return fallback;
}

export function getValidAvatarFaceUrl(
    face: string | null | undefined,
): string | null {
    if (typeof face !== "string") {
        return null;
    }

    const trimmed = face.trim();
    if (!trimmed) {
        return null;
    }

    try {
        const url = new URL(trimmed);
        if (url.protocol === "http:" || url.protocol === "https:") {
            return url.toString();
        }
    } catch {
        return null;
    }

    return null;
}

export function normalizeHairStyle(hair: string | null | undefined): string {
    const value = hair?.trim().toLowerCase();
    switch (value) {
        case "curly":
        case "short":
        case "long":
        case "bun":
        case "wavy":
        case "straight":
        case "bald":
            return value;
        default:
            return "short";
    }
}

export function getMemberPresence(
    lastSeenAt: string | null,
): "online" | "offline" {
    if (!lastSeenAt) {
        return "offline";
    }

    const timestamp = Date.parse(lastSeenAt);
    if (Number.isNaN(timestamp)) {
        return "offline";
    }

    const fiveMinutes = 5 * 60 * 1000;
    return Date.now() - timestamp <= fiveMinutes ? "online" : "offline";
}

export function getPrimaryTeamName(member: Member): string | null {
    return member.teams[0]?.name ?? null;
}

export function getMemberTeamNames(member: Member): string[] {
    return member.teams.map((team) => team.name).filter(Boolean);
}

export function getUniqueMemberTeams(members: Member[]): MemberTeam[] {
    const teams = new Map<string, string>();
    for (const member of members) {
        for (const team of member.teams) {
            if (!teams.has(team.id)) {
                teams.set(team.id, team.name);
            }
        }
    }
    return Array.from(teams, ([id, name]) => ({ id, name }));
}

export function normalizeMembersPaginationMeta(
    meta: Partial<MembersPaginationMeta> | null | undefined,
): MembersPaginationMeta {
    return {
        currentPage: Math.max(1, meta?.currentPage ?? 1),
        lastPage: Math.max(1, meta?.lastPage ?? 1),
        perPage: Math.max(0, meta?.perPage ?? 0),
        total: Math.max(0, meta?.total ?? 0),
        from: typeof meta?.from === "number" ? meta.from : null,
        to: typeof meta?.to === "number" ? meta.to : null,
    };
}

export class MembersRequestError extends Error {
    code: MembersErrorCode;
    errors?: Record<string, string[]>;

    constructor(error: MembersActionError) {
        super(error.message);
        this.name = "MembersRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export type MembersFeedbackKey =
    | "created"
    | "createFailed"
    | "loadFailed"
    | "loadErrorTitle"
    | "retry"
    | "retrying"
    | "networkError"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "validation"
    | "noOrganization";

type FeedbackTranslator = (key: MembersFeedbackKey) => string;

export function getMembersErrorMessage(
    error: unknown,
    t: FeedbackTranslator,
    fallbackKey: "loadFailed" | "createFailed" = "loadFailed",
): string {
    if (error instanceof MembersRequestError) {
        switch (error.code) {
            case "UNAUTHORIZED":
                return t("unauthorized");
            case "FORBIDDEN":
                return t("forbidden");
            case "RATE_LIMIT":
                return t("rateLimited");
            case "NETWORK_ERROR":
                return t("networkError");
            case "NO_ORGANIZATION":
                return t("noOrganization");
            case "VALIDATION": {
                const firstError = error.errors
                    ? Object.values(error.errors).flat().find(Boolean)
                    : undefined;
                return firstError ?? t("validation");
            }
            case "INVALID_RESPONSE":
            case "SERVER_ERROR":
            default:
                return t(fallbackKey);
        }
    }

    return t(fallbackKey);
}

export function getFirstFieldError(
    errors: Record<string, string[]> | undefined,
): string | undefined {
    if (!errors) {
        return undefined;
    }

    for (const messages of Object.values(errors)) {
        const first = messages.find(Boolean);
        if (first) {
            return first;
        }
    }

    return undefined;
}

/** Maps backend validation field names to the create-member form fields. */
export function mapBackendFieldToFormField(
    field: string,
):
    | "name"
    | "phone"
    | "countryCode"
    | "role"
    | "status"
    | "reason"
    | null {
    switch (field) {
        case "name":
        case "user.name":
            return "name";
        case "phone":
        case "user.phone":
            return "phone";
        case "country":
        case "country_code":
            return "countryCode";
        case "role":
            return "role";
        case "status":
            return "status";
        case "reason":
            return "reason";
        default:
            return null;
    }
}

/** Used by tests and defensive consumers to check a normalized list result. */
export function isMembersListResult(
    value: unknown,
): value is MembersListResult {
    return (
        isRecord(value) &&
        Array.isArray(value.items) &&
        isRecord(value.meta)
    );
}
