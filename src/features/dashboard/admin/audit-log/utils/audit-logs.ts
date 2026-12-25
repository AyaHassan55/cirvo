import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type { AuditLogFeedbackKey } from "../types/audit-log.types";

export class AuditLogsRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "AuditLogsRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getAuditLogsErrorMessage(
    error: unknown,
    t: (key: AuditLogFeedbackKey) => string,
    fallback: AuditLogFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof AuditLogsRequestError)) {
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
        case "NO_ORGANIZATION":
            return t("noOrganization");
        case "VALIDATION":
            return (
                error.errors &&
                Object.values(error.errors).flat().find(Boolean)
            ) ?? t("validation");
        case "NOT_FOUND":
        case "INVALID_RESPONSE":
        case "SERVER_ERROR":
        default:
            return t(fallback);
    }
}

export function formatAuditLogTimestamp(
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

export function formatAuditLogFieldValue(value: unknown): string {
    if (value === null || value === undefined) return "—";
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}
