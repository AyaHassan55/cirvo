import "server-only";

import {
    AuthApiError,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import type {
    DashboardActionError,
    DashboardActionResult,
    DashboardOrganizationContext,
} from "../types/action-result";

export type {
    DashboardActionError,
    DashboardActionResult,
    DashboardOrganizationContext,
    DashboardErrorCode,
} from "../types/action-result";

export async function getDashboardOrganizationContext(): Promise<
    DashboardOrganizationContext | null
> {
    const user = await returnToken();
    const membership = user?.memberships?.[0];
    if (!membership?.organizationId) {
        return null;
    }

    return {
        organizationId: membership.organizationId,
        isAdmin: membership.role?.trim().toLowerCase() === "admin",
    };
}

export function mapDashboardError(
    error: unknown,
    fallback: string,
    feature: string,
): DashboardActionError {
    if (error instanceof AuthApiError) {
        switch (error.code) {
            case "VALIDATION":
                return {
                    code: "VALIDATION",
                    message: fallback,
                    errors: error.errors,
                };
            case "UNAUTHORIZED":
            case "FORBIDDEN":
            case "RATE_LIMIT":
            case "NETWORK_ERROR":
            case "INVALID_RESPONSE":
                return { code: error.code, message: fallback };
            case "SERVER_ERROR":
                if (error.status === 404) {
                    return { code: "NOT_FOUND", message: fallback };
                }
                return { code: "SERVER_ERROR", message: fallback };
            default:
                return { code: "SERVER_ERROR", message: fallback };
        }
    }

    console.error(`[${feature}] Unexpected API error:`, error);
    return { code: "SERVER_ERROR", message: fallback };
}

export function validationResult<T>(
    errors: Record<string, string[]>,
    message = "Please check the submitted details.",
): DashboardActionResult<T> {
    return {
        success: false,
        error: {
            code: "VALIDATION",
            message,
            errors,
        },
    };
}

export function collectValidationErrors(
    issues: { path: PropertyKey[]; message: string }[],
    fallbackField = "form",
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};
    for (const issue of issues) {
        const key = issue.path.map(String).join(".") || fallbackField;
        (errors[key] ??= []).push(issue.message);
    }
    return errors;
}

export function forbiddenResult<T>(message: string): DashboardActionResult<T> {
    return {
        success: false,
        error: { code: "FORBIDDEN", message },
    };
}

export function noOrganizationResult<T>(): DashboardActionResult<T> {
    return {
        success: false,
        error: {
            code: "NO_ORGANIZATION",
            message: "No organization is linked to this account.",
        },
    };
}
