import type { WorkspacesQueryParams } from "../types";

function normalizePage(page: number): number {
    if (!Number.isFinite(page) || page < 1) {
        return 1;
    }
    return Math.floor(page);
}

export const roomsKeys = {
    all: ["admin-rooms"] as const,
    workspacesAll: (organizationId: string) =>
        [...roomsKeys.all, "workspaces", organizationId] as const,
    workspaceLists: (organizationId: string) =>
        [...roomsKeys.workspacesAll(organizationId), "list"] as const,
    workspaceList: (
        organizationId: string,
        params: WorkspacesQueryParams,
    ) =>
        [
            ...roomsKeys.workspaceLists(organizationId),
            { page: normalizePage(params.page) },
        ] as const,
    workspaceDetails: (organizationId: string) =>
        [...roomsKeys.workspacesAll(organizationId), "detail"] as const,
    workspaceDetail: (organizationId: string, workspaceId: string) =>
        [...roomsKeys.workspaceDetails(organizationId), workspaceId] as const,
    createWorkspace: (organizationId: string) =>
        [...roomsKeys.workspacesAll(organizationId), "create"] as const,
    updateWorkspace: (organizationId: string, workspaceId: string) =>
        [
            ...roomsKeys.workspacesAll(organizationId),
            "update",
            workspaceId,
        ] as const,
    deleteWorkspace: (organizationId: string, workspaceId: string) =>
        [
            ...roomsKeys.workspacesAll(organizationId),
            "delete",
            workspaceId,
        ] as const,
    createRoom: (organizationId: string, workspaceId: string) =>
        [
            ...roomsKeys.workspaceDetail(organizationId, workspaceId),
            "create-room",
        ] as const,
    updateRoom: (
        organizationId: string,
        workspaceId: string,
        roomId: string,
    ) =>
        [
            ...roomsKeys.workspaceDetail(organizationId, workspaceId),
            "update-room",
            roomId,
        ] as const,
    deleteRoom: (
        organizationId: string,
        workspaceId: string,
        roomId: string,
    ) =>
        [
            ...roomsKeys.workspaceDetail(organizationId, workspaceId),
            "delete-room",
            roomId,
        ] as const,
    organizationMembers: (organizationId: string) =>
        [...roomsKeys.all, "organization-members", organizationId] as const,
} as const;
