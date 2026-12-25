import { AuthApiError } from "@/lib/auth/api-client";

import type {
    OfficeActionError,
    OfficeActionResult,
} from "../types/office-api.types";

export function mapOfficeError(
    error: unknown,
    fallbackMessage: string,
    options: { forbiddenCode?: "FORBIDDEN" | "GUEST_NOT_ADMITTED" } = {},
): OfficeActionError {
    if (error instanceof AuthApiError) {
        switch (error.code) {
            case "VALIDATION":
                return {
                    code: "VALIDATION",
                    message: fallbackMessage,
                    errors: error.errors,
                    status: error.status,
                };
            case "RATE_LIMIT":
                return {
                    code: "RATE_LIMIT",
                    message: fallbackMessage,
                    status: error.status,
                    retryAfter: error.retryAfter,
                };
            case "UNAUTHORIZED":
                return {
                    code: "UNAUTHORIZED",
                    message: fallbackMessage,
                    status: error.status ?? 401,
                };
            case "FORBIDDEN":
                return {
                    code: options.forbiddenCode ?? "FORBIDDEN",
                    message: fallbackMessage,
                    status: error.status ?? 403,
                };
            case "NETWORK_ERROR":
                return {
                    code: "NETWORK_ERROR",
                    message: fallbackMessage,
                };
            case "INVALID_RESPONSE":
                return {
                    code: "INVALID_RESPONSE",
                    message: fallbackMessage,
                    status: error.status,
                };
            default:
                if (error.status === 404) {
                    return {
                        code: "NOT_FOUND",
                        message: fallbackMessage,
                        status: 404,
                    };
                }
                return {
                    code: "SERVER_ERROR",
                    message: fallbackMessage,
                    status: error.status,
                };
        }
    }

    console.error("[virtual-office] Unexpected API error:", error);
    return { code: "SERVER_ERROR", message: fallbackMessage };
}

export function validationFailure(
    errors: Record<string, string[]>,
): { success: false; error: OfficeActionError } {
    return {
        success: false,
        error: {
            code: "VALIDATION",
            message: "Please check the office request.",
            errors,
        },
    };
}

export function collectZodErrors(
    issues: { path: PropertyKey[]; message: string }[],
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};
    for (const issue of issues) {
        const key = issue.path.map(String).join(".") || "request";
        (errors[key] ??= []).push(issue.message);
    }
    return errors;
}

export function ok<T>(data: T): OfficeActionResult<T> {
    return { success: true, data };
}

export function fail(error: OfficeActionError): OfficeActionResult<never> {
    return { success: false, error };
}
