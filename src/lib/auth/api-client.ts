import "server-only";
import { formatPhoneForBackend } from "@/features/auth/utils/phone";
import type {
    Organization,
    OrganizationUpdateInput,
} from "@/features/organization-settings/types";
import type {
    CreateMemberInput,
    Member,
    MemberAvatar,
    MemberRole,
    MembersListResult,
    MembersQueryParams,
    MemberStatus,
    MemberTeam,
    MentorshipResponse,
    RevokeMemberSessionsInput,
    UpdateMemberInput,
} from "@/features/dashboard/members/types";
import type {
    CreateRoomInput,
    CreateWorkspaceInput,
    RoomBounds,
    RoomMember,
    RoomPrivacy,
    RoomResource,
    UpdateRoomInput,
    UpdateWorkspaceInput,
    WorkspaceFurniture,
    WorkspaceListResult,
    WorkspaceMap,
    WorkspaceMapRect,
    WorkspacePaginationLink,
    WorkspacePaginationMeta,
    WorkspaceResource,
    WorkspacesQueryParams,
} from "@/features/dashboard/admin/rooms/types";
import type {
    GuestWorldTokenPayload,
    MediaTokenPayload,
    MeetingMutePayload,
    OrganizationPresenceMember,
    PresenceAction,
    PresenceReportPayload,
    WorldTokenPayload,
} from "@/features/dashboard/shared/virtual-office/types/office-api.types";
import type {
    CreateScheduleInput,
    CreateScheduleExceptionInput,
    ScheduleBreak,
    ScheduleExceptionFilters,
    ScheduleExceptionKind,
    ScheduleExceptionListResult,
    ScheduleExceptionResource,
    ScheduleFilters,
    ScheduleKind,
    ScheduleListResult,
    SchedulePaginationLink,
    SchedulePaginationMeta,
    ScheduleResource,
    ScheduledSessionFilters,
    ScheduledSessionListResult,
    ScheduledSessionMembership,
    ScheduledSessionPolicy,
    ScheduledSessionRecording,
    ScheduledSessionResource,
    ScheduledSessionRoom,
    ScheduledSessionState,
    UpdateScheduleInput,
} from "@/features/dashboard/schedules/types";
import type {
    AttendanceCleanupSummary,
    AttendanceDashboardSummary,
    AttendanceRecordFilters,
    AttendanceRecordListResult,
    AttendanceRecordResource,
    AttendanceRole,
    AttendanceStatus,
    CorrectionRequestAttendanceSummary,
    CorrectionRequestItem,
    CorrectionRequestListResult,
    CorrectionRequestParty,
    DismissCorrectionRequestInput,
} from "@/features/dashboard/attendance/types";
import type {
    ReportDeliveryFilters,
    ReportDeliveryListResult,
    ReportDeliveryRecord,
    ReportRecipient,
    ReportRecipientInput,
    ReportSettings,
    ReportSettingsInput,
    ReportWeekday,
} from "@/features/dashboard/admin/reports/types";
import type {
    AuditLogEntry,
    AuditLogFilters,
    AuditLogListResult,
} from "@/features/dashboard/admin/audit-log/types/audit-log.types";
import {
    AuthError,
    type BackendCookieJar,
    type Membership,
    type SessionRecord,
    type User,
} from "./auth.types";
import {
    applyResponseCookies,
    cloneCookieJar,
    serializeCookieJar,
} from "./backend-cookie";
import { getBackendCookies } from "./backend-session";

const API_BASE = process.env.API?.replace(/\/$/, "");
const BACKEND_ORIGIN = (
    process.env.BACKEND_ORIGIN ?? "http://localhost:5173"
).replace(/\/$/, "");

if (!process.env.API) {
    console.warn(" API environment variable is not set. Using default URL.");
}

function getBackendRoot(): string {
    try {
        return new URL(API_BASE ?? "").origin;
    } catch {
        return BACKEND_ORIGIN;
    }
}

function decodeCookieValue(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

function applyStatefulHeaders(headers: Headers): void {
    if (!headers.has("Accept")) {
        headers.set("Accept", "application/json");
    }
    if (!headers.has("Accept-Language")) {
        headers.set("Accept-Language", "en");
    }
    // Laravel Sanctum treats the request as stateful (session cookie based)
    // only when Origin/Referer match the configured frontend origin.
    headers.set("Origin", BACKEND_ORIGIN);
    headers.set("Referer", `${BACKEND_ORIGIN}/`);
}

async function fetchCsrfCookies(
    cookieJar: BackendCookieJar,
): Promise<BackendCookieJar> {
    const csrfUrl = `${getBackendRoot()}/sanctum/csrf-cookie`;
    const headers = new Headers();
    applyStatefulHeaders(headers);

    const cookieHeader = serializeCookieJar(cookieJar);
    if (cookieHeader) {
        headers.set("Cookie", cookieHeader);
    }

    let response: Response;
    try {
        response = await fetch(csrfUrl, {
            method: "GET",
            headers,
            cache: "no-store",
        });
    } catch (error) {
        console.error("[auth] GET /sanctum/csrf-cookie network error:", error);
        throw new AuthApiError("Unable to reach the authentication service.", {
            code: "NETWORK_ERROR",
        });
    }

    if (!response.ok) {
        throw new AuthApiError(
            "Unable to initialize the authentication session.",
            {
                code: "SERVER_ERROR",
                status: response.status,
            },
        );
    }

    return applyResponseCookies(cookieJar, response);
}

export type AuthApiErrorCode =
    | "VALIDATION"
    | "RATE_LIMIT"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "SERVER_ERROR"
    | "NETWORK_ERROR"
    | "INVALID_RESPONSE";

export class AuthApiError extends Error {
    code: AuthApiErrorCode;
    status?: number;
    errors?: Record<string, string[]>;
    retryAfter?: number;

    constructor(
        message: string,
        options: {
            code: AuthApiErrorCode;
            status?: number;
            errors?: Record<string, string[]>;
            retryAfter?: number;
        },
    ) {
        super(message);
        this.name = "AuthApiError";
        this.code = options.code;
        this.status = options.status;
        this.errors = options.errors;
        this.retryAfter = options.retryAfter;
    }
}

export type FetchAuthOptions = RequestInit & {
    /**
     * Explicit backend cookie jar. When omitted, the jar is read from the
     * encrypted NextAuth JWT for the current request.
     */
    backendCookies?: BackendCookieJar;
    /**
     * Skip Laravel Sanctum CSRF bootstrap/retry. Used for isolated guest
     * endpoints authenticated with a guest session bearer credential rather
     * than the member session cookie jar.
     */
    skipCsrf?: boolean;
};

export interface AuthFetchResult {
    response: Response;
    cookies: BackendCookieJar;
}

async function readErrorBody(response: Response): Promise<{
    message?: string;
    errors?: Record<string, string[]>;
    retryAfter?: number | string;
    retry_after?: number | string;
}> {
    return response.json().catch(() => ({}));
}

/**
 * Server-side fetch wrapper for the backend API.
 *
 * Backend authentication uses session cookies rather than bearer tokens.
 * Cookies received from login/OTP are stored in the encrypted NextAuth JWT
 * and forwarded here via the Cookie header. Cookies captured from responses
 * are returned so callers can persist rotated session cookies server-side.
 */
export async function fetchAuth(
    endpoint: string,
    options: FetchAuthOptions = {},
): Promise<AuthFetchResult> {
    const { backendCookies: explicitCookies, skipCsrf = false, ...requestOptions } =
        options;
    let cookieJar =
        explicitCookies !== undefined
            ? cloneCookieJar(explicitCookies)
            : await getBackendCookies();

    const url = `${API_BASE}${endpoint}`;
    const method = (requestOptions.method ?? "GET").toUpperCase();
    const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

    // Laravel Sanctum requires a CSRF cookie/token for stateful mutations.
    if (isMutation && !skipCsrf && !cookieJar["XSRF-TOKEN"]) {
        cookieJar = await fetchCsrfCookies(cookieJar);
    }

    const cookieHeader = serializeCookieJar(cookieJar);
    const headers = new Headers(requestOptions.headers);
    if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    applyStatefulHeaders(headers);
    if (cookieHeader) {
        headers.set("Cookie", cookieHeader);
    }
    if (isMutation && !skipCsrf && cookieJar["XSRF-TOKEN"]) {
        headers.set(
            "X-XSRF-TOKEN",
            decodeCookieValue(cookieJar["XSRF-TOKEN"]),
        );
    }

    const defaultOptions: RequestInit = {
        ...requestOptions,
        headers,
    };

    let response: Response;
    try {
        response = await fetch(url, defaultOptions);
    } catch (error) {
        console.error(`[auth] ${method} ${endpoint} network error:`, error);
        throw new AuthApiError("Unable to reach the authentication service.", {
            code: "NETWORK_ERROR",
        });
    }

    // Laravel Sanctum: an expired CSRF token returns 419. Refresh the CSRF
    // cookie and retry the mutation once, as required by the API contract.
    if (isMutation && !skipCsrf && response.status === 419) {
        cookieJar = await fetchCsrfCookies(cookieJar);
        const retryCookieHeader = serializeCookieJar(cookieJar);
        if (retryCookieHeader) {
            headers.set("Cookie", retryCookieHeader);
        } else {
            headers.delete("Cookie");
        }
        if (cookieJar["XSRF-TOKEN"]) {
            headers.set(
                "X-XSRF-TOKEN",
                decodeCookieValue(cookieJar["XSRF-TOKEN"]),
            );
        } else {
            headers.delete("X-XSRF-TOKEN");
        }

        try {
            response = await fetch(url, { ...defaultOptions, headers });
        } catch (error) {
            console.error(
                `[auth] ${method} ${endpoint} network error on CSRF retry:`,
                error,
            );
            throw new AuthApiError(
                "Unable to reach the authentication service.",
                {
                    code: "NETWORK_ERROR",
                },
            );
        }
    }

    const cookies = applyResponseCookies(cookieJar, response);

    if (response.ok) {
        return { response, cookies };
    }

    const errorData = await readErrorBody(response);

    if (process.env.NODE_ENV === "development") {
        console.error(`[auth] ${method} ${endpoint} failed`, {
            status: response.status,
            message: errorData.message,
            errors: errorData.errors,
        });
    }

    // Handle rate limiting (429)
    if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterValue =
            errorData.retryAfter ??
            errorData.retry_after ??
            retryAfterHeader ??
            undefined;
        const retryAfterNumber =
            retryAfterValue !== undefined && retryAfterValue !== null
                ? Number(retryAfterValue)
                : undefined;
        const retryAfter =
            retryAfterNumber !== undefined &&
            Number.isFinite(retryAfterNumber) &&
            retryAfterNumber > 0
                ? Math.ceil(retryAfterNumber)
                : undefined;

        throw new AuthApiError(
            errorData.message || "Too many requests. Please try again later.",
            {
                code: "RATE_LIMIT",
                status: response.status,
                retryAfter,
            },
        );
    }

    // Handle validation / invalid credentials (422)
    if (response.status === 422) {
        throw new AuthApiError(errorData.message || "Validation failed", {
            code: "VALIDATION",
            status: response.status,
            errors: errorData.errors || {},
        });
    }

    // Handle unauthorized (401)
    if (response.status === 401) {
        throw new AuthApiError(
            errorData.message || "Session expired. Please log in again.",
            {
                code: "UNAUTHORIZED",
                status: response.status,
            },
        );
    }

    // Handle forbidden (403)
    if (response.status === 403) {
        throw new AuthApiError(
            errorData.message || "You do not have access to this resource.",
            {
                code: "FORBIDDEN",
                status: response.status,
            },
        );
    }

    // Handle general / server errors (5xx, etc.)
    throw new AuthApiError(
        errorData.message || "An unexpected error occurred.",
        {
            code: "SERVER_ERROR",
            status: response.status,
            errors: errorData.errors,
        },
    );
}

type BackendUserPayload = {
    id: string;
    name?: string | null;
    phone?: string | null;
    email?: string | null;
    is_platform_admin?: boolean;
    isPlatformAdmin?: boolean;
    two_factor_enabled?: boolean;
    twoFactorEnabled?: boolean;
    two_factor_required?: boolean;
    twoFactorRequired?: boolean;
    avatar?: User["avatar"];
    memberships?: User["memberships"];
    support_access?: User["supportAccess"];
    supportAccess?: User["supportAccess"];
};
function isBackendUserPayload(value: unknown): value is BackendUserPayload {
    if (
        typeof value !== "object" ||
        value === null ||
        !("id" in value) ||
        typeof value.id !== "string" ||
        value.id.length === 0
    ) {
        return false;
    }

    return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Backend memberships embed the organization as `organization: { id, ... }`.
 * Normalize them to the shared Membership shape so organization-scoped
 * requests can resolve the active organization id from the session.
 */
function normalizeMembership(value: unknown): Membership | null {
    if (!isRecord(value)) {
        return null;
    }

    const organization = isRecord(value.organization) ? value.organization : null;
    const organizationId =
        typeof value.organizationId === "string" && value.organizationId
            ? value.organizationId
            : typeof value.organization_id === "string" && value.organization_id
              ? value.organization_id
              : organization && typeof organization.id === "string"
                ? organization.id
                : null;

    if (
        typeof value.id !== "string" ||
        !organizationId ||
        typeof value.role !== "string"
    ) {
        return null;
    }

    return {
        id: value.id,
        role: value.role,
        organizationId,
        joinedAt:
            typeof value.created_at === "string"
                ? value.created_at
                : typeof value.joinedAt === "string"
                  ? value.joinedAt
                  : "",
    };
}

function normalizeMemberships(value: unknown): Membership[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map(normalizeMembership)
        .filter((membership): membership is Membership => membership !== null);
}

/**
 * Normalizes a backend user payload into the shared User shape.
 * Supports both snake_case and camelCase payloads from the backend.
 */
export function normalizeBackendUser(value: unknown): User | null {
    if (!isBackendUserPayload(value)) {
        return null;
    }

    const user = value;

    return {
        id: user.id,
        name: user.name ?? null,
        phone: user.phone ?? null,
        email: user.email ?? null,
        isPlatformAdmin:
            user.is_platform_admin === true || user.isPlatformAdmin === true,
        twoFactorEnabled:
            user.two_factor_enabled === true || user.twoFactorEnabled === true,
        twoFactorRequired:
            user.two_factor_required === true || user.twoFactorRequired === true,
        avatar: user.avatar ?? null,
        memberships: normalizeMemberships(user.memberships),
        supportAccess: Array.isArray(user.support_access)
            ? user.support_access
            : Array.isArray(user.supportAccess)
              ? user.supportAccess
              : [],
    };
}

export async function login(
    phone: string,
    country: string,
    password: string,

): Promise<
    | {
          status: "success";
          user: unknown;
          backendCookies: BackendCookieJar;
      }
    | { status: "otp_required"; backendCookies: BackendCookieJar }
> {
    
    const body = {
        phone: formatPhoneForBackend(phone, country),
        password,
    };
    const { response, cookies } = await fetchAuth("/auth/login", {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(body),
        // Start a fresh backend session for login instead of reusing stale cookies.
        backendCookies: {},
    });

    if (response.status === 202) {
        return { status: "otp_required", backendCookies: cookies };
    }

    const payload: unknown = await response.json().catch(() => null);
    if (
        typeof payload !== "object" ||
        payload === null ||
        !("data" in payload)
    ) {
        throw new AuthApiError("Login response did not include a user.", {
            code: "SERVER_ERROR",
            status: response.status,
        });
    }

    return { status: "success", user: payload.data, backendCookies: cookies };
}

/**
 * Verify the OTP code sent to the user's phone.
 * Only after successful verification should the NextAuth session be established.
 */
export async function verifyLoginOtp(
    code: string,
    backendCookies: BackendCookieJar = {},
) {
    const { response, cookies } = await fetchAuth("/auth/login/verify", {
        method: "POST",
        body: JSON.stringify({ code }),
        backendCookies,
    });

    if (response.status === 200) {
        const data = await response.json();
        return {
            status: "verified" as const,
            data: data.data,
            backendCookies: cookies,
        };
    }

    throw new AuthApiError("Verification failed. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Resend the login OTP code using the pending backend session cookie.
 */
export async function resendLoginOtp(
    backendCookies: BackendCookieJar = {},
): Promise<{
    status: "resent";
    message: string;
    backendCookies: BackendCookieJar;
}> {
    const { response, cookies } = await fetchAuth("/auth/login/code", {
        method: "POST",
        backendCookies,
    });

    if (response.status === 202) {
        const data = await response.json().catch(() => ({}));
        return {
            status: "resent",
            message: data.message || "New code sent",
            backendCookies: cookies,
        };
    }

    throw new AuthApiError("Failed to resend code. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Log out the user by calling the backend logout endpoint with the backend
 * session cookie captured at login.
 *
 * @returns Promise resolving to logout result
 */
export async function logout() {
    try {
        const { response } = await fetchAuth("/auth/logout", {
            method: "POST",
        });

        if (response.status === 204 || response.status === 200) {
            return { status: "success" };
        }

        const data = await response.json().catch(() => ({}));
        throw new AuthApiError(data.message || "Logout failed.", {
            code: "SERVER_ERROR",
            status: response.status,
        });
    } catch (error) {
        if (error instanceof AuthApiError && error.status === 401) {
            // Session already expired, proceed with local cleanup
            return { status: "session_expired" };
        }
        throw error;
    }
}

/**
 * Send password reset code (triggers OTP via SMS).
 * Always returns 202, even if the phone is not registered,
 * to avoid revealing whether an account exists.
 *
 * @param phone - International phone format
 * @param country - Two-letter country code
 */
export async function sendPasswordCode(phone: string, country: string) {
    const { response } = await fetchAuth("/auth/password/code", {
        method: "POST",
        body: JSON.stringify({
            phone: formatPhoneForBackend(phone, country),
        }),
        backendCookies: {},
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 202 || response.status === 200) {
        return { status: "sent", message: data.message || "Code sent" };
    }

    if (response.status === 429) {
        throw new AuthApiError(data.message || "Rate limit exceeded.", {
            code: "RATE_LIMIT",
            status: response.status,
        });
    }

    throw new AuthApiError("Failed to send code. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Reset password using the verification code.
 *
 * @param code - 6-digit OTP code
 * @param phone - International phone format
 * @param country - Two-letter country code
 * @param password - New password
 * @param passwordConfirmation - Confirm new password
 */
export async function resetPassword(
    code: string,
    phone: string,
    country: string,
    password: string,
    passwordConfirmation: string,
) {
    const { response } = await fetchAuth("/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({
            code,
            phone: formatPhoneForBackend(phone, country),
            password,
            password_confirmation: passwordConfirmation,
        }),
        backendCookies: {},
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 200) {
        return { status: "success" };
    }

    if (response.status === 422) {
        throw new AuthApiError(data.message || "Password reset failed", {
            code: "VALIDATION",
            status: response.status,
            errors: data.errors || {},
        });
    }

    if (response.status === 429) {
        throw new AuthApiError(data.message || "Rate limit exceeded.", {
            code: "RATE_LIMIT",
            status: response.status,
        });
    }

    throw new AuthApiError("Failed to reset password. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Register a new company/organization.
 * Creates a pending organization that requires platform-admin approval.
 *
 * @param values - Registration form values
 */
export async function registerCompany(values: {
    company_name: string;
    name: string;
    phone: string;
    country: string;
    password: string;
    password_confirmation: string;
    student_count: string;
    timezone?: string;
    terms: string;
}) {
    const { country, ...registrationValues } = values;
    const { response } = await fetchAuth("/auth/register", {
        method: "POST",
        body: JSON.stringify({
            ...registrationValues,
            phone: formatPhoneForBackend(values.phone, country),
        }),
        backendCookies: {},
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 201) {
        return { status: "success", data };
    }

    if (response.status === 422) {
        throw new AuthApiError(data.message || "Registration failed", {
            code: "VALIDATION",
            status: response.status,
            errors: data.errors || {},
        });
    }

    if (response.status === 429) {
        throw new AuthApiError(data.message || "Rate limit exceeded.", {
            code: "RATE_LIMIT",
            status: response.status,
        });
    }

    throw new AuthApiError("Registration failed. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Get the current authenticated user from the backend using the stored
 * backend session cookie. Returns null if not authenticated (401).
 */
export async function getMe(): Promise<User | null> {
    try {
        const { response } = await fetchAuth("/me", {
            method: "GET",
        });

        if (response.status === 200) {
            const data = await response.json().catch(() => null);
            if (
                data &&
                typeof data === "object" &&
                "data" in data
            ) {
                return normalizeBackendUser(data.data);
            }
            return null;
        }

        return null;
    } catch (error) {
        if (error instanceof AuthApiError && error.code === "UNAUTHORIZED") {
            return null;
        }
        throw error;
    }
}

function isOrganizationResource(value: unknown): value is Organization {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        typeof value.slug === "string" &&
        typeof value.timezone === "string" &&
        typeof value.status === "string" &&
        typeof value.min_attendance_percent === "number" &&
        isRecord(value.rules) &&
        isRecord(value.settings) &&
        typeof value.ai_transcripts_available === "boolean" &&
        typeof value.created_at === "string"
    );
}

async function parseOrganizationResponse(
    response: Response,
): Promise<Organization> {
    const payload: unknown = await response.json().catch(() => null);

    if (isRecord(payload) && isOrganizationResource(payload.data)) {
        return payload.data;
    }

    throw new AuthApiError("Invalid organization response.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Get an organization resource (GET /orgs/{organization}).
 * Requires an authenticated organization member.
 */
export async function getOrganization(
    organizationId: string,
): Promise<Organization> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );

    return parseOrganizationResponse(response);
}

/**
 * Update an organization resource (PATCH /orgs/{organization}).
 * Requires an authenticated organization admin. The backend merges the flat
 * `settings` fields with existing keys such as `settings.reports`.
 */
export async function updateOrganization(
    organizationId: string,
    input: OrganizationUpdateInput,
): Promise<Organization> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        },
    );

    return parseOrganizationResponse(response);
}

const MEMBER_ROLE_VALUES = new Set<MemberRole>([
    "admin",
    "mentor",
    "student",
]);
const MEMBER_STATUS_VALUES = new Set<MemberStatus>([
    "active",
    "invited",
    "suspended",
    "deactivated",
]);

function invalidMemberResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid member response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function parseMemberAvatar(value: unknown): MemberAvatar | null {
    if (!isRecord(value)) {
        return null;
    }

    return {
        color: typeof value.color === "string" ? value.color : null,
        face: typeof value.face === "string" ? value.face : null,
        skin: typeof value.skin === "string" ? value.skin : null,
        hair: typeof value.hair === "string" ? value.hair : null,
        hair_color:
            typeof value.hair_color === "string"
                ? value.hair_color
                : typeof value.hairColor === "string"
                  ? value.hairColor
                  : null,
    };
}

function parseMemberTeam(value: unknown): MemberTeam | null {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.name !== "string"
    ) {
        return null;
    }

    return { id: value.id, name: value.name };
}

function parseMember(value: unknown, status?: number): Member {
    if (!isRecord(value) || typeof value.id !== "string") {
        throw invalidMemberResponse(status);
    }

    const user = isRecord(value.user) ? value.user : null;
    if (!user || typeof user.id !== "string") {
        throw invalidMemberResponse(status);
    }

    if (
        typeof value.role !== "string" ||
        !MEMBER_ROLE_VALUES.has(value.role as MemberRole)
    ) {
        throw invalidMemberResponse(status);
    }

    if (
        typeof value.status !== "string" ||
        !MEMBER_STATUS_VALUES.has(value.status as MemberStatus)
    ) {
        throw invalidMemberResponse(status);
    }

    const teams = Array.isArray(value.teams)
        ? value.teams
              .map(parseMemberTeam)
              .filter((team): team is MemberTeam => team !== null)
        : [];

    return {
        id: value.id,
        role: value.role as MemberRole,
        status: value.status as MemberStatus,
        user: {
            id: user.id,
            name: typeof user.name === "string" ? user.name : "",
            phone: typeof user.phone === "string" ? user.phone : null,
            avatar: parseMemberAvatar(user.avatar),
        },
        teams,
        lastSeenAt:
            typeof value.last_seen_at === "string"
                ? value.last_seen_at
                : null,
        sessionsRevokedAt:
            typeof value.sessions_revoked_at === "string"
                ? value.sessions_revoked_at
                : null,
        createdAt:
            typeof value.created_at === "string" ? value.created_at : "",
    };
}

function parseMembersListResponse(
    response: Response,
    payload: unknown,
): MembersListResult {
    if (
        !isRecord(payload) ||
        !Array.isArray(payload.data) ||
        !isRecord(payload.meta)
    ) {
        throw invalidMemberResponse(response.status);
    }

    const meta = payload.meta;
    const items = payload.data.map((item) =>
        parseMember(item, response.status),
    );

    return {
        items,
        meta: {
            currentPage:
                typeof meta.current_page === "number"
                    ? meta.current_page
                    : 1,
            lastPage:
                typeof meta.last_page === "number" ? meta.last_page : 1,
            perPage:
                typeof meta.per_page === "number"
                    ? meta.per_page
                    : items.length,
            total:
                typeof meta.total === "number"
                    ? meta.total
                    : items.length,
            from: typeof meta.from === "number" ? meta.from : null,
            to: typeof meta.to === "number" ? meta.to : null,
        },
    };
}

function parseMemberResource(
    response: Response,
    payload: unknown,
): Member {
    if (!isRecord(payload)) {
        throw invalidMemberResponse(response.status);
    }

    return parseMember(payload.data, response.status);
}

function parseMemberTeamsResponse(
    response: Response,
    payload: unknown,
): MemberTeam[] {
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
        throw invalidMemberResponse(response.status);
    }

    return payload.data
        .map(parseMemberTeam)
        .filter((team): team is MemberTeam => team !== null);
}

const SCHEDULE_KIND_VALUES = new Set<ScheduleKind>(["weekly", "one_off"]);

function invalidScheduleResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid schedule response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function parseScheduleBreak(value: unknown, status: number): ScheduleBreak {
    if (
        !isRecord(value) ||
        typeof value.start !== "string" ||
        typeof value.end !== "string"
    ) {
        throw invalidScheduleResponse(status);
    }
    return { start: value.start, end: value.end };
}

function isScheduleWeekdayArray(value: unknown): value is number[] {
    return (
        Array.isArray(value) &&
        value.every(
            (day: unknown) =>
                typeof day === "number" &&
                Number.isInteger(day) &&
                day >= 1 &&
                day <= 7,
        )
    );
}

function parseSchedule(value: unknown, status: number): ScheduleResource {
    const days =
        isRecord(value) && isScheduleWeekdayArray(value.days)
            ? value.days
            : null;
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.name !== "string" ||
        typeof value.kind !== "string" ||
        !SCHEDULE_KIND_VALUES.has(value.kind as ScheduleKind) ||
        !days ||
        typeof value.starts_on !== "string" ||
        !(typeof value.ends_on === "string" || value.ends_on === null) ||
        typeof value.start_time !== "string" ||
        typeof value.end_time !== "string" ||
        !(typeof value.timezone === "string" || value.timezone === null) ||
        typeof value.grace_minutes !== "number" ||
        !(
            typeof value.min_attendance_minutes === "number" ||
            value.min_attendance_minutes === null
        ) ||
        typeof value.break_minutes !== "number" ||
        !Array.isArray(value.breaks) ||
        typeof value.created_at !== "string" ||
        typeof value.updated_at !== "string"
    ) {
        throw invalidScheduleResponse(status);
    }

    const membership =
        value.membership === null
            ? null
            : parseMember(value.membership, status);
    const team =
        value.team === null ? null : parseMemberTeam(value.team);
    if (value.team !== null && team === null) {
        throw invalidScheduleResponse(status);
    }
    const room =
        value.room === null
            ? null
            : isRecord(value.room)
              ? value.room
              : null;
    if (value.room !== null && room === null) {
        throw invalidScheduleResponse(status);
    }

    return {
        id: value.id,
        name: value.name,
        kind: value.kind as ScheduleKind,
        membership,
        team,
        room,
        days,
        startsOn: value.starts_on,
        endsOn: value.ends_on,
        startTime: value.start_time,
        endTime: value.end_time,
        timezone: value.timezone,
        graceMinutes: value.grace_minutes,
        minAttendanceMinutes: value.min_attendance_minutes,
        breakMinutes: value.break_minutes,
        breaks: value.breaks.map((item: unknown) =>
            parseScheduleBreak(item, status),
        ),
        createdAt: value.created_at,
        updatedAt: value.updated_at,
    };
}

function parseScheduleResource(
    response: Response,
    payload: unknown,
): ScheduleResource {
    if (!isRecord(payload)) {
        throw invalidScheduleResponse(response.status);
    }
    return parseSchedule(payload.data, response.status);
}

function parseScheduleList(
    response: Response,
    payload: unknown,
): ScheduleListResult {
    if (
        !isRecord(payload) ||
        !Array.isArray(payload.data) ||
        !isRecord(payload.meta)
    ) {
        throw invalidScheduleResponse(response.status);
    }

    return {
        items: payload.data.map((item) =>
            parseSchedule(item, response.status),
        ),
        meta: parseSchedulePaginationMeta(response, payload),
    };
}

function parseSchedulePaginationMeta(
    response: Response,
    payload: Record<string, unknown>,
): SchedulePaginationMeta {
    if (!isRecord(payload.meta)) {
        throw invalidScheduleResponse(response.status);
    }

    const meta = payload.meta;
    if (
        typeof meta.current_page !== "number" ||
        typeof meta.last_page !== "number" ||
        typeof meta.per_page !== "number" ||
        typeof meta.total !== "number" ||
        !(typeof meta.from === "number" || meta.from === null) ||
        !(typeof meta.to === "number" || meta.to === null)
    ) {
        throw invalidScheduleResponse(response.status);
    }

    const linksValue: unknown[] = Array.isArray(meta.links)
        ? meta.links
        : Array.isArray(payload.links)
          ? payload.links
          : [];
    const links: SchedulePaginationLink[] = linksValue.map((link: unknown) => {
        if (
            !isRecord(link) ||
            !(typeof link.url === "string" || link.url === null) ||
            typeof link.label !== "string" ||
            !(typeof link.page === "number" || link.page === null) ||
            typeof link.active !== "boolean"
        ) {
            throw invalidScheduleResponse(response.status);
        }
        return {
            url: link.url,
            label: link.label,
            page: link.page,
            active: link.active,
        };
    });

    return {
        currentPage: meta.current_page,
        from: meta.from,
        lastPage: meta.last_page,
        links,
        path: typeof meta.path === "string" ? meta.path : "",
        perPage: meta.per_page,
        to: meta.to,
        total: meta.total,
    };
}

function isScheduleExceptionKind(
    value: unknown,
): value is ScheduleExceptionKind {
    return value === "leave" || value === "absence" || value === "holiday";
}

function invalidScheduleExceptionResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid schedule exception response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function parseScheduleException(
    value: unknown,
    status: number,
): ScheduleExceptionResource {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        !isScheduleExceptionKind(value.kind) ||
        !(isRecord(value.membership) || value.membership === null) ||
        typeof value.starts_on !== "string" ||
        typeof value.ends_on !== "string" ||
        !(typeof value.reason === "string" || value.reason === null) ||
        typeof value.created_at !== "string"
    ) {
        throw invalidScheduleExceptionResponse(status);
    }

    return {
        id: value.id,
        kind: value.kind,
        membership:
            value.membership === null
                ? null
                : parseMember(value.membership, status),
        startsOn: value.starts_on,
        endsOn: value.ends_on,
        reason: value.reason,
        createdAt: value.created_at,
    };
}

function parseScheduleExceptionList(
    response: Response,
    payload: unknown,
): ScheduleExceptionListResult {
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
        throw invalidScheduleExceptionResponse(response.status);
    }

    return {
        items: payload.data.map((item) =>
            parseScheduleException(item, response.status),
        ),
        meta: parseSchedulePaginationMeta(response, payload),
    };
}

function isScheduledSessionState(
    value: unknown,
): value is ScheduledSessionState {
    return (
        value === "scheduled" ||
        value === "excused" ||
        value === "cancelled"
    );
}

function optionalNullableString(
    record: Record<string, unknown>,
    key: string,
): string | null | undefined {
    const value = record[key];
    return typeof value === "string" || value === null ? value : undefined;
}

function optionalNullableNumber(
    record: Record<string, unknown>,
    key: string,
): number | null | undefined {
    const value = record[key];
    return typeof value === "number" || value === null ? value : undefined;
}

function optionalNullableBoolean(
    record: Record<string, unknown>,
    key: string,
): boolean | null | undefined {
    const value = record[key];
    return typeof value === "boolean" || value === null ? value : undefined;
}

function parseScheduledSessionRoom(
    value: unknown,
): ScheduledSessionRoom | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (!isRecord(value)) return undefined;

    return {
        ...(typeof value.id === "string" ? { id: value.id } : {}),
        ...(typeof value.name === "string" ? { name: value.name } : {}),
        ...(optionalNullableString(value, "privacy") !== undefined
            ? { privacy: optionalNullableString(value, "privacy") }
            : {}),
        ...(optionalNullableBoolean(value, "guests_allowed") !== undefined
            ? { guestsAllowed: optionalNullableBoolean(value, "guests_allowed") }
            : {}),
        ...(optionalNullableBoolean(value, "microphone_allowed") !== undefined
            ? {
                  microphoneAllowed: optionalNullableBoolean(
                      value,
                      "microphone_allowed",
                  ),
              }
            : {}),
        ...(optionalNullableBoolean(value, "camera_allowed") !== undefined
            ? {
                  cameraAllowed: optionalNullableBoolean(
                      value,
                      "camera_allowed",
                  ),
              }
            : {}),
        ...(optionalNullableBoolean(value, "screen_share_allowed") !== undefined
            ? {
                  screenShareAllowed: optionalNullableBoolean(
                      value,
                      "screen_share_allowed",
                  ),
              }
            : {}),
        ...(optionalNullableBoolean(value, "recording_allowed") !== undefined
            ? {
                  recordingAllowed: optionalNullableBoolean(
                      value,
                      "recording_allowed",
                  ),
              }
            : {}),
        ...("bounds" in value ? { bounds: value.bounds } : {}),
        ...("floor" in value ? { floor: value.floor } : {}),
        ...("members" in value ? { members: value.members } : {}),
        ...(optionalNullableString(value, "created_at") !== undefined
            ? { createdAt: optionalNullableString(value, "created_at") }
            : {}),
    };
}

function parseScheduledSessionPolicy(
    value: unknown,
    status: number,
): ScheduledSessionPolicy | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (!isRecord(value)) {
        throw invalidScheduledSessionResponse(status);
    }

    let breaks: ScheduleBreak[] | undefined;
    if (Array.isArray(value.breaks)) {
        breaks = value.breaks.map((item) =>
            parseScheduleBreak(item, status),
        );
    }

    return {
        ...(optionalNullableString(value, "name") !== undefined
            ? { name: optionalNullableString(value, "name") }
            : {}),
        ...(breaks ? { breaks } : {}),
        ...(optionalNullableString(value, "end_time") !== undefined
            ? { endTime: optionalNullableString(value, "end_time") }
            : {}),
        ...(optionalNullableString(value, "timezone") !== undefined
            ? { timezone: optionalNullableString(value, "timezone") }
            : {}),
        ...(optionalNullableString(value, "start_time") !== undefined
            ? { startTime: optionalNullableString(value, "start_time") }
            : {}),
        ...(optionalNullableNumber(value, "break_minutes") !== undefined
            ? { breakMinutes: optionalNullableNumber(value, "break_minutes") }
            : {}),
        ...(optionalNullableNumber(value, "grace_minutes") !== undefined
            ? { graceMinutes: optionalNullableNumber(value, "grace_minutes") }
            : {}),
        ...(optionalNullableNumber(value, "break_window_minutes") !== undefined
            ? {
                  breakWindowMinutes: optionalNullableNumber(
                      value,
                      "break_window_minutes",
                  ),
              }
            : {}),
        ...(optionalNullableNumber(
            value,
            "min_attendance_minutes",
        ) !== undefined
            ? {
                  minAttendanceMinutes: optionalNullableNumber(
                      value,
                      "min_attendance_minutes",
                  ),
              }
            : {}),
    };
}

function parseScheduledSessionRecording(
    value: unknown,
    status: number,
): ScheduledSessionRecording {
    if (!isRecord(value)) {
        throw invalidScheduledSessionResponse(status);
    }

    const sizeBytes = value.size_bytes;
    const durationSeconds = optionalNullableNumber(value, "duration_seconds");
    const uploadAttempts = optionalNullableNumber(value, "upload_attempts");
    const uploadProgress = optionalNullableNumber(value, "upload_progress");

    return {
        ...(typeof value.id === "string" ? { id: value.id } : {}),
        ...(optionalNullableString(value, "workspace_id") !== undefined
            ? { workspaceId: optionalNullableString(value, "workspace_id") }
            : {}),
        ...(optionalNullableString(value, "room_id") !== undefined
            ? { roomId: optionalNullableString(value, "room_id") }
            : {}),
        ...(optionalNullableString(value, "room_name") !== undefined
            ? { roomName: optionalNullableString(value, "room_name") }
            : {}),
        ...("started_by" in value ? { startedBy: value.started_by } : {}),
        ...(optionalNullableString(value, "status") !== undefined
            ? { status: optionalNullableString(value, "status") }
            : {}),
        ...(optionalNullableString(value, "started_at") !== undefined
            ? { startedAt: optionalNullableString(value, "started_at") }
            : {}),
        ...(optionalNullableString(value, "ended_at") !== undefined
            ? { endedAt: optionalNullableString(value, "ended_at") }
            : {}),
        ...(typeof sizeBytes === "number" ||
        typeof sizeBytes === "string" ||
        sizeBytes === null
            ? { sizeBytes }
            : {}),
        ...(durationSeconds !== undefined ? { durationSeconds } : {}),
        ...(optionalNullableString(value, "upload_status") !== undefined
            ? { uploadStatus: optionalNullableString(value, "upload_status") }
            : {}),
        ...(uploadAttempts !== undefined ? { uploadAttempts } : {}),
        ...(uploadProgress !== undefined ? { uploadProgress } : {}),
        ...(optionalNullableString(value, "next_attempt_at") !== undefined
            ? { nextAttemptAt: optionalNullableString(value, "next_attempt_at") }
            : {}),
        ...(optionalNullableString(value, "last_error") !== undefined
            ? { lastError: optionalNullableString(value, "last_error") }
            : {}),
        ...(optionalNullableString(value, "stop_reason") !== undefined
            ? { stopReason: optionalNullableString(value, "stop_reason") }
            : {}),
        ...(optionalNullableString(value, "drive_file_id") !== undefined
            ? { driveFileId: optionalNullableString(value, "drive_file_id") }
            : {}),
        ...(optionalNullableString(value, "drive_url") !== undefined
            ? { driveUrl: optionalNullableString(value, "drive_url") }
            : {}),
        ...(optionalNullableString(value, "uploaded_at") !== undefined
            ? { uploadedAt: optionalNullableString(value, "uploaded_at") }
            : {}),
        ...(optionalNullableString(value, "transcript_status") !== undefined
            ? {
                  transcriptStatus: optionalNullableString(
                      value,
                      "transcript_status",
                  ),
              }
            : {}),
        ...(optionalNullableString(value, "transcript_error") !== undefined
            ? {
                  transcriptError: optionalNullableString(
                      value,
                      "transcript_error",
                  ),
              }
            : {}),
        ...(optionalNullableString(value, "transcribed_at") !== undefined
            ? { transcribedAt: optionalNullableString(value, "transcribed_at") }
            : {}),
        ...("transcript" in value ? { transcript: value.transcript } : {}),
    };
}

function parseScheduledSession(
    value: unknown,
    status: number,
): ScheduledSessionResource {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.schedule_id !== "string" ||
        typeof value.local_date !== "string" ||
        typeof value.starts_at !== "string" ||
        typeof value.ends_at !== "string" ||
        !isScheduledSessionState(value.state)
    ) {
        throw invalidScheduledSessionResponse(status);
    }

    let membership: ScheduledSessionMembership | null | undefined;
    if (value.membership === null) {
        membership = null;
    } else if (value.membership !== undefined) {
        if (!isRecord(value.membership)) {
            throw invalidScheduledSessionResponse(status);
        }
        const parsed = parseMember(value.membership, status);
        membership = {
            id: parsed.id,
            role: parsed.role,
            status: parsed.status,
            user: parsed.user,
            teams: parsed.teams,
            lastSeenAt: parsed.lastSeenAt,
            sessionsRevokedAt: parsed.sessionsRevokedAt,
            createdAt: parsed.createdAt || null,
            ...("mentors" in value.membership
                ? { mentors: value.membership.mentors }
                : {}),
            ...("organization" in value.membership
                ? { organization: value.membership.organization }
                : {}),
        };
    }

    const room = parseScheduledSessionRoom(value.room);
    if (value.room !== undefined && value.room !== null && room === undefined) {
        throw invalidScheduledSessionResponse(status);
    }

    const recordingsValue = value.recordings;
    if (
        recordingsValue !== undefined &&
        recordingsValue !== null &&
        !Array.isArray(recordingsValue)
    ) {
        throw invalidScheduledSessionResponse(status);
    }

    const exceptionId =
        typeof value.exception_id === "string" || value.exception_id === null
            ? value.exception_id
            : undefined;
    const timezone =
        typeof value.timezone === "string" || value.timezone === null
            ? value.timezone
            : undefined;

    return {
        id: value.id,
        scheduleId: value.schedule_id,
        localDate: value.local_date,
        startsAt: value.starts_at,
        endsAt: value.ends_at,
        state: value.state,
        ...(membership !== undefined ? { membership } : {}),
        ...(room !== undefined ? { room } : {}),
        ...(timezone !== undefined ? { timezone } : {}),
        ...(exceptionId !== undefined ? { exceptionId } : {}),
        ...(value.policy !== undefined
            ? { policy: parseScheduledSessionPolicy(value.policy, status) }
            : {}),
        ...(recordingsValue === null
            ? { recordings: null }
            : Array.isArray(recordingsValue)
              ? {
                    recordings: recordingsValue.map((recording) =>
                        parseScheduledSessionRecording(recording, status),
                    ),
                }
              : {}),
    };
}

function invalidScheduledSessionResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid scheduled session response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function parseScheduledSessionList(
    response: Response,
    payload: unknown,
): ScheduledSessionListResult {
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
        throw invalidScheduledSessionResponse(response.status);
    }

    return {
        items: payload.data.map((item) =>
            parseScheduledSession(item, response.status),
        ),
    };
}

function parseScheduledSessionResource(
    response: Response,
    payload: unknown,
): ScheduledSessionResource {
    if (!isRecord(payload)) {
        throw invalidScheduledSessionResponse(response.status);
    }
    return parseScheduledSession(payload.data, response.status);
}

/**
 * List organization members (GET /orgs/{organization}/members).
 * Filtering and pagination are handled by the backend.
 */
export async function getOrganizationMembers(
    organizationId: string,
    params: MembersQueryParams,
): Promise<MembersListResult> {
    const query = new URLSearchParams();

    if (params.role) {
        query.set("role", params.role);
    }
    if (params.status) {
        query.set("status", params.status);
    }
    if (params.search) {
        query.set("search", params.search);
    }
    if (params.teamId) {
        query.set("team_id", params.teamId);
    }
    if (params.page > 1) {
        query.set("page", String(params.page));
    }

    const queryString = query.toString();
    const endpoint = `/orgs/${encodeURIComponent(organizationId)}/members${
        queryString ? `?${queryString}` : ""
    }`;

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);

    return parseMembersListResponse(response, payload);
}

/**
 * List organization teams (GET /orgs/{organization}/teams).
 * Used to populate the team filter with real backend team ids.
 */
export async function getOrganizationTeams(
    organizationId: string,
): Promise<MemberTeam[]> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/teams`,
        {
            method: "GET",
            cache: "no-store",
        },
    );
    const payload: unknown = await response.json().catch(() => null);

    return parseMemberTeamsResponse(response, payload);
}

export async function getOrganizationSchedules(
    organizationId: string,
    params: ScheduleFilters,
): Promise<ScheduleListResult> {
    const query = new URLSearchParams({ page: String(params.page) });
    if (params.membershipId) {
        query.set("membership_id", params.membershipId);
    }
    if (params.teamId) {
        query.set("team_id", params.teamId);
    }
    if (params.search) {
        query.set("search", params.search);
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedules?${query.toString()}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduleList(response, payload);
}

export async function getOrganizationScheduleExceptions(
    organizationId: string,
    params: ScheduleExceptionFilters,
): Promise<ScheduleExceptionListResult> {
    const query = new URLSearchParams({ page: String(params.page) });
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    if (params.membershipId) {
        query.set("membership_id", params.membershipId);
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedule-exceptions?${query.toString()}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduleExceptionList(response, payload);
}

export async function createOrganizationScheduleException(
    organizationId: string,
    input: CreateScheduleExceptionInput,
): Promise<ScheduleExceptionResource> {
    const body: Record<string, unknown> = {
        kind: input.kind,
        starts_on: input.startsOn,
        ends_on: input.endsOn,
        reason: input.reason?.trim() || null,
    };
    if (input.kind !== "holiday" && input.membershipId) {
        body.membership_id = input.membershipId;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedule-exceptions`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload)) {
        throw invalidScheduleExceptionResponse(response.status);
    }
    return parseScheduleException(payload.data, response.status);
}

export async function deleteOrganizationScheduleException(
    organizationId: string,
    exceptionId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedule-exceptions/${encodeURIComponent(exceptionId)}`,
        { method: "DELETE", cache: "no-store" },
    );

    if (response.status !== 204) {
        throw invalidScheduleExceptionResponse(response.status);
    }
}

export async function getOrganizationScheduledSessions(
    organizationId: string,
    filters: ScheduledSessionFilters,
): Promise<ScheduledSessionListResult> {
    const query = new URLSearchParams({
        from: filters.from,
        to: filters.to,
    });
    if (filters.membershipId) {
        query.set("membership_id", filters.membershipId);
    }
    if (filters.teamId) {
        query.set("team_id", filters.teamId);
    }
    if (filters.state) query.set("state", filters.state);

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/scheduled-sessions?${query.toString()}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduledSessionList(response, payload);
}

export async function getOrganizationScheduledSession(
    organizationId: string,
    sessionId: string,
): Promise<ScheduledSessionResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/scheduled-sessions/${encodeURIComponent(sessionId)}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduledSessionResource(response, payload);
}

export async function getOrganizationSchedule(
    organizationId: string,
    scheduleId: string,
): Promise<ScheduleResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedules/${encodeURIComponent(scheduleId)}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduleResource(response, payload);
}

export async function createOrganizationSchedule(
    organizationId: string,
    input: CreateScheduleInput,
): Promise<ScheduleResource> {
    const body: Record<string, unknown> = {
        kind: input.kind,
        name: input.name,
        starts_on: input.startsOn,
        start_time: input.startTime,
        end_time: input.endTime,
    };
    if (input.membershipId) body.membership_id = input.membershipId;
    if (input.teamId) body.team_id = input.teamId;
    if (input.kind === "weekly" && input.days) body.days = input.days;
    if (input.endsOn !== undefined) body.ends_on = input.endsOn;
    if (input.timezone !== undefined) body.timezone = input.timezone;
    if (input.graceMinutes !== undefined) {
        body.grace_minutes = input.graceMinutes;
    }
    if (input.minAttendanceMinutes !== undefined) {
        body.min_attendance_minutes = input.minAttendanceMinutes;
    }
    if (input.breakMinutes !== undefined) {
        body.break_minutes = input.breakMinutes;
    }
    if (input.roomId !== undefined) body.room_id = input.roomId;

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedules`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduleResource(response, payload);
}

export async function updateOrganizationSchedule(
    organizationId: string,
    scheduleId: string,
    input: UpdateScheduleInput,
): Promise<ScheduleResource> {
    const body: Record<string, unknown> = {};
    if (input.name !== undefined) body.name = input.name;
    if (input.days !== undefined) body.days = input.days;
    if (input.startsOn !== undefined) body.starts_on = input.startsOn;
    if (input.endsOn !== undefined) body.ends_on = input.endsOn;
    if (input.startTime !== undefined) body.start_time = input.startTime;
    if (input.endTime !== undefined) body.end_time = input.endTime;
    if (input.timezone !== undefined) body.timezone = input.timezone;
    if (input.graceMinutes !== undefined) {
        body.grace_minutes = input.graceMinutes;
    }
    if (input.minAttendanceMinutes !== undefined) {
        body.min_attendance_minutes = input.minAttendanceMinutes;
    }
    if (input.breakMinutes !== undefined) {
        body.break_minutes = input.breakMinutes;
    }
    if (input.roomId !== undefined) body.room_id = input.roomId;
    if (input.reason !== undefined) body.reason = input.reason;

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedules/${encodeURIComponent(scheduleId)}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseScheduleResource(response, payload);
}

export async function endOrganizationSchedule(
    organizationId: string,
    scheduleId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/schedules/${encodeURIComponent(scheduleId)}`,
        { method: "DELETE", cache: "no-store" },
    );

    if (response.status !== 204) {
        throw new AuthApiError("Invalid schedule termination response.", {
            code: "INVALID_RESPONSE",
            status: response.status,
        });
    }
}

/**
 * Create an organization member (POST /orgs/{organization}/members).
 * The returned membership resource may omit list-only fields such as
 * `teams` and `last_seen_at`; those are normalized to safe defaults.
 */
export async function createOrganizationMember(
    organizationId: string,
    input: CreateMemberInput,
): Promise<Member> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/members`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        },
    );
    const payload: unknown = await response.json().catch(() => null);

    return parseMemberResource(response, payload);
}

export async function getOrganizationMember(
    organizationId: string,
    membershipId: string,
): Promise<Member> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(membershipId)}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMemberResource(response, payload);
}

export async function updateOrganizationMember(
    organizationId: string,
    membershipId: string,
    input: UpdateMemberInput,
): Promise<Member> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(membershipId)}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMemberResource(response, payload);
}

export async function revokeOrganizationMemberSessions(
    organizationId: string,
    membershipId: string,
    input: RevokeMemberSessionsInput,
): Promise<Member> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(membershipId)}/revoke-sessions`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMemberResource(response, payload);
}

export async function getOrganizationMentorship(
    organizationId: string,
): Promise<MentorshipResponse> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/mentorship`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidMemberResponse(response.status);
    }

    const data = payload.data;
    const teams = Array.isArray(data.teams)
        ? data.teams
              .map(parseMemberTeam)
              .filter((team): team is MemberTeam => team !== null)
        : [];
    const mentors = Array.isArray(data.mentors)
        ? data.mentors
              .map((item) => {
                  try {
                      return parseMember(item, response.status);
                  } catch {
                      return null;
                  }
              })
              .filter((item): item is Member => item !== null)
        : [];
    const students = Array.isArray(data.students)
        ? data.students
              .map((item) => {
                  try {
                      return parseMember(item, response.status);
                  } catch {
                      return null;
                  }
              })
              .filter((item): item is Member => item !== null)
        : [];

    return { teams, mentors, students };
}

/**
 * Get active sessions for the current user.
 *
 * @returns Promise resolving to session records
 */
export async function getActiveSessions(): Promise<SessionRecord[]> {
    try {
        const { response } = await fetchAuth("/auth/sessions", {
            method: "GET",
        });

        if (response.status === 200) {
            const data = await response.json();
            return data.data || [];
        }

        return [];
    } catch (error) {
        if (error instanceof AuthApiError && error.code === "UNAUTHORIZED") {
            return [];
        }
        throw error;
    }
}

/**
 * Log out from a specific session (one device).
 *
 * @param sessionId - The session ID to log out from
 * @returns Promise resolving to logout result
 */
export async function logoutFromSession(
    sessionId: string,
): Promise<{ status: "success" }> {
    try {
        const { response } = await fetchAuth(`/auth/sessions/${sessionId}`, {
            method: "DELETE",
        });

        if (response.status === 200 || response.status === 204) {
            return { status: "success" };
        }
    } catch (error) {
        if (
            error instanceof AuthApiError &&
            (error.status === 401 || error.status === 404)
        ) {
            // Session already invalid
            return { status: "success" };
        }
        throw error;
    }

    throw new AuthApiError("Failed to log out from session.", {
        code: "SERVER_ERROR",
    });
}

/**
 * Log out from all other devices (except the current one).
 *
 * @returns Promise resolving to logout result
 */
export async function logoutFromAllSessions(): Promise<{ status: "success" }> {
    try {
        const { response } = await fetchAuth("/auth/sessions", {
            method: "DELETE",
        });

        if (response.status === 200 || response.status === 204) {
            return { status: "success" };
        }
    } catch (error) {
        if (error instanceof AuthApiError && error.status === 401) {
            return { status: "success" };
        }
        throw error;
    }

    throw new AuthApiError("Failed to log out from all sessions.", {
        code: "SERVER_ERROR",
    });
}

/**
 * Check if the current session is authenticated.
 * Can be used before rendering protected content.
 *
 * @returns Promise resolving to boolean indicating auth status
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getMe();
    return user !== null;
}

/**
 * Safe wrapper for API calls that may return authentication errors.
 * Returns a result object instead of throwing.
 *
 * @param fn - Async function that may throw auth errors
 * @returns Promise resolving to { success: true, data } or { success: false, error }
 */
export async function safeAuthCall<T>(
    fn: () => Promise<T>,
): Promise<{ success: boolean; data?: T; error?: AuthError }> {
    try {
        const data = await fn();
        return { success: true, data };
    } catch (error) {
        if (error && typeof error === "object" && "code" in error) {
            return { success: false, error: error as AuthError };
        }
        return {
            success: false,
            error: {
                code: "SERVER_ERROR" as const,
                message: "An unexpected error occurred.",
            },
        };
    }
}

function invalidWorkspaceResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid workspace response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function invalidRoomResponse(status?: number): AuthApiError {
    return new AuthApiError("Invalid room response.", {
        code: "INVALID_RESPONSE",
        status,
    });
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function parseWorkspaceRect(
    value: unknown,
    status: number,
): WorkspaceMapRect {
    if (
        !isRecord(value) ||
        !isFiniteNumber(value.x) ||
        !isFiniteNumber(value.y) ||
        !isFiniteNumber(value.w) ||
        !isFiniteNumber(value.h) ||
        value.w < 0 ||
        value.h < 0
    ) {
        throw invalidWorkspaceResponse(status);
    }

    return { x: value.x, y: value.y, w: value.w, h: value.h };
}

function parseWorkspaceFurniture(
    value: unknown,
    status: number,
): WorkspaceFurniture {
    if (!isRecord(value) || typeof value.kind !== "string" || !value.kind) {
        throw invalidWorkspaceResponse(status);
    }

    const rect = parseWorkspaceRect(value, status);
    return {
        kind: value.kind,
        ...rect,
        rotated: value.rotated === true,
        solid: value.solid === true,
    };
}

function parseWorkspaceMap(value: unknown, status: number): WorkspaceMap {
    if (
        !isRecord(value) ||
        !isFiniteNumber(value.width) ||
        !isFiniteNumber(value.height) ||
        value.width <= 0 ||
        value.height <= 0 ||
        !isRecord(value.spawn) ||
        !isFiniteNumber(value.spawn.x) ||
        !isFiniteNumber(value.spawn.y) ||
        !Array.isArray(value.obstacles) ||
        !Array.isArray(value.furniture)
    ) {
        throw invalidWorkspaceResponse(status);
    }

    return {
        width: value.width,
        height: value.height,
        spawn: { x: value.spawn.x, y: value.spawn.y },
        obstacles: value.obstacles.map((obstacle) =>
            parseWorkspaceRect(obstacle, status),
        ),
        theme: typeof value.theme === "string" ? value.theme : "default",
        furniture: value.furniture.map((item) =>
            parseWorkspaceFurniture(item, status),
        ),
    };
}

function parseRoomPrivacy(value: unknown): RoomPrivacy | null {
    if (typeof value !== "string") {
        return null;
    }

    const normalized = value.trim().toLowerCase();
    if (normalized === "public") return "public";
    if (normalized === "private") return "private";
    if (
        normalized === "members_only" ||
        normalized === "members" ||
        normalized === "members-only" ||
        normalized === "membersonly"
    ) {
        return "members_only";
    }

    return null;
}

function parseRoomMember(value: unknown, status: number): RoomMember {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.name !== "string"
    ) {
        throw invalidRoomResponse(status);
    }

    return { id: value.id, name: value.name };
}

function parseRoomBounds(value: unknown, status: number): RoomBounds {
    if (
        !isRecord(value) ||
        !isFiniteNumber(value.x) ||
        !isFiniteNumber(value.y) ||
        !isFiniteNumber(value.w) ||
        !isFiniteNumber(value.h) ||
        value.w < 0 ||
        value.h < 0
    ) {
        throw invalidRoomResponse(status);
    }

    return { x: value.x, y: value.y, w: value.w, h: value.h };
}

function parseRoom(value: unknown, status: number): RoomResource {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.name !== "string" ||
        typeof value.guests_allowed !== "boolean" ||
        typeof value.microphone_allowed !== "boolean" ||
        typeof value.camera_allowed !== "boolean" ||
        typeof value.screen_share_allowed !== "boolean" ||
        typeof value.recording_allowed !== "boolean" ||
        !Array.isArray(value.members)
    ) {
        throw invalidRoomResponse(status);
    }

    const privacy = parseRoomPrivacy(value.privacy);
    if (!privacy) {
        throw invalidRoomResponse(status);
    }

    let floor: number | null = null;
    const floorValue = value.floor;
    if (isFiniteNumber(floorValue)) {
        floor = floorValue;
    } else if (typeof floorValue === "string" && floorValue.trim() !== "") {
        const parsedFloor = Number(floorValue);
        if (Number.isFinite(parsedFloor)) {
            floor = parsedFloor;
        }
    }

    return {
        id: value.id,
        name: value.name,
        privacy,
        guestsAllowed: value.guests_allowed,
        bounds: parseRoomBounds(value.bounds, status),
        floor,
        microphoneAllowed: value.microphone_allowed,
        cameraAllowed: value.camera_allowed,
        screenShareAllowed: value.screen_share_allowed,
        recordingAllowed: value.recording_allowed,
        members: value.members.map((member) => parseRoomMember(member, status)),
        createdAt: typeof value.created_at === "string" ? value.created_at : "",
        updatedAt: typeof value.updated_at === "string" ? value.updated_at : null,
    };
}

function parseWorkspace(value: unknown, status: number): WorkspaceResource {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        typeof value.name !== "string" ||
        !("map" in value) ||
        (value.rooms !== undefined && !Array.isArray(value.rooms))
    ) {
        throw invalidWorkspaceResponse(status);
    }

    const createdAt =
        typeof value.created_at === "string" ? value.created_at : "";
    const updatedAt =
        typeof value.updated_at === "string" ? value.updated_at : createdAt;

    return {
        id: value.id,
        name: value.name,
        map: parseWorkspaceMap(value.map, status),
        rooms: Array.isArray(value.rooms)
            ? value.rooms.map((room) => parseRoom(room, status))
            : [],
        createdAt,
        updatedAt,
    };
}

function parseWorkspacePaginationMeta(
    response: Response,
    payload: Record<string, unknown>,
): WorkspacePaginationMeta {
    if (!isRecord(payload.meta)) {
        throw invalidWorkspaceResponse(response.status);
    }

    const meta = payload.meta;
    const linksValue: unknown[] = Array.isArray(meta.links)
        ? meta.links
        : Array.isArray(payload.links)
          ? payload.links
          : [];
    const links: WorkspacePaginationLink[] = linksValue.map(
        (link: unknown) => {
            if (
                !isRecord(link) ||
                typeof link.label !== "string" ||
                typeof link.active !== "boolean"
            ) {
                throw invalidWorkspaceResponse(response.status);
            }

            return {
                url: typeof link.url === "string" || link.url === null
                    ? link.url
                    : null,
                label: link.label,
                page: typeof link.page === "number" || link.page === null
                    ? link.page
                    : null,
                active: link.active,
            };
        },
    );

    return {
        currentPage:
            isFiniteNumber(meta.current_page) && meta.current_page >= 1
                ? meta.current_page
                : 1,
        lastPage:
            isFiniteNumber(meta.last_page) && meta.last_page >= 1
                ? meta.last_page
                : 1,
        perPage: isFiniteNumber(meta.per_page) ? meta.per_page : 0,
        total: isFiniteNumber(meta.total) ? meta.total : 0,
        from: isFiniteNumber(meta.from) ? meta.from : null,
        to: isFiniteNumber(meta.to) ? meta.to : null,
        links,
    };
}

function parseWorkspaceList(
    response: Response,
    payload: unknown,
): WorkspaceListResult {
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
        throw invalidWorkspaceResponse(response.status);
    }

    return {
        items: payload.data.map((item) =>
            parseWorkspace(item, response.status),
        ),
        meta: parseWorkspacePaginationMeta(response, payload),
    };
}

function parseWorkspaceResource(
    response: Response,
    payload: unknown,
): WorkspaceResource {
    if (!isRecord(payload)) {
        throw invalidWorkspaceResponse(response.status);
    }

    return parseWorkspace(payload.data, response.status);
}

function parseRoomResource(
    response: Response,
    payload: unknown,
): RoomResource {
    if (!isRecord(payload)) {
        throw invalidRoomResponse(response.status);
    }

    return parseRoom(payload.data, response.status);
}

function serializeWorkspaceMap(map: WorkspaceMap): Record<string, unknown> {
    return {
        width: map.width,
        height: map.height,
        spawn: { x: map.spawn.x, y: map.spawn.y },
        obstacles: map.obstacles.map((obstacle) => ({
            x: obstacle.x,
            y: obstacle.y,
            w: obstacle.w,
            h: obstacle.h,
        })),
        theme: map.theme,
        furniture: map.furniture.map((item) => ({
            kind: item.kind,
            x: item.x,
            y: item.y,
            w: item.w,
            h: item.h,
            rotated: item.rotated,
            solid: item.solid,
        })),
    };
}

export async function getOrganizationWorkspaces(
    organizationId: string,
    params: WorkspacesQueryParams,
): Promise<WorkspaceListResult> {
    const query = new URLSearchParams({ page: String(params.page) });
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces?${query.toString()}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseWorkspaceList(response, payload);
}

export async function createOrganizationWorkspace(
    organizationId: string,
    input: CreateWorkspaceInput,
): Promise<WorkspaceResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: input.name,
                map: serializeWorkspaceMap(input.map),
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseWorkspaceResource(response, payload);
}

export async function getOrganizationWorkspace(
    organizationId: string,
    workspaceId: string,
): Promise<WorkspaceResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseWorkspaceResource(response, payload);
}

export async function updateOrganizationWorkspace(
    organizationId: string,
    workspaceId: string,
    input: UpdateWorkspaceInput,
): Promise<WorkspaceResource> {
    const body: Record<string, unknown> = {
        map: serializeWorkspaceMap(input.map),
    };
    if (input.name !== undefined) {
        body.name = input.name;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseWorkspaceResource(response, payload);
}

export async function deleteOrganizationWorkspace(
    organizationId: string,
    workspaceId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}`,
        { method: "DELETE", cache: "no-store" },
    );

    if (response.status !== 204) {
        throw invalidWorkspaceResponse(response.status);
    }
}

export async function createOrganizationWorkspaceRoom(
    organizationId: string,
    workspaceId: string,
    input: CreateRoomInput,
): Promise<RoomResource> {
    const body: Record<string, unknown> = {
        name: input.name,
        privacy: input.privacy,
        bounds: {
            x: input.bounds.x,
            y: input.bounds.y,
            w: input.bounds.w,
            h: input.bounds.h,
        },
        guests_allowed: input.guestsAllowed,
        microphone_allowed: input.microphoneAllowed,
        camera_allowed: input.cameraAllowed,
        screen_share_allowed: input.screenShareAllowed,
        recording_allowed: input.recordingAllowed,
    };
    if (input.memberIds !== undefined) {
        body.member_ids = input.memberIds;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseRoomResource(response, payload);
}

export async function updateOrganizationWorkspaceRoom(
    organizationId: string,
    workspaceId: string,
    roomId: string,
    input: UpdateRoomInput,
): Promise<RoomResource> {
    const body: Record<string, unknown> = {};
    if (input.name !== undefined) body.name = input.name;
    if (input.privacy !== undefined) body.privacy = input.privacy;
    if (input.bounds !== undefined) {
        body.bounds = {
            x: input.bounds.x,
            y: input.bounds.y,
            w: input.bounds.w,
            h: input.bounds.h,
        };
    }
    if (input.guestsAllowed !== undefined) {
        body.guests_allowed = input.guestsAllowed;
    }
    if (input.microphoneAllowed !== undefined) {
        body.microphone_allowed = input.microphoneAllowed;
    }
    if (input.cameraAllowed !== undefined) {
        body.camera_allowed = input.cameraAllowed;
    }
    if (input.screenShareAllowed !== undefined) {
        body.screen_share_allowed = input.screenShareAllowed;
    }
    if (input.recordingAllowed !== undefined) {
        body.recording_allowed = input.recordingAllowed;
    }
    if (input.memberIds !== undefined) {
        body.member_ids = input.memberIds;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseRoomResource(response, payload);
}

export async function deleteOrganizationWorkspaceRoom(
    organizationId: string,
    workspaceId: string,
    roomId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}`,
        { method: "DELETE", cache: "no-store" },
    );

    if (response.status !== 204) {
        throw invalidRoomResponse(response.status);
    }
}

/* ==========================================================================
 * Virtual office / world tokens / LiveKit media tokens / meeting controls
 * ========================================================================== */

export interface GuestRequestAuth {
    backendCookies?: BackendCookieJar;
    accessToken?: string;
}

function invalidOfficeResponse(status: number): AuthApiError {
    return new AuthApiError(
        "The office service returned an unexpected response.",
        {
            code: "INVALID_RESPONSE",
            status,
        },
    );
}

function parseExpiry(
    value: unknown,
    response: Response,
): { expiresAt: string | null; expiresAtMs: number | null } {
    if (value === null || value === undefined) {
        throw invalidOfficeResponse(response.status);
    }

    if (typeof value === "number" && Number.isFinite(value)) {
        const ms = value < 1_000_000_000_000 ? value * 1000 : value;
        return {
            expiresAt: new Date(ms).toISOString(),
            expiresAtMs: ms,
        };
    }

    if (typeof value === "string" && value.trim().length > 0) {
        const parsed = Date.parse(value);
        if (!Number.isFinite(parsed)) {
            throw invalidOfficeResponse(response.status);
        }
        return {
            expiresAt: value,
            expiresAtMs: parsed,
        };
    }

    throw invalidOfficeResponse(response.status);
}

function parseWorldTokenData(
    response: Response,
    value: unknown,
): WorldTokenPayload {
    if (!isRecord(value)) {
        throw invalidOfficeResponse(response.status);
    }
    if (
        typeof value.token !== "string" ||
        value.token.length === 0 ||
        typeof value.url !== "string" ||
        value.url.length === 0
    ) {
        throw invalidOfficeResponse(response.status);
    }

    const expiry = parseExpiry(value.expires_at, response);
    return {
        token: value.token,
        url: value.url,
        expiresAt: expiry.expiresAt,
        expiresAtMs: expiry.expiresAtMs,
    };
}

function parseWorldTokenResponse(
    response: Response,
    payload: unknown,
): WorldTokenPayload {
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    return parseWorldTokenData(response, payload.data);
}

function parseGuestWorkspace(
    response: Response,
    value: unknown,
): { id: string; name: string } {
    if (
        !isRecord(value) ||
        typeof value.id !== "string" ||
        value.id.length === 0 ||
        typeof value.name !== "string" ||
        value.name.length === 0
    ) {
        throw invalidOfficeResponse(response.status);
    }
    return { id: value.id, name: value.name };
}

function normalizeMediaSources(value: unknown): string[] | null {
    if (Array.isArray(value)) {
        const sources: string[] = [];
        for (const item of value) {
            if (typeof item === "string" && item.trim().length > 0) {
                sources.push(item.trim().toLowerCase());
                continue;
            }
            if (
                isRecord(item) &&
                typeof item.name === "string" &&
                item.name.trim().length > 0
            ) {
                sources.push(item.name.trim().toLowerCase());
                continue;
            }
            if (
                isRecord(item) &&
                typeof item.source === "string" &&
                item.source.trim().length > 0
            ) {
                sources.push(item.source.trim().toLowerCase());
                continue;
            }
            return null;
        }
        return Array.from(new Set(sources));
    }

    if (isRecord(value)) {
        const sources: string[] = [];
        for (const [key, flag] of Object.entries(value)) {
            if (flag === true || flag === 1 || flag === "true") {
                sources.push(key.trim().toLowerCase());
            }
        }
        return Array.from(new Set(sources));
    }

    return null;
}

function parseMediaRoom(
    response: Response,
    value: unknown,
): string | null {
    if (value === null || value === undefined) {
        return null;
    }
    if (typeof value === "string") {
        return value.length > 0 ? value : null;
    }
    if (isRecord(value)) {
        const candidate = value.id ?? value.name;
        if (typeof candidate === "string" && candidate.length > 0) {
            return candidate;
        }
    }
    throw invalidOfficeResponse(response.status);
}

function parseMediaTokenResponse(
    response: Response,
    payload: unknown,
): MediaTokenPayload {
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    const data = payload.data;
    if (
        typeof data.token !== "string" ||
        data.token.length === 0 ||
        typeof data.url !== "string" ||
        data.url.length === 0 ||
        !("room" in data) ||
        !("sources" in data)
    ) {
        throw invalidOfficeResponse(response.status);
    }

    const sources = normalizeMediaSources(data.sources);
    if (sources === null) {
        throw invalidOfficeResponse(response.status);
    }

    const hostValue = data.host;
    if (
        typeof hostValue !== "boolean" &&
        hostValue !== 0 &&
        hostValue !== 1
    ) {
        throw invalidOfficeResponse(response.status);
    }

    const expiry = parseExpiry(data.expires_at, response);
    return {
        token: data.token,
        url: data.url,
        room: parseMediaRoom(response, data.room),
        sources,
        host: hostValue === true || hostValue === 1,
        expiresAt: expiry.expiresAt,
        expiresAtMs: expiry.expiresAtMs,
    };
}

function parseMeetingMuteResponse(
    response: Response,
    payload: unknown,
): MeetingMutePayload {
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    const data = payload.data;
    const muteAll = data.mute_all;
    const screenShare = data.screen_share;
    if (
        (typeof muteAll !== "boolean" && muteAll !== 0 && muteAll !== 1) ||
        (typeof screenShare !== "boolean" &&
            screenShare !== 0 &&
            screenShare !== 1)
    ) {
        throw invalidOfficeResponse(response.status);
    }
    return {
        muteAll: muteAll === true || muteAll === 1,
        screenShare: screenShare === true || screenShare === 1,
    };
}

function guestAuthOptions(auth?: GuestRequestAuth): {
    backendCookies: BackendCookieJar;
    skipCsrf: boolean;
    headers: Record<string, string>;
} {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (auth?.accessToken) {
        headers.Authorization = `Bearer ${auth.accessToken}`;
    }
    return {
        // Never fall back to the member NextAuth cookie jar for guest calls.
        backendCookies: auth?.backendCookies ?? {},
        skipCsrf: Boolean(auth?.accessToken),
        headers,
    };
}

export async function createOrganizationWorkspaceWorldToken(
    organizationId: string,
    workspaceId: string,
): Promise<WorldTokenPayload> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/world-token`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseWorldTokenResponse(response, payload);
}

export async function createOrganizationWorkspaceMediaToken(
    organizationId: string,
    workspaceId: string,
    input: { roomId: string | null },
): Promise<MediaTokenPayload> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/media-token`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ room_id: input.roomId }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMediaTokenResponse(response, payload);
}

export async function createGuestWorldToken(
    input: { workspaceId?: string },
    auth?: GuestRequestAuth,
): Promise<GuestWorldTokenPayload> {
    const body: Record<string, unknown> = {};
    if (input.workspaceId) {
        body.workspace_id = input.workspaceId;
    }
    const options = guestAuthOptions(auth);
    const { response } = await fetchAuth("/guest/world-token", {
        method: "POST",
        backendCookies: options.backendCookies,
        skipCsrf: options.skipCsrf,
        headers: options.headers,
        body: JSON.stringify(body),
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    const base = parseWorldTokenData(response, payload.data);
    const workspace = parseGuestWorkspace(response, payload.data.workspace);
    return { ...base, workspace };
}

/**
 * Guest media-token integration is isolated here until the backend contract
 * is confirmed. The endpoint exists (`POST /guest/media-token`), and the
 * response is parsed as the same LiveKit token payload used by members.
 * Request payload (`workspace_id`, `room_id`) is the only unverified part.
 */
export async function createGuestMediaToken(
    input: { workspaceId: string; roomId: string | null },
    auth?: GuestRequestAuth,
): Promise<MediaTokenPayload> {
    const options = guestAuthOptions(auth);
    const { response } = await fetchAuth("/guest/media-token", {
        method: "POST",
        backendCookies: options.backendCookies,
        skipCsrf: options.skipCsrf,
        headers: options.headers,
        body: JSON.stringify({
            workspace_id: input.workspaceId,
            room_id: input.roomId,
        }),
    });
    const payload: unknown = await response.json().catch(() => null);
    return parseMediaTokenResponse(response, payload);
}

export async function setGuestMeetingHand(
    input: { workspaceId: string; roomId: string; raised: boolean },
    auth?: GuestRequestAuth,
): Promise<void> {
    const options = guestAuthOptions(auth);
    const { response } = await fetchAuth("/guest/meeting/hand", {
        method: "PUT",
        backendCookies: options.backendCookies,
        skipCsrf: options.skipCsrf,
        headers: options.headers,
        body: JSON.stringify({
            workspace_id: input.workspaceId,
            room_id: input.roomId,
            raised: input.raised,
        }),
    });

    // The documented contract is `204 No Content` — never parse a JSON body.
    if (response.status !== 204) {
        throw invalidOfficeResponse(response.status);
    }
}

export async function muteOrganizationWorkspaceRoomMeeting(
    organizationId: string,
    workspaceId: string,
    roomId: string,
    input: { identity?: string | null; muted: boolean },
): Promise<MeetingMutePayload> {
    const body: Record<string, unknown> = {
        muted: input.muted,
    };
    // Mute-all omits `identity` entirely (do not send null).
    if (typeof input.identity === "string" && input.identity.length > 0) {
        body.identity = input.identity;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/meeting/mute`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMeetingMuteResponse(response, payload);
}

export async function updateOrganizationWorkspaceRoomMeetingScreenShare(
    organizationId: string,
    workspaceId: string,
    roomId: string,
    input: { identity?: string | null; allowed: boolean },
): Promise<MeetingMutePayload> {
    const body: Record<string, unknown> = {
        allowed: input.allowed,
    };
    // Apply-to-everyone omits `identity` entirely (do not send null).
    if (typeof input.identity === "string" && input.identity.length > 0) {
        body.identity = input.identity;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/meeting/screen-share`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseMeetingMuteResponse(response, payload);
}

export async function lowerOrganizationWorkspaceRoomMeetingHands(
    organizationId: string,
    workspaceId: string,
    roomId: string,
    input: { identity?: string | null },
): Promise<void> {
    const body: Record<string, unknown> = {};
    // Lower-all omits `identity` entirely (do not send null).
    if (typeof input.identity === "string" && input.identity.length > 0) {
        body.identity = input.identity;
    }

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/meeting/hands`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );

    // Documented contract is `204 No Content` — never parse a JSON body.
    if (response.status !== 204) {
        throw invalidOfficeResponse(response.status);
    }
}

function parseOrganizationPresenceMember(
    response: Response,
    value: unknown,
): OrganizationPresenceMember {
    if (!isRecord(value) || !isRecord(value.membership)) {
        throw invalidOfficeResponse(response.status);
    }
    const membership = value.membership;
    if (
        typeof membership.id !== "string" ||
        membership.id.length === 0 ||
        typeof membership.name !== "string" ||
        typeof membership.role !== "string" ||
        typeof value.since !== "string" ||
        typeof value.presence !== "string"
    ) {
        throw invalidOfficeResponse(response.status);
    }
    const place = value.place;
    // The backend documents `place` as object | null. Keep it opaque.
    if (place !== null && place !== undefined && !isRecord(place)) {
        throw invalidOfficeResponse(response.status);
    }

    return {
        membership: {
            id: membership.id,
            name: membership.name,
            role: membership.role,
            phone: readApiString(membership.phone),
        },
        since: value.since,
        presence: value.presence,
        place: isRecord(place)
            ? {
                  roomName:
                      readApiString(place.roomName) ??
                      readApiString(place.room_name),
                  status: readApiString(place.status),
                  inConversation:
                      readApiBoolean(place.inConversation) ??
                      readApiBoolean(place.in_conversation) ??
                      false,
              }
            : null,
    };
}

export async function getOrganizationPresence(
    organizationId: string,
): Promise<OrganizationPresenceMember[]> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/presence`,
        { method: "GET" },
    );
    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    return payload.data.map((item) =>
        parseOrganizationPresenceMember(response, item),
    );
}

export async function reportOrganizationPresence(
    organizationId: string,
    input: { connectionId: string; action: PresenceAction },
): Promise<PresenceReportPayload> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/presence`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                connection_id: input.connectionId,
                action: input.action,
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload) || !isRecord(payload.data)) {
        throw invalidOfficeResponse(response.status);
    }
    const heartbeat = payload.data.heartbeat_seconds;
    const timeout = payload.data.timeout_seconds;
    const validSeconds = (value: unknown): value is number =>
        typeof value === "number" && Number.isFinite(value) && value > 0;
    if (!validSeconds(heartbeat) || !validSeconds(timeout)) {
        throw invalidOfficeResponse(response.status);
    }
    return {
        heartbeatSeconds: heartbeat,
        timeoutSeconds: timeout,
    };
}

/**
 * Create an access link for an organization.
 * Access: Organization admin only.
 * 
 * @param organizationId - The organization ID
 * @param input - The access link creation parameters
 * @returns The created access link resource
 */
export async function createAccessLink(
    organizationId: string,
    input: CreateAccessLinkInput,
): Promise<AccessLinkResource> {
    const { response } = await fetchAuth(
        "/orgs/" + encodeURIComponent(organizationId) + "/access-links",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseAccessLinkResource(response, payload);
}

/**
 * Revoke an access link.
 * Access: Organization admin only.
 * 
 * @param organizationId - The organization ID
 * @param accessLinkId - The access link ID to revoke
 * @returns The revoked access link resource
 */
export async function revokeAccessLink(
    organizationId: string,
    accessLinkId: string,
): Promise<AccessLinkResource> {
    const { response } = await fetchAuth(
        "/orgs/" + encodeURIComponent(organizationId) + "/access-links/" + encodeURIComponent(accessLinkId),
        {
            method: "DELETE",
            cache: "no-store",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseAccessLinkResource(response, payload);
}

/** === Types and parsers for access links === */

export type AccessLinkType = "private" | "guest" | "invite" | "passwordless";

export interface CreateAccessLinkInput {
    type: AccessLinkType;
    label?: string | null;
    expires_in_minutes?: number;
    expires_at?: string | null;
    room_id?: string | null;
    requires_approval?: boolean;
    permissions?: {
        microphone?: boolean;
        camera?: boolean;
        screen_share?: boolean;
        chat?: boolean;
    };
    max_uses?: number | null;
    name?: string;
    phone?: string;
    country?: string;
    role?: "admin" | "mentor" | "student";
    membership_id?: string;
}

export interface AccessLinkResource {
    id: string;
    type: AccessLinkType;
    label?: string | null;
    role?: string | null;
    phone?: string | null;
    user?: { id: string; name: string } | null;
    room?: { id: string; name: string } | null;
    permissions?: {
        microphone?: boolean;
        camera?: boolean;
        screen_share?: boolean;
        chat?: boolean;
    };
    requires_approval?: boolean;
    max_uses?: number | null;
    uses_count?: number | null;
    status: "active" | "used" | "expired" | "revoked";
    expires_at?: string | null;
    revoked_at?: string | null;
    created_at: string;
}

function parseAccessLinkResource(
    response: Response,
    payload: unknown,
): AccessLinkResource {
    const data = response.status === 204 ? {} : payload;
    const resource = data as AccessLinkResource;
    return {
        id: resource.id,
        type: resource.type as AccessLinkType,
        label: resource.label,
        role: resource.role,
        phone: resource.phone,
        user: resource.user,
        room: resource.room,
        permissions: resource.permissions,
        requires_approval: resource.requires_approval,
        max_uses: resource.max_uses,
        uses_count: resource.uses_count,
        status: resource.status as "active" | "used" | "expired" | "revoked",
        expires_at: resource.expires_at,
        revoked_at: resource.revoked_at,
        created_at: resource.created_at,
    };
}

/**
 * End the current guest session.
 * Access: Guest session only.
 * Response: 204 No Content
 */
export async function guestLeave(): Promise<void> {
    const { response } = await fetchAuth(
        "/guest/leave",
        {
            method: "POST",
        },
    );

    if (response.status !== 204) {
        const payload: unknown = await response.json().catch(() => null);
        throw new Error(
            (payload as { message?: string })?.message ||
                "Unable to leave the guest session.",
        );
    }
}

/**
 * Retrieve guests waiting to be admitted.
 * Access: Organization admin or mentor only.
 * 
 * @param organizationId - The organization ID
 * @returns Array of guest IDs (strings), oldest first
 */
export async function getWaitingGuests(
    organizationId: string,
): Promise<string[]> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/guests`,
        {
            method: "GET",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return Array.isArray(payload) ? payload : [];
}

/**
 * Admit a waiting guest.
 * Access: Organization admin or mentor only.
 * 
 * @param organizationId - The organization ID
 * @param guestId - The guest ID to admit
 * @returns The admitted guest resource
 */
export async function admitWaitingGuest(
    organizationId: string,
    guestId: string,
): Promise<{
    id: string;
    display_name: string;
    status: string;
    link: { id: string; label: string } | null;
    room: { id: string; name: string } | null;
    created_at: string;
    expires_at: string;
}> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/guests/${encodeURIComponent(
            guestId,
        )}/admit`,
        {
            method: "POST",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        id: string;
        display_name: string;
        status: string;
        link: { id: string; label: string } | null;
        room: { id: string; name: string } | null;
        created_at: string;
        expires_at: string;
    };
}

/**
 * Deny a waiting guest.
 * Access: Organization admin or mentor only.
 * 
 * @param organizationId - The organization ID
 * @param guestId - The guest ID to deny
 * @returns The denied guest resource
 */
export async function denyWaitingGuest(
    organizationId: string,
    guestId: string,
): Promise<{
    id: string;
    display_name: string;
    status: string;
    link: { id: string; label: string } | null;
    room: { id: string; name: string } | null;
    created_at: string;
    expires_at: string;
}> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/guests/${encodeURIComponent(
            guestId,
        )}/deny`,
        {
            method: "POST",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        id: string;
        display_name: string;
        status: string;
        link: { id: string; label: string } | null;
        room: { id: string; name: string } | null;
        created_at: string;
        expires_at: string;
    };
}

/**
 * Retrieve messages for a guest room.
 * Access: Guest session only.
 * 
 * @param roomId - The room ID
 * @param after - Return messages after this timestamp (ms)
 * @param before - Return messages before this timestamp (ms)
 * @returns Array of message strings
 */
export async function getGuestRoomMessages(
    roomId: string,
    after?: number | null,
    before?: number | null,
): Promise<string[]> {
    const params = new URLSearchParams();
    if (after != null) {
        params.append("after", String(after));
    }
    if (before != null) {
        params.append("before", String(before));
    }

    const { response } = await fetchAuth(
        `/guest/rooms/${encodeURIComponent(roomId)}/messages?${params.toString()}`,
        {
            method: "GET",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return Array.isArray(payload) ? payload : [];
}

/**
 * Send a message to a guest room.
 * Access: Guest session only.
 * 
 * @param roomId - The room ID
 * @param body - The message body (max 2000 characters)
 * @returns The sent message resource
 */
export async function sendGuestRoomMessage(
    roomId: string,
    body: string,
): Promise<{
    id: string;
    body: string;
    sender: {
        id: string;
        name: string;
        role: string;
        avatar: {
            color: string;
            face: string;
            skin: string;
            hair: string;
            hair_color: string;
        } | null;
    };
    created_at: string;
}> {
    if (body.trim().length === 0) {
        throw new Error("Message cannot be empty");
    }
    if (body.length > 2000) {
        throw new Error("Message exceeds maximum length of 2000 characters");
    }

    const { response } = await fetchAuth(
        `/guest/rooms/${encodeURIComponent(roomId)}/messages`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ body }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        id: string;
        body: string;
        sender: {
            id: string;
            name: string;
            role: string;
            avatar: {
                color: string;
                face: string;
                skin: string;
                hair: string;
                hair_color: string;
            } | null;
        };
        created_at: string;
    };
}

/**
 * Look up an access link by token.
 * Public access - no authentication required.
 * 
 * @param token - The access link token
 * @returns The link resource
 */
export async function lookupAccessLink(token: string): Promise<{
    data: {
        type: "guest" | "invite" | "private" | "passwordless";
        label: string | null;
        role: "admin" | "mentor" | "student" | null;
        organization: {
            id: string;
            name: string;
        };
        room: {
            id: string;
            name: string;
            workspace_id: string;
        } | null;
        requires_approval: boolean;
        expires_at: string | null;
    };
}> {
    const { response } = await fetchAuth(
        `/links/${encodeURIComponent(token)}`,
        {
            method: "GET",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        data: {
            type: "guest" | "invite" | "private" | "passwordless";
            label: string | null;
            role: "admin" | "mentor" | "student" | null;
            organization: {
                id: string;
                name: string;
            };
            room: {
                id: string;
                name: string;
                workspace_id: string;
            } | null;
            requires_approval: boolean;
            expires_at: string | null;
        };
    };
}

/**
 * Request an invitation SMS code.
 * Public access - only for invitation link type.
 * 
 * @param token - The access link token
 * @returns The message response
 */
export async function requestInviteSmsCode(token: string): Promise<{
    message: string;
}> {
    const { response } = await fetchAuth(
        `/links/${encodeURIComponent(token)}/code`,
        {
            method: "POST",
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        message: string;
    };
}

/**
 * Accept an access link.
 * Must be called from the browser session.
 * 
 * @param token - The access link token
 * @param body - The acceptance body (display_name, code, password, password_confirmation)
 * @returns The membership/resource response
 */
export async function acceptAccessLink(
    token: string,
    body: {
        display_name?: string;
        code?: string;
        password?: string;
        password_confirmation?: string;
    },
): Promise<{
    data: {
        type: string;
        organization: {
            id: string;
            name: string;
        };
        room: {
            id: string;
            name: string;
        } | null;
    };
}> {
    const { response } = await fetchAuth(
        `/links/${encodeURIComponent(token)}/accept`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return payload as {
        data: {
            type: string;
            organization: {
                id: string;
                name: string;
            };
            room: {
                id: string;
                name: string;
            } | null;
        };
    };
}

// ---------------------------------------------------------------------------
// Attendance, Reports and Audit Logs API
// ---------------------------------------------------------------------------

function invalidFeatureResponse(feature: string, status?: number): AuthApiError {
    return new AuthApiError(`Invalid ${feature} response.`, {
        code: "INVALID_RESPONSE",
        status,
    });
}

function assertApiRecord(
    value: unknown,
    feature: string,
    status: number,
): Record<string, unknown> {
    if (!isRecord(value)) {
        throw invalidFeatureResponse(feature, status);
    }
    return value;
}

function readApiString(value: unknown): string | null {
    return typeof value === "string" && value.length > 0 ? value : null;
}

function readApiId(value: unknown): string | null {
    if (typeof value === "string" && value.length > 0) {
        return value;
    }
    if (typeof value === "number" && Number.isFinite(value)) {
        return String(value);
    }
    return null;
}

function readApiNumber(value: unknown): number | null {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}

function readApiBoolean(value: unknown): boolean | null {
    if (typeof value === "boolean") {
        return value;
    }
    if (value === 0 || value === 1) {
        return value === 1;
    }
    if (value === "0" || value === "1") {
        return value === "1";
    }
    if (value === "true" || value === "false") {
        return value === "true";
    }
    return null;
}

function unwrapApiData(payload: unknown): unknown {
    if (isRecord(payload) && "data" in payload) {
        return payload.data;
    }
    return payload;
}

function readApiListArray(
    payload: unknown,
    feature: string,
    status: number,
): unknown[] {
    if (Array.isArray(payload)) {
        return payload;
    }
    if (isRecord(payload) && Array.isArray(payload.data)) {
        return payload.data;
    }
    throw invalidFeatureResponse(feature, status);
}

function appendQueryParam(
    query: URLSearchParams,
    key: string,
    value: string | number | undefined | null,
): void {
    if (value === undefined || value === null) return;
    const text = String(value).trim();
    if (!text) return;
    query.set(key, text);
}

function normalizeAttendanceStatus(value: string): AttendanceStatus | null {
    const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
    switch (normalized) {
        case "on_time":
        case "ontime":
            return "ontime";
        case "late":
            return "late";
        case "pending":
        case "pending_review":
            return "pending";
        case "excused":
            return "excused";
        case "absent":
            return "absent";
        case "partial":
            return "partial";
        default:
            return null;
    }
}

function normalizeAttendanceRole(value: string | null): AttendanceRole | null {
    if (!value) return null;
    const normalized = value.trim().toLowerCase();
    if (normalized === "mentor") return "mentor";
    if (normalized === "student") return "student";
    return null;
}

function parseAttendanceRecord(
    value: unknown,
    status: number,
): AttendanceRecordResource {
    const record = assertApiRecord(value, "attendance", status);
    const session = isRecord(record.scheduled_session)
        ? record.scheduled_session
        : isRecord(record.session)
          ? record.session
          : record;
    const membership = isRecord(session.membership)
        ? session.membership
        : isRecord(record.membership)
          ? record.membership
          : null;
    const user = membership && isRecord(membership.user) ? membership.user : null;
    const team = isRecord(session.team)
        ? session.team
        : isRecord(record.team)
          ? record.team
          : null;

    const id = readApiId(record.id) ?? readApiId(session.id);
    const rawStatus =
        readApiString(record.status) ??
        readApiString(record.calculated_status);
    if (!id || !rawStatus) {
        throw invalidFeatureResponse("attendance", status);
    }

    const attendanceStatus = normalizeAttendanceStatus(rawStatus);
    if (!attendanceStatus) {
        throw invalidFeatureResponse("attendance", status);
    }

    const startsAt =
        readApiString(session.starts_at) ?? readApiString(record.starts_at);
    const localDate =
        readApiString(session.local_date) ??
        readApiString(record.local_date) ??
        (startsAt ? startsAt.slice(0, 10) : null);
    if (!localDate) {
        throw invalidFeatureResponse("attendance", status);
    }

    const rawRole =
        readApiString(membership?.role) ??
        readApiString(session.role) ??
        readApiString(record.role);

    return {
        id,
        status: attendanceStatus,
        rawStatus,
        membershipId: readApiId(membership?.id),
        memberId: readApiId(user?.id),
        memberName:
            readApiString(user?.name) ??
            readApiString(record.member_name) ??
            readApiString(record.user_name) ??
            "",
        memberRole: normalizeAttendanceRole(rawRole),
        memberPhone:
            readApiString(user?.phone) ??
            readApiString(record.member_phone) ??
            readApiString(record.phone) ??
            null,
        teamName:
            readApiString(team?.name) ??
            readApiString(record.team_name) ??
            readApiString(session.team_name) ??
            null,
        scheduleName:
            readApiString(session.schedule_name) ??
            readApiString(record.schedule_name) ??
            (isRecord(session.schedule)
                ? readApiString(session.schedule.name)
                : null),
        localDate,
        startsAt,
        endsAt: readApiString(session.ends_at) ?? readApiString(record.ends_at),
        timezone:
            readApiString(session.timezone) ?? readApiString(record.timezone),
        firstJoinAt:
            readApiString(record.first_join_at) ??
            readApiString(record.firstJoinAt),
        lastLeaveAt:
            readApiString(record.last_leave_at) ??
            readApiString(record.lastLeaveAt),
        countedLateSeconds:
            readApiNumber(record.counted_late_seconds) ??
            readApiNumber(record.countedLateSeconds) ??
            0,
        connectedSeconds:
            readApiNumber(record.connected_seconds) ??
            readApiNumber(record.connectedSeconds) ??
            0,
        disconnectedSeconds:
            readApiNumber(record.disconnected_seconds) ??
            readApiNumber(record.disconnectedSeconds) ??
            0,
        disconnectCount:
            readApiNumber(record.disconnect_count) ??
            readApiNumber(record.disconnectCount) ??
            0,
        earlyLeaveSeconds:
            readApiNumber(record.early_leave_seconds) ??
            readApiNumber(record.earlyLeaveSeconds) ??
            0,
        finalizedAt:
            readApiString(record.finalized_at) ??
            readApiString(record.finalizedAt),
        corrected: readApiBoolean(record.corrected) ?? false,
    };
}

export async function getOrganizationAttendanceRecords(
    organizationId: string,
    filters: AttendanceRecordFilters = {},
): Promise<AttendanceRecordListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    if (filters.status && filters.status !== "all") {
        query.set("status", filters.status === "ontime" ? "on_time" : filters.status);
    }
    if (filters.role && filters.role !== "all") {
        query.set("role", filters.role);
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "attendance", response.status);
    return {
        items: items.map((item) => parseAttendanceRecord(item, response.status)),
    };
}

export async function getOrganizationAttendanceDashboard(
    organizationId: string,
    filters: { from?: string; to?: string } = {},
): Promise<AttendanceDashboardSummary> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/dashboard${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const root = assertApiRecord(
        unwrapApiData(payload),
        "attendance dashboard",
        response.status,
    );
    if (!isRecord(root.totals)) {
        throw invalidFeatureResponse("attendance dashboard", response.status);
    }
    const totals = root.totals;
    const readTotal = (key: string, fallback = 0): number => {
        const camelKey = key.replace(
            /_([a-z])/g,
            (_, letter: string) => letter.toUpperCase(),
        );
        return (
            readApiNumber(totals[key]) ??
            readApiNumber(totals[camelKey]) ??
            fallback
        );
    };

    const pendingReview =
        readApiNumber(totals.pending_review) ??
        readApiNumber(totals.pendingReview) ??
        readApiNumber(totals.pending) ??
        0;

    const daysRaw = Array.isArray(root.days) ? root.days : [];
    const teamsRaw = Array.isArray(root.teams) ? root.teams : [];

    return {
        from: readApiString(root.from),
        to: readApiString(root.to),
        totals: {
            onTime: readTotal("on_time"),
            late: readTotal("late"),
            absent: readTotal("absent"),
            partial: readTotal("partial"),
            excused: readTotal("excused"),
            pendingReview,
            pending: pendingReview,
            expected: readTotal("expected"),
            punctualityRate:
                readApiNumber(root.punctuality_rate) ??
                readApiNumber(root.punctualityRate) ??
                readApiNumber((totals as Record<string, unknown>).punctuality_rate) ??
                readApiNumber((totals as Record<string, unknown>).punctualityRate),
            attendanceRate:
                readApiNumber(root.attendance_rate) ??
                readApiNumber(root.attendanceRate) ??
                readApiNumber((totals as Record<string, unknown>).attendance_rate) ??
                readApiNumber((totals as Record<string, unknown>).attendanceRate),
            avgCountedLateSeconds:
                readApiNumber(root.avg_counted_late_seconds) ??
                readApiNumber(root.avgCountedLateSeconds) ??
                readApiNumber((totals as Record<string, unknown>).avg_counted_late_seconds) ??
                readApiNumber((totals as Record<string, unknown>).avgCountedLateSeconds),
        },
        days: daysRaw.flatMap((item) => {
            if (!isRecord(item)) return [];
            const date = readApiString(item.date);
            if (!date) return [];
            return [
                {
                    date,
                    onTime: readApiNumber(item.on_time) ?? readApiNumber(item.onTime) ?? 0,
                    late: readApiNumber(item.late) ?? 0,
                    absent: readApiNumber(item.absent) ?? 0,
                    punctualityRate:
                        readApiNumber(item.punctuality_rate) ??
                        readApiNumber(item.punctualityRate),
                },
            ];
        }),
        teams: teamsRaw.flatMap((item) => {
            if (!isRecord(item)) return [];
            const id = readApiId(item.id);
            const name = readApiString(item.name);
            if (!id || !name) return [];
            return [
                {
                    id,
                    name,
                    punctualityRate:
                        readApiNumber(item.punctuality_rate) ??
                        readApiNumber(item.punctualityRate),
                },
            ];
        }),
    };
}

export async function getOrganizationAttendanceExport(
    organizationId: string,
    filters: { from?: string; to?: string } = {},
): Promise<string> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/export${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    return response.text();
}

function parseCorrectionRequestParty(
    value: unknown,
): CorrectionRequestParty | null {
    if (!isRecord(value)) return null;
    const id = readApiId(value.id);
    const name = readApiString(value.name);
    if (!id || !name) return null;
    return { id, name };
}

function parseCorrectionRequestAttendance(
    value: unknown,
): CorrectionRequestAttendanceSummary | null {
    if (!isRecord(value)) return null;
    const membership = isRecord(value.membership) ? value.membership : null;
    const user = membership && isRecord(membership.user) ? membership.user : null;
    const id = readApiId(value.id);
    if (!id) return null;

    return {
        id,
        scheduleName:
            readApiString(value.schedule_name) ??
            readApiString(value.scheduleName),
        localDate: readApiString(value.local_date) ?? readApiString(value.localDate),
        startsAt: readApiString(value.starts_at) ?? readApiString(value.startsAt),
        endsAt: readApiString(value.ends_at) ?? readApiString(value.endsAt),
        timezone: readApiString(value.timezone),
        status: readApiString(value.status),
        memberId: readApiId(user?.id),
        memberName: readApiString(user?.name),
        memberRole: readApiString(membership?.role),
    };
}

function parseCorrectionRequestItem(
    value: unknown,
    status: number,
): CorrectionRequestItem {
    const record = assertApiRecord(value, "correction request", status);
    const id = readApiId(record.id);
    const requestStatus = readApiString(record.status);
    if (!id || !requestStatus) {
        throw invalidFeatureResponse("correction request", status);
    }

    const attendanceValue = isRecord(record.attendance)
        ? record.attendance
        : isRecord(record.attendance_session)
          ? record.attendance_session
          : null;

    return {
        id,
        kind: readApiString(record.kind),
        status: requestStatus,
        reason: readApiString(record.reason) ?? "",
        requestedBy: parseCorrectionRequestParty(record.requested_by),
        attendance: parseCorrectionRequestAttendance(attendanceValue),
        createdAt: readApiString(record.created_at) ?? readApiString(record.createdAt),
        resolvedAt:
            readApiString(record.resolved_at) ?? readApiString(record.resolvedAt),
    };
}

export async function getOrganizationCorrectionRequests(
    organizationId: string,
    filters: { status?: string; attendanceSessionId?: string } = {},
): Promise<CorrectionRequestListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "status", filters.status);
    appendQueryParam(
        query,
        "attendance_session_id",
        filters.attendanceSessionId,
    );
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/correction-requests${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "correction requests", response.status);
    return {
        items: items.map((item) =>
            parseCorrectionRequestItem(item, response.status),
        ),
    };
}

export async function dismissOrganizationCorrectionRequest(
    organizationId: string,
    correctionRequestId: string,
    input: Pick<DismissCorrectionRequestInput, "reason">,
): Promise<CorrectionRequestItem | null> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/correction-requests/${encodeURIComponent(correctionRequestId)}/dismiss`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason: input.reason?.trim() || null }),
        },
    );
    if (response.status === 204) {
        return null;
    }
    const payload: unknown = await response.json().catch(() => null);
    if (payload === null) {
        throw invalidFeatureResponse("correction request dismissal", response.status);
    }
    return parseCorrectionRequestItem(
        unwrapApiData(payload),
        response.status,
    );
}

export async function deleteOrganizationAttendanceHistory(
    organizationId: string,
): Promise<AttendanceCleanupSummary> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/history`,
        { method: "DELETE", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const root = assertApiRecord(
        unwrapApiData(payload),
        "attendance cleanup",
        response.status,
    );
    const sessions = readApiNumber(root.sessions);
    const presence = readApiNumber(root.presence);
    const events = readApiNumber(root.events);
    const before = readApiString(root.before);
    if (
        sessions === null ||
        presence === null ||
        events === null ||
        before === null
    ) {
        throw invalidFeatureResponse("attendance cleanup", response.status);
    }
    return { sessions, presence, events, before };
}

function parseReportWeekday(
    value: unknown,
    status: number,
): ReportWeekday {
    const parsed = readApiNumber(value);
    if (
        parsed === null ||
        !Number.isInteger(parsed) ||
        parsed < 1 ||
        parsed > 7
    ) {
        throw invalidFeatureResponse("report settings", status);
    }
    return parsed as ReportWeekday;
}

function parseReportSendTime(value: unknown, status: number): string {
    const text = readApiString(value);
    if (!text || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(text)) {
        throw invalidFeatureResponse("report settings", status);
    }
    return text.slice(0, 5);
}

function parseReportSettings(
    payload: unknown,
    status: number,
): ReportSettings {
    const root = assertApiRecord(
        unwrapApiData(payload),
        "report settings",
        status,
    );
    const sendTime = parseReportSendTime(
        root.send_time ?? root.sendTime,
        status,
    );
    const weeklyDay = parseReportWeekday(
        root.weekly_day ?? root.weeklyDay,
        status,
    );
    return { sendTime, weeklyDay };
}

export async function getOrganizationReportSettings(
    organizationId: string,
): Promise<ReportSettings> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-settings`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportSettings(payload, response.status);
}

export async function updateOrganizationReportSettings(
    organizationId: string,
    input: ReportSettingsInput,
): Promise<ReportSettings> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-settings`,
        {
            method: "PUT",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                send_time: input.sendTime,
                weekly_day: input.weeklyDay,
            }),
        },
    );
    if (response.status === 204) {
        return input;
    }
    const payload: unknown = await response.json().catch(() => null);
    if (payload === null) {
        throw invalidFeatureResponse("report settings", response.status);
    }
    return parseReportSettings(payload, response.status);
}

function parseReportRecipient(
    value: unknown,
    status: number,
): ReportRecipient {
    const record = assertApiRecord(value, "report recipient", status);
    const id = readApiId(record.id);
    const email = readApiString(record.email);
    const dailySummary = readApiBoolean(
        record.daily_summary ?? record.dailySummary,
    );
    const weeklySummary = readApiBoolean(
        record.weekly_summary ?? record.weeklySummary,
    );
    const alerts = readApiBoolean(record.alerts);
    if (
        !id ||
        !email ||
        dailySummary === null ||
        weeklySummary === null ||
        alerts === null
    ) {
        throw invalidFeatureResponse("report recipient", status);
    }
    return {
        id,
        email,
        dailySummary,
        weeklySummary,
        alerts,
    };
}

export async function getOrganizationReportRecipients(
    organizationId: string,
): Promise<ReportRecipient[]> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "report recipients", response.status);
    return items.map((item) => parseReportRecipient(item, response.status));
}

export async function createOrganizationReportRecipient(
    organizationId: string,
    input: ReportRecipientInput,
): Promise<ReportRecipient> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: input.email,
                daily_summary: input.dailySummary,
                weekly_summary: input.weeklySummary,
                alerts: input.alerts,
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportRecipient(
        unwrapApiData(payload),
        response.status,
    );
}

export async function updateOrganizationReportRecipient(
    organizationId: string,
    recipientId: string,
    input: ReportRecipientInput,
): Promise<ReportRecipient> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients/${encodeURIComponent(recipientId)}`,
        {
            method: "PUT",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: input.email,
                daily_summary: input.dailySummary,
                weekly_summary: input.weeklySummary,
                alerts: input.alerts,
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportRecipient(
        unwrapApiData(payload),
        response.status,
    );
}

export async function deleteOrganizationReportRecipient(
    organizationId: string,
    recipientId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients/${encodeURIComponent(recipientId)}`,
        { method: "DELETE", cache: "no-store" },
    );
    if (response.status !== 204) {
        throw invalidFeatureResponse("report recipient deletion", response.status);
    }
}

function parseReportDeliveryRecord(
    value: unknown,
    status: number,
): ReportDeliveryRecord {
    if (typeof value === "string") {
        // The documented GET response is ambiguous (`string[]`). Keep raw
        // strings displayable instead of fabricating structured fields.
        return {
            id: null,
            kind: null,
            status: null,
            recipientEmail: null,
            createdAt: null,
            scheduledFor: null,
            sentAt: null,
            error: null,
            raw: value,
        };
    }
    const record = assertApiRecord(value, "report delivery", status);
    const recipient = isRecord(record.recipient) ? record.recipient : null;
    return {
        id: readApiId(record.id),
        kind:
            readApiString(record.kind) ??
            readApiString(record.report_kind),
        status: readApiString(record.status),
        recipientEmail:
            readApiString(record.recipient_email) ??
            readApiString(record.email) ??
            (recipient ? readApiString(recipient.email) : null),
        createdAt:
            readApiString(record.created_at) ??
            readApiString(record.createdAt),
        scheduledFor:
            readApiString(record.scheduled_for) ??
            readApiString(record.scheduledFor),
        sentAt:
            readApiString(record.sent_at) ??
            readApiString(record.delivered_at),
        error:
            readApiString(record.error) ??
            readApiString(record.error_message),
        raw: record,
    };
}

export async function getOrganizationReportDeliveries(
    organizationId: string,
    filters: ReportDeliveryFilters = {},
): Promise<ReportDeliveryListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "kind", filters.kind);
    appendQueryParam(query, "status", filters.status);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-deliveries${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "report deliveries", response.status);
    return {
        items: items.map((item) =>
            parseReportDeliveryRecord(item, response.status),
        ),
    };
}

function parseAuditLogEntry(value: unknown, status: number): AuditLogEntry {
    if (typeof value === "string") {
        return {
            id: null,
            action: null,
            targetType: null,
            targetId: null,
            actorUserId: null,
            createdAt: null,
            raw: value,
        };
    }
    if (!isRecord(value)) {
        throw invalidFeatureResponse("audit logs", status);
    }
    return {
        id: readApiId(value.id),
        action: readApiString(value.action),
        targetType:
            readApiString(value.target_type) ??
            readApiString(value.targetType),
        targetId:
            readApiString(value.target_id) ?? readApiString(value.targetId),
        actorUserId:
            readApiString(value.actor_user_id) ??
            readApiString(value.actorUserId),
        createdAt:
            readApiString(value.created_at) ?? readApiString(value.createdAt),
        raw: value,
    };
}

export async function getOrganizationAuditLogs(
    organizationId: string,
    filters: AuditLogFilters = {},
): Promise<AuditLogListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "action", filters.action);
    appendQueryParam(query, "target_type", filters.targetType);
    appendQueryParam(query, "target_id", filters.targetId);
    appendQueryParam(query, "actor_user_id", filters.actorUserId);
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/audit-logs${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "audit logs", response.status);
    return {
        items: items.map((item) => parseAuditLogEntry(item, response.status)),
    };
}
