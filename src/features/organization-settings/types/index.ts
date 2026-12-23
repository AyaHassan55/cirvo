/** Organization rules returned by GET/PATCH /orgs/{organization}. */
export interface OrganizationRules {
    idle_tracking: boolean;
    breaks_allowed: boolean;
    mentor_lateness_alerts: boolean;
    recording_consent_notice: boolean;
    two_factor_required: boolean;
}

/**
 * Organization settings bag. The backend stores additional keys (for example
 * `reports`) in the same object, so unknown keys are preserved by the index
 * signature and passed through untouched.
 */
export interface OrganizationSettingsMap {
    recording_retention_days?: number;
    attendance_retention_days?: number;
    min_attendance_percent?: number;
    idle_tracking?: boolean;
    breaks_allowed?: boolean;
    mentor_lateness_alerts?: boolean;
    recording_consent_notice?: boolean;
    two_factor_required?: boolean;
    ai_transcripts?: boolean;
    [key: string]: unknown;
}

export interface OrganizationContact {
    name?: string;
    phone?: string;
}

/** Exact OrganizationResource shape returned in `{ data: ... }`. */
export interface Organization {
    id: string;
    name: string;
    slug: string;
    timezone: string;
    status: string;
    min_attendance_percent: number;
    rules: OrganizationRules;
    settings: OrganizationSettingsMap;
    ai_transcripts_available: boolean;
    created_at: string;
    student_count?: string | number;
    rejection_reason?: string | null;
    contact?: OrganizationContact;
}

export interface OrganizationResponse {
    data: Organization;
}

/** Exact PATCH /orgs/{organization} request body. */
export interface OrganizationUpdateSettings {
    recording_retention_days: number;
    attendance_retention_days: number;
    min_attendance_percent: number;
    idle_tracking: boolean;
    breaks_allowed: boolean;
    mentor_lateness_alerts: boolean;
    recording_consent_notice: boolean;
    two_factor_required: boolean;
    ai_transcripts: boolean;
}

export interface OrganizationUpdateInput {
    name: string;
    timezone: string;
    settings: OrganizationUpdateSettings;
}

export type OrganizationSettingsErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "SERVER_ERROR"
    | "INVALID_RESPONSE"
    | "NO_ORGANIZATION";

export interface OrganizationSettingsActionError {
    code: OrganizationSettingsErrorCode;
    message: string;
    errors?: Record<string, string[]>;
}

export type OrganizationSettingsActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: OrganizationSettingsActionError };

/** Client form model: numeric inputs stay strings until submission. */
export interface OrganizationSettingsFormValues {
    name: string;
    timezone: string;
    minAttendancePercent: string;
    recordingRetentionDays: string;
    attendanceRetentionDays: string;
    idleTracking: boolean;
    breaksAllowed: boolean;
    mentorLatenessAlerts: boolean;
    recordingConsentNotice: boolean;
    twoFactorRequired: boolean;
    aiTranscripts: boolean;
}
