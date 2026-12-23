import type { User } from "@/lib/auth/auth.types";

import type {
    Organization,
    OrganizationSettingsActionError,
    OrganizationSettingsErrorCode,
    OrganizationSettingsFormValues,
    OrganizationUpdateInput,
} from "../types";

export const DEFAULT_RECORDING_RETENTION_DAYS = 30;
export const DEFAULT_ATTENDANCE_RETENTION_DAYS = 365;

export const MIN_ATTENDANCE_PERCENT_MIN = 1;
export const MIN_ATTENDANCE_PERCENT_MAX = 100;
export const RECORDING_RETENTION_DAYS_MIN = 1;
export const RECORDING_RETENTION_DAYS_MAX = 3650;
export const ATTENDANCE_RETENTION_DAYS_MIN = 30;
export const ATTENDANCE_RETENTION_DAYS_MAX = 3650;
export const ORGANIZATION_NAME_MAX_LENGTH = 120;

const FALLBACK_TIME_ZONES = [
    "Africa/Cairo",
    "Africa/Casablanca",
    "Africa/Johannesburg",
    "Africa/Lagos",
    "Africa/Nairobi",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/New_York",
    "America/Sao_Paulo",
    "Asia/Amman",
    "Asia/Baghdad",
    "Asia/Dubai",
    "Asia/Karachi",
    "Asia/Kolkata",
    "Asia/Riyadh",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Australia/Sydney",
    "Europe/Amsterdam",
    "Europe/Berlin",
    "Europe/Istanbul",
    "Europe/London",
    "Europe/Madrid",
    "Europe/Paris",
    "Pacific/Auckland",
    "UTC",
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidTimeZone(value: string): boolean {
    const candidate = value.trim();
    if (!candidate) {
        return false;
    }

    try {
        new Intl.DateTimeFormat("en-US", { timeZone: candidate });
        return true;
    } catch {
        return false;
    }
}

/**
 * Full IANA time zone list from the runtime, with a small fallback for
 * environments that do not implement Intl.supportedValuesOf.
 */
export function getTimeZoneOptions(currentTimeZone: string): string[] {
    const zones = new Set<string>();

    const intlWithSupportedValues = Intl as typeof Intl & {
        supportedValuesOf?: (key: "timeZone") => string[];
    };

    if (typeof intlWithSupportedValues.supportedValuesOf === "function") {
        for (const zone of intlWithSupportedValues.supportedValuesOf("timeZone")) {
            zones.add(zone);
        }
    } else {
        for (const zone of FALLBACK_TIME_ZONES) {
            zones.add(zone);
        }
    }

    const trimmedCurrent = currentTimeZone.trim();
    if (trimmedCurrent) {
        zones.add(trimmedCurrent);
    }

    return Array.from(zones).sort((a, b) => a.localeCompare(b));
}

function resolveBoolean(value: unknown, fallback: boolean): boolean {
    return typeof value === "boolean" ? value : fallback;
}

function resolveNumber(value: unknown, fallback: number): number {
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** Maps the API resource into editable form values. */
export function toOrganizationSettingsFormValues(
    organization: Organization,
): OrganizationSettingsFormValues {
    const settings = organization.settings;

    return {
        name: organization.name,
        timezone: organization.timezone,
        minAttendancePercent: String(
            resolveNumber(
                settings.min_attendance_percent,
                organization.min_attendance_percent,
            ),
        ),
        recordingRetentionDays: String(
            resolveNumber(
                settings.recording_retention_days,
                DEFAULT_RECORDING_RETENTION_DAYS,
            ),
        ),
        attendanceRetentionDays: String(
            resolveNumber(
                settings.attendance_retention_days,
                DEFAULT_ATTENDANCE_RETENTION_DAYS,
            ),
        ),
        idleTracking: resolveBoolean(
            settings.idle_tracking,
            organization.rules.idle_tracking,
        ),
        breaksAllowed: resolveBoolean(
            settings.breaks_allowed,
            organization.rules.breaks_allowed,
        ),
        mentorLatenessAlerts: resolveBoolean(
            settings.mentor_lateness_alerts,
            organization.rules.mentor_lateness_alerts,
        ),
        recordingConsentNotice: resolveBoolean(
            settings.recording_consent_notice,
            organization.rules.recording_consent_notice,
        ),
        twoFactorRequired: resolveBoolean(
            settings.two_factor_required,
            organization.rules.two_factor_required,
        ),
        aiTranscripts: organization.ai_transcripts_available
            ? resolveBoolean(settings.ai_transcripts, false)
            : false,
    };
}

/** Converts validated form values into the exact PATCH request body. */
export function toOrganizationUpdateInput(
    values: OrganizationSettingsFormValues,
): OrganizationUpdateInput {
    return {
        name: values.name.trim(),
        timezone: values.timezone.trim(),
        settings: {
            recording_retention_days: Number(values.recordingRetentionDays.trim()),
            attendance_retention_days: Number(
                values.attendanceRetentionDays.trim(),
            ),
            min_attendance_percent: Number(values.minAttendancePercent.trim()),
            idle_tracking: values.idleTracking,
            breaks_allowed: values.breaksAllowed,
            mentor_lateness_alerts: values.mentorLatenessAlerts,
            recording_consent_notice: values.recordingConsentNotice,
            two_factor_required: values.twoFactorRequired,
            ai_transcripts: values.aiTranscripts,
        },
    };
}

/**
 * Resolves the primary organization id from the session user. Supports both
 * the normalized `organizationId` field and the raw backend membership shape
 * (`organization.id`) so older sessions keep working.
 */
export function resolvePrimaryOrganizationId(user: User | null): string | null {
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

export class OrganizationSettingsRequestError extends Error {
    code: OrganizationSettingsErrorCode;
    errors?: Record<string, string[]>;

    constructor(error: OrganizationSettingsActionError) {
        super(error.message);
        this.name = "OrganizationSettingsRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export type OrganizationSettingsFeedbackKey =
    | "saved"
    | "saveFailed"
    | "loadFailed"
    | "networkError"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "validation"
    | "noOrganization"
    | "retry";

type FeedbackTranslator = (key: OrganizationSettingsFeedbackKey) => string;

export function getOrganizationSettingsErrorMessage(
    error: unknown,
    t: FeedbackTranslator,
    fallbackKey: "saveFailed" | "loadFailed" = "saveFailed",
): string {
    if (error instanceof OrganizationSettingsRequestError) {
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
