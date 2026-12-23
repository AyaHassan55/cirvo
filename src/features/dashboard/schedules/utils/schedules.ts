import type {
    ScheduleActionError,
    ScheduleErrorCode,
    ScheduleFilters,
} from "../types";
import type { ScheduleFormValues } from "../schemas/schedule.schema";
import { normalizeScheduleFilters } from "../schemas/schedule.schema";

export class ScheduleRequestError extends Error {
    code: ScheduleErrorCode;
    errors?: Record<string, string[]>;

    constructor(error: ScheduleActionError) {
        super(error.message);
        this.name = "ScheduleRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function normalizeScheduleQuery(
    filters: ScheduleFilters,
): ScheduleFilters {
    return normalizeScheduleFilters(filters);
}

export type ScheduleFeedbackKey =
    | "loadFailed"
    | "createFailed"
    | "updateFailed"
    | "endFailed"
    | "exceptionsLoadFailed"
    | "exceptionCreateFailed"
    | "exceptionDeleteFailed"
    | "sessionLoadFailed"
    | "notFound"
    | "unauthorized"
    | "forbidden"
    | "networkError"
    | "rateLimited"
    | "noOrganization"
    | "validation";

export function getScheduleErrorMessage(
    error: unknown,
    t: (key: ScheduleFeedbackKey) => string,
    fallback: ScheduleFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof ScheduleRequestError)) {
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

export function mapScheduleFieldToFormField(
    backendField: string,
): keyof ScheduleFormValues | null {
    const field = backendField.split(".")[0] ?? backendField;
    switch (field) {
        case "kind":
        case "name":
        case "days":
        case "starts_on":
            return field === "starts_on" ? "startsOn" : field;
        case "ends_on":
            return "endsOn";
        case "start_time":
            return "startTime";
        case "end_time":
            return "endTime";
        case "timezone":
            return "timezone";
        case "grace_minutes":
            return "graceMinutes";
        case "min_attendance_minutes":
            return "minAttendanceMinutes";
        case "break_minutes":
            return "breakMinutes";
        case "membership_id":
        case "team_id":
            return "assignmentId";
        case "reason":
            return "reason";
        default:
            return null;
    }
}
