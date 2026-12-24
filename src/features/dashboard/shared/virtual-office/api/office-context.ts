"use server";

import {
    getOrganizationWorkspace,
    getOrganizationWorkspaces,
} from "@/lib/auth/api-client";

import { getGuestSessionAuth } from "./guest-session";
import { resolveOfficeMember } from "./office-auth";
import { fail, mapOfficeError, ok } from "./office-errors";
import type {
    GuestOfficeBootstrap,
    MemberOfficeBootstrap,
    OfficeActionResult,
    OfficeWorkspaceSummary,
} from "../types/office-api.types";
import type { WorkspaceResource } from "@/features/dashboard/admin/rooms/types";

function summarizeWorkspace(
    workspace: WorkspaceResource,
): OfficeWorkspaceSummary {
    return {
        id: workspace.id,
        name: workspace.name,
        rooms: workspace.rooms.map((room) => ({
            id: room.id,
            name: room.name,
            privacy: room.privacy,
            guestsAllowed: room.guestsAllowed,
            microphoneAllowed: room.microphoneAllowed,
            cameraAllowed: room.cameraAllowed,
            screenShareAllowed: room.screenShareAllowed,
            recordingAllowed: room.recordingAllowed,
        })),
    };
}

export async function getMemberOfficeBootstrap(input: {
    workspaceId?: string | null;
    roomId?: string | null;
}): Promise<OfficeActionResult<MemberOfficeBootstrap>> {
    const member = await resolveOfficeMember();
    if (!member.ok) {
        return fail(member.error);
    }

    try {
        const requestedWorkspaceId = input.workspaceId?.trim() || null;
        const requestedRoomId = input.roomId?.trim() || null;

        const list = await getOrganizationWorkspaces(
            member.context.organizationId,
            { page: 1 },
        );
        const workspaces = list.items;
        const workspaceOptions = workspaces.map((workspace) => ({
            id: workspace.id,
            name: workspace.name,
        }));

        let activeWorkspace: WorkspaceResource | null = null;

        if (requestedWorkspaceId) {
            activeWorkspace =
                workspaces.find(
                    (workspace) => workspace.id === requestedWorkspaceId,
                ) ?? null;

            if (!activeWorkspace) {
                activeWorkspace = await getOrganizationWorkspace(
                    member.context.organizationId,
                    requestedWorkspaceId,
                );
            }
        } else {
            activeWorkspace = workspaces[0] ?? null;
        }

        const summarizedWorkspace = activeWorkspace
            ? summarizeWorkspace(activeWorkspace)
            : null;

        if (
            summarizedWorkspace &&
            !workspaceOptions.some((item) => item.id === summarizedWorkspace.id)
        ) {
            workspaceOptions.push({
                id: summarizedWorkspace.id,
                name: summarizedWorkspace.name,
            });
        }

        const selectedRoomId =
            requestedRoomId &&
            summarizedWorkspace?.rooms.some(
                (room) => room.id === requestedRoomId,
            )
                ? requestedRoomId
                : null;

        return ok({
            kind: "member",
            user: {
                id: member.context.userId,
                name: member.context.userName,
            },
            organizationId: member.context.organizationId,
            role: member.context.role,
            canManageMeeting: member.context.canManageMeeting,
            workspace: summarizedWorkspace,
            workspaces: workspaceOptions,
            selectedRoomId,
        });
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to load the virtual office."),
        );
    }
}

export async function getGuestOfficeBootstrap(): Promise<
    OfficeActionResult<GuestOfficeBootstrap>
> {
    const session = await getGuestSessionAuth();
    if (!session.authenticated) {
        return ok({
            kind: "guest",
            status: "unauthenticated",
            workspace: null,
        });
    }

    return ok({
        kind: "guest",
        status: "waiting_admission",
        workspace: null,
    });
}
