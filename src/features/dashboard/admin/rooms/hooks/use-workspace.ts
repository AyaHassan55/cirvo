"use client";

import { useQuery } from "@tanstack/react-query";

import { getWorkspace } from "../api/workspaces";
import { WorkspaceRequestError } from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useWorkspace(
    organizationId: string,
    workspaceId: string | null,
) {
    const normalizedId = workspaceId ?? "";

    return useQuery({
        queryKey: roomsKeys.workspaceDetail(organizationId, normalizedId),
        queryFn: async () => {
            if (!normalizedId) {
                throw new WorkspaceRequestError({
                    code: "NOT_FOUND",
                    message: "Workspace ID is missing.",
                });
            }
            const result = await getWorkspace(normalizedId);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId && normalizedId),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
