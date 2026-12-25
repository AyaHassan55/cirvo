export type ReportRange = "daily" | "weekly" | "monthly";

export type ReportTeam = "frontend" | "backend" | "uiux";

export type ReportRole = "mentor" | "student";


export interface ReportRow {
    id: string;
    initials: string;
    name: string;
    team: ReportTeam;
    role: ReportRole;

    sessions: string;

    punctuality: number;

    avgLateness: string;

    connected: string;
    leftEarly: number;
}

export interface HoursBar {

    date: string;
    scheduled: number;
    connected: number;
}

export interface PunctualityPoint {
    date: string;
    value: number;
}

export type ReportWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ReportKind = "daily_summary" | "weekly_summary" | "alert";
export type ReportDeliveryStatus = "queued" | "sent" | "failed";

export interface ReportSettings {
    sendTime: string;
    weeklyDay: ReportWeekday;
}

export interface ReportSettingsInput {
    sendTime: string;
    weeklyDay: ReportWeekday;
}

export interface ReportRecipient {
    id: string;
    email: string;
    dailySummary: boolean;
    weeklySummary: boolean;
    alerts: boolean;
}

export interface ReportRecipientInput {
    email: string;
    dailySummary: boolean;
    weeklySummary: boolean;
    alerts: boolean;
}

export interface ReportDeliveryFilters {
    kind?: ReportKind;
    status?: ReportDeliveryStatus;
}

export interface ReportDeliveryRecord {
    id: string | null;
    kind: string | null;
    status: string | null;
    recipientEmail: string | null;
    createdAt: string | null;
    scheduledFor: string | null;
    sentAt: string | null;
    error: string | null;
    raw: Record<string, unknown> | string;
}

export interface ReportDeliveryListResult {
    items: ReportDeliveryRecord[];
}

export type ReportsFeedbackKey =
    | "settingsLoadFailed"
    | "settingsSaveFailed"
    | "settingsSaved"
    | "recipientsLoadFailed"
    | "recipientCreateFailed"
    | "recipientUpdateFailed"
    | "recipientDeleteFailed"
    | "recipientCreated"
    | "recipientUpdated"
    | "recipientDeleted"
    | "deliveriesLoadFailed"
    | "validation"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "notFound"
    | "retry"
    | "retrying";
