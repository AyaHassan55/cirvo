import type { OfficeActionError } from "../types/office-api.types";

export type OfficeTranslate = (
    key: string,
    values?: Record<string, string | number>,
) => string;

function errorKey(error: OfficeActionError): string {
    switch (error.code) {
        case "UNAUTHORIZED":
            return "errors.sessionExpired";
        case "FORBIDDEN":
            return "errors.forbidden";
        case "NOT_FOUND":
            return "errors.notFound";
        case "VALIDATION":
            return "errors.validation";
        case "RATE_LIMIT":
            return error.retryAfter
                ? "errors.rateLimitedRetry"
                : "errors.rateLimited";
        case "NETWORK_ERROR":
            return "errors.network";
        case "INVALID_RESPONSE":
            return "errors.invalidResponse";
        case "NO_ORGANIZATION":
            return "errors.noOrganization";
        case "NO_WORKSPACE":
            return "errors.noWorkspace";
        case "GUEST_NOT_ADMITTED":
            return "errors.guestNotAdmitted";
        case "TOKEN_EXPIRED":
            return "errors.tokenExpired";
        case "MEDIA_PERMISSION_DENIED":
            return "errors.mediaPermissionDenied";
        case "SCREEN_SHARE_NOT_ALLOWED":
            return "errors.screenShareNotAllowed";
        case "SOURCE_NOT_ALLOWED":
            return "errors.sourceNotAllowed";
        default:
            return "errors.server";
    }
}

export function getOfficeErrorMessage(
    t: OfficeTranslate,
    error: OfficeActionError,
): string {
    const key = errorKey(error);
    if (error.code === "RATE_LIMIT" && error.retryAfter) {
        return t(key, { seconds: error.retryAfter });
    }
    return t(key);
}
