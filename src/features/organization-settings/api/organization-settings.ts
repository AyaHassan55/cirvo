"use server";

import { connection } from "next/server";

import {
    AuthApiError,
    getOrganization as getOrganizationRequest,
    updateOrganization as updateOrganizationRequest,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import { organizationSettingsUpdateSchema } from "../schemas/organization-settings.schema";
import type {
    Organization,
    OrganizationSettingsActionError,
    OrganizationSettingsActionResult,
    OrganizationUpdateInput,
} from "../types";
import { resolvePrimaryOrganizationId } from "../utils/organization-settings";

function mapAuthError(
    error: unknown,
    fallbackMessage: string,
): OrganizationSettingsActionError {
    if (error instanceof AuthApiError) {
        switch (error.code) {
            case "VALIDATION":
                return {
                    code: "VALIDATION",
                    message: error.message || fallbackMessage,
                    errors: error.errors,
                };
            case "UNAUTHORIZED":
                return {
                    code: "UNAUTHORIZED",
                    message: error.message || fallbackMessage,
                };
            case "FORBIDDEN":
                return {
                    code: "FORBIDDEN",
                    message: error.message || fallbackMessage,
                };
            case "RATE_LIMIT":
                return {
                    code: "RATE_LIMIT",
                    message: error.message || fallbackMessage,
                };
            case "NETWORK_ERROR":
                return {
                    code: "NETWORK_ERROR",
                    message: error.message || fallbackMessage,
                };
            case "SERVER_ERROR":
            default:
                if (error.status === 404) {
                    return {
                        code: "NO_ORGANIZATION",
                        message: error.message || fallbackMessage,
                    };
                }
                return {
                    code: "SERVER_ERROR",
                    message: error.message || fallbackMessage,
                };
        }
    }

    console.error("[organization-settings] Unexpected API error:", error);
    return {
        code: "SERVER_ERROR",
        message: fallbackMessage,
    };
}

/**
 * Server action: fetch the current user's organization settings through
 * GET /orgs/{organization}. The organization id is resolved from the verified
 * server session, never accepted from the client.
 */
export async function getOrganizationSettings(): Promise<
    OrganizationSettingsActionResult<Organization>
> {
    // The session read (`returnToken`) and org fetch need a real request.
    // Keep this outside the try/catch so React can suspend/prepone during
    // prerendering instead of the catch block swallowing Next's dynamic
    // `headers()` rejection and logging it as an API error at build time.
    await connection();

    try {
        const user = await returnToken();
        const organizationId = resolvePrimaryOrganizationId(user);

        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const organization = await getOrganizationRequest(organizationId);
        return { success: true, data: organization };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(
                error,
                "Unable to load organization settings. Please try again.",
            ),
        };
    }
}

/**
 * Server action: validate and update the current user's organization through
 * PATCH /orgs/{organization}. The backend enforces the admin role; the
 * organization id is resolved from the verified server session.
 */
export async function updateOrganizationSettings(
    input: OrganizationUpdateInput,
): Promise<OrganizationSettingsActionResult<Organization>> {
    const parsed = organizationSettingsUpdateSchema.safeParse(input);

    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};

        for (const issue of parsed.error.issues) {
            const key = issue.path.join(".") || "settings";
            (fieldErrors[key] ??= []).push(issue.message);
        }

        return {
            success: false,
            error: {
                code: "VALIDATION",
                message: "Please check the form fields and try again.",
                errors: fieldErrors,
            },
        };
    }

    try {
        const user = await returnToken();
        const organizationId = resolvePrimaryOrganizationId(user);

        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const organization = await updateOrganizationRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data: organization };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(
                error,
                "Unable to save organization settings. Please try again.",
            ),
        };
    }
}
