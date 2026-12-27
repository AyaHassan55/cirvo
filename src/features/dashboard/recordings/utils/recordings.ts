import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type {
    RecordingStatus,
    UploadStatus,
    RecordingsFeedbackKey,
} from "../types";

export class RecordingsRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "RecordingsRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getRecordingsErrorMessage(
    error: unknown,
    t: (key: RecordingsFeedbackKey) => string,
    fallback: RecordingsFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof RecordingsRequestError)) {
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
        case "NOT_FOUND":
            return t("notFound");
        case "VALIDATION":
            return (
                (error.errors &&
                    Object.values(error.errors).flat().find(Boolean)) ||
                t("validation")
            );
        case "INVALID_RESPONSE":
        case "SERVER_ERROR":
        default:
            return t(fallback);
    }
}

function normalizeStatusLabel(value: RecordingStatus | null | undefined): string {
    if (!value) return "unknown";
    switch (value) {
        case "recording":
            return "recording";
        case "ready":
            return "ready";
        case "failed":
            return "failed";
        default:
            return value;
    }
}

function normalizeUploadStatusLabel(value: UploadStatus | null | undefined): string {
    if (!value) return "unknown";
    switch (value) {
        case "pending":
            return "pending";
        case "uploading":
            return "uploading";
        case "uploaded":
            return "uploaded";
        case "retrying":
            return "retrying";
        case "failed":
            return "failed";
        default:
            return value;
    }
}

export function formatRecordingStatus(
    status: RecordingStatus | "unknown" | null | undefined,
    label: (key: string) => string,
): string {
    if (!status || status === "unknown") {
        return label("statusUnknown");
    }
    return label(`status.${normalizeStatusLabel(status)}`);
}

export function formatUploadStatus(
    uploadStatus: UploadStatus | null | undefined,
    label: (key: string) => string,
): string {
    if (!uploadStatus) {
        return label("uploadStatusUnknown");
    }
    return label(`uploadStatus.${normalizeUploadStatusLabel(uploadStatus)}`);
}

export function formatDurationSeconds(
    seconds: number | null | undefined,
): string {
    if (!seconds && seconds !== 0) return "—";
    const total = Math.trunc(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

export function formatSizeBytes(
    bytes: number | null | undefined,
): string {
    if (!bytes && bytes !== 0) return "—";
    const size = Math.trunc(bytes);
    if (size < 1024) return `${size} B`;
    const kb = size / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${Math.round(mb)} MB`;
    return `${Math.round(mb / 1024)} GB`;
}

export function formatRecordingDate(
    value: string | null | undefined,
    locale: string,
): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

export function isIntegrationConnected(
    state: string | null | undefined,
): boolean {
    return state === "connected";
}

export function isIntegrationError(
    state: string | null | undefined,
): boolean {
    return state === "error";
}
