import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type { AttendanceFeedbackKey } from "../types";

export class AttendanceRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "AttendanceRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getAttendanceErrorMessage(
    error: unknown,
    t: (key: AttendanceFeedbackKey) => string,
    fallback: AttendanceFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof AttendanceRequestError)) {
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

export function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    const first = parts[0]?.charAt(0) ?? "";
    const second = parts.length > 1 ? parts[parts.length - 1]?.charAt(0) ?? "" : "";
    return `${first}${second}`.toUpperCase();
}

export function formatSecondsDuration(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds <= 0) return "0m";
    const totalMinutes = Math.floor(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

export function formatDateTimeValue(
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

export function formatTimeRange(
    startsAt: string | null,
    endsAt: string | null,
): string {
    if (!startsAt || !endsAt) return "—";
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf())) {
        return "—";
    }
    const formatter = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });
    return `${formatter.format(start)} – ${formatter.format(end)}`;
}

export function formatTimeValue(value: string | null): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

export function getConnectedRatio(
    connectedSeconds: number,
    startsAt: string | null,
    endsAt: string | null,
): number {
    if (!startsAt || !endsAt || connectedSeconds <= 0) return 0;
    const start = new Date(startsAt).valueOf();
    const end = new Date(endsAt).valueOf();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
    return Math.min(1, Math.max(0, connectedSeconds / ((end - start) / 1000)));
}

export function normalizeReasonInput(value: string): string | null {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}
