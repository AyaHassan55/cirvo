"use server";

import {
    AuthApiError,
    createOrganizationWorkspace as createOrganizationWorkspaceRequest,
    deleteOrganizationWorkspace as deleteOrganizationWorkspaceRequest,
    getOrganizationWorkspace as getOrganizationWorkspaceRequest,
    getOrganizationWorkspaces as getOrganizationWorkspacesRequest,
    updateOrganizationWorkspace as updateOrganizationWorkspaceRequest,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import {
    createWorkspacePayloadSchema,
    updateWorkspacePayloadSchema,
    workspaceQuerySchema,
} from "../schemas/workspace.schema";
import type {
    CreateWorkspaceInput,
    UpdateWorkspaceInput,
    WorkspaceActionError,
    WorkspaceActionResult,
    WorkspaceListResult,
    WorkspaceResource,
    WorkspacesQueryParams,
} from "../types";

async function getOrganizationContext(): Promise<{
    organizationId: string;
    isAdmin: boolean;
} | null> {
    const user = await returnToken();
    const membership = user?.memberships?.[0];
    if (!membership?.organizationId) {
        return null;
    }

    return {
        organizationId: membership.organizationId,
        isAdmin: membership.role.trim().toLowerCase() === "admin",
    };
}

function mapWorkspaceError(
    error: unknown,
    fallback: string,
): WorkspaceActionError {
    if (error instanceof AuthApiError) {
        if (error.code === "VALIDATION") {
            return {
                code: "VALIDATION",
                message: error.message || fallback,
                errors: error.errors,
            };
        }
        if (
            error.code === "UNAUTHORIZED" ||
            error.code === "FORBIDDEN" ||
            error.code === "RATE_LIMIT" ||
            error.code === "NETWORK_ERROR" ||
            error.code === "INVALID_RESPONSE"
        ) {
            return {
                code: error.code,
                message: error.message || fallback,
            };
        }
        if (error.status === 404) {
            return { code: "NOT_FOUND", message: fallback };
        }
    } else {
        console.error("[workspaces] Unexpected API error:", error);
    }

    return { code: "SERVER_ERROR", message: fallback };
}

function validationResult(
    errors: Record<string, string[]>,
): WorkspaceActionResult<never> {
    return {
        success: false,
        error: {
            code: "VALIDATION",
            message: "Please check the office details.",
            errors,
        },
    };
}

function collectValidationErrors(
    issues: { path: PropertyKey[]; message: string }[],
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};
    for (const issue of issues) {
        const key = issue.path.map(String).join(".") || "workspace";
        (errors[key] ??= []).push(issue.message);
    }
    return errors;
}

function isValidId(value: string): boolean {
    return typeof value === "string" && value.trim().length > 0 && value.length <= 100;
}

export async function getWorkspaces(
    params: WorkspacesQueryParams,
): Promise<WorkspaceActionResult<WorkspaceListResult>> {
    const parsed = workspaceQuerySchema.safeParse(params);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }

    try {
        const context = await getOrganizationContext();
        if (!context) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const data = await getOrganizationWorkspacesRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapWorkspaceError(error, "Unable to load offices."),
        };
    }
}

export async function getWorkspace(
    workspaceId: string,
): Promise<WorkspaceActionResult<WorkspaceResource>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }

    try {
        const context = await getOrganizationContext();
        if (!context) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const data = await getOrganizationWorkspaceRequest(
            context.organizationId,
            workspaceId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapWorkspaceError(error, "Unable to load the office."),
        };
    }
}

export async function createWorkspace(
    input: CreateWorkspaceInput,
): Promise<WorkspaceActionResult<WorkspaceResource>> {
    const parsed = createWorkspacePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }

    try {
        const context = await getOrganizationContext();
        if (!context) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        if (!context.isAdmin) {
            return {
                success: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Only organization admins can create offices.",
                },
            };
        }

        const data = await createOrganizationWorkspaceRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapWorkspaceError(error, "Unable to create the office."),
        };
    }
}

export async function updateWorkspace(
    workspaceId: string,
    input: UpdateWorkspaceInput,
): Promise<WorkspaceActionResult<WorkspaceResource>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }
    const parsed = updateWorkspacePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }

    try {
        const context = await getOrganizationContext();
        if (!context) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        if (!context.isAdmin) {
            return {
                success: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Only organization admins can update offices.",
                },
            };
        }

        const data = await updateOrganizationWorkspaceRequest(
            context.organizationId,
            workspaceId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapWorkspaceError(error, "Unable to update the office."),
        };
    }
}

export async function deleteWorkspace(
    workspaceId: string,
): Promise<WorkspaceActionResult<void>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }

    try {
        const context = await getOrganizationContext();
        if (!context) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        if (!context.isAdmin) {
            return {
                success: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Only organization admins can delete offices.",
                },
            };
        }

        await deleteOrganizationWorkspaceRequest(
            context.organizationId,
            workspaceId,
        );
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapWorkspaceError(error, "Unable to delete the office."),
        };
    }
}
