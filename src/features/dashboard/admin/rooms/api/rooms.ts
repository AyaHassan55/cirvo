"use server";

import {
    AuthApiError,
    createOrganizationWorkspaceRoom as createOrganizationWorkspaceRoomRequest,
    deleteOrganizationWorkspaceRoom as deleteOrganizationWorkspaceRoomRequest,
    updateOrganizationWorkspaceRoom as updateOrganizationWorkspaceRoomRequest,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import {
    createRoomPayloadSchema,
    updateRoomPayloadSchema,
} from "../schemas/workspace.schema";
import type {
    CreateRoomInput,
    RoomResource,
    UpdateRoomInput,
    WorkspaceActionError,
    WorkspaceActionResult,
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

function mapRoomError(error: unknown, fallback: string): WorkspaceActionError {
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
        console.error("[rooms] Unexpected API error:", error);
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
            message: "Please check the room details.",
            errors,
        },
    };
}

function collectValidationErrors(
    issues: { path: PropertyKey[]; message: string }[],
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};
    for (const issue of issues) {
        const key = issue.path.map(String).join(".") || "room";
        (errors[key] ??= []).push(issue.message);
    }
    return errors;
}

function isValidId(value: string): boolean {
    return typeof value === "string" && value.trim().length > 0 && value.length <= 100;
}

export async function createRoom(
    workspaceId: string,
    input: CreateRoomInput,
): Promise<WorkspaceActionResult<RoomResource>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }
    const parsed = createRoomPayloadSchema.safeParse(input);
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
                    message: "Only organization admins can create rooms.",
                },
            };
        }

        const data = await createOrganizationWorkspaceRoomRequest(
            context.organizationId,
            workspaceId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapRoomError(error, "Unable to create the room."),
        };
    }
}

export async function updateRoom(
    workspaceId: string,
    roomId: string,
    input: UpdateRoomInput,
): Promise<WorkspaceActionResult<RoomResource>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }
    if (!isValidId(roomId)) {
        return validationResult({ roomId: ["Room ID is required."] });
    }
    const parsed = updateRoomPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }
    if (
        !Object.values(parsed.data).some((field) => field !== undefined)
    ) {
        return validationResult({
            room: ["Provide at least one room field to update."],
        });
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
                    message: "Only organization admins can update rooms.",
                },
            };
        }

        const data = await updateOrganizationWorkspaceRoomRequest(
            context.organizationId,
            workspaceId,
            roomId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapRoomError(error, "Unable to update the room."),
        };
    }
}

export async function deleteRoom(
    workspaceId: string,
    roomId: string,
): Promise<WorkspaceActionResult<void>> {
    if (!isValidId(workspaceId)) {
        return validationResult({ workspaceId: ["Workspace ID is required."] });
    }
    if (!isValidId(roomId)) {
        return validationResult({ roomId: ["Room ID is required."] });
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
                    message: "Only organization admins can delete rooms.",
                },
            };
        }

        await deleteOrganizationWorkspaceRoomRequest(
            context.organizationId,
            workspaceId,
            roomId,
        );
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapRoomError(error, "Unable to delete the room."),
        };
    }
}
