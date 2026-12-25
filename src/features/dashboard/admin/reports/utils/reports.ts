import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type {
    ReportKind,
    ReportRecipient,
    ReportSettings,
    ReportWeekday,
    ReportsFeedbackKey,
} from "../types";

export class ReportsRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "ReportsRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getReportsErrorMessage(
    error: unknown,
    t: (key: ReportsFeedbackKey) => string,
    fallback: ReportsFeedbackKey,
): string {
    if (!(error instanceof ReportsRequestError)) {
        return t(fallback);
    }

    switch (error.code) {
        case "UNAUTHORIZED":
            return t("unauthorized");
        case "FORBIDDEN":
            return t("forbidden");
        case "RATE_LIMIT":
            return t("rateLimited");
        case "NETWORK_ERROR":
            return t("networkError");
        case "NOT_FOUND":
            return t("notFound");
        case "NO_ORGANIZATION":
            return t("noOrganization");
        case "VALIDATION":
            return (
                error.errors &&
                Object.values(error.errors).flat().find(Boolean)
            ) ?? t("validation");
        case "INVALID_RESPONSE":
        case "SERVER_ERROR":
        default:
            return t(fallback);
    }
}

export function formatReportDateTime(
    value: string | null,
    locale: string,
): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function getWeekdayOptions(locale: string): {
    value: ReportWeekday;
    label: string;
}[] {
    const formatter = new Intl.DateTimeFormat(
        locale === "ar" ? "ar-EG" : "en-US",
        { weekday: "long", timeZone: "UTC" },
    );
    // 2023-01-02 was a Monday, so index 0 maps to weekday 1.
    const monday = Date.UTC(2023, 0, 2);
    return ([1, 2, 3, 4, 5, 6, 7] as ReportWeekday[]).map((day) => ({
        value: day,
        label: formatter.format(new Date(monday + (day - 1) * 86_400_000)),
    }));
}

export function getReportKindLabelKey(kind: string): string {
    switch (kind) {
        case "daily_summary":
            return "reports.kinds.daily_summary";
        case "weekly_summary":
            return "reports.kinds.weekly_summary";
        case "alert":
            return "reports.kinds.alert";
        default:
            return "";
    }
}

export function getReportStatusLabelKey(status: string): string {
    switch (status) {
        case "queued":
            return "reports.statuses.queued";
        case "sent":
            return "reports.statuses.sent";
        case "failed":
            return "reports.statuses.failed";
        default:
            return "";
    }
}

export function getRecipientPermissionSummary(
    recipient: ReportRecipient,
): string[] {
    const keys: string[] = [];
    if (recipient.dailySummary) keys.push("daily");
    if (recipient.weeklySummary) keys.push("weekly");
    if (recipient.alerts) keys.push("alerts");
    return keys;
}

export function settingsToForm(settings: ReportSettings): ReportSettings {
    return {
        sendTime: settings.sendTime.slice(0, 5),
        weeklyDay: settings.weeklyDay,
    };
}

export function normalizeReportKind(value: string): ReportKind | "" {
    if (
        value === "daily_summary" ||
        value === "weekly_summary" ||
        value === "alert"
    ) {
        return value;
    }
    return "";
}
