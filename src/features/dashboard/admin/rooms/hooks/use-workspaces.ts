"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getWorkspaces } from "../api/workspaces";
import { WorkspaceRequestError } from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useWorkspaces(organizationId: string, page: number) {
    const normalizedPage =
        Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;

    return useQuery({
        queryKey: roomsKeys.workspaceList(organizationId, {
            page: normalizedPage,
        }),
        queryFn: async () => {
            const result = await getWorkspaces({ page: normalizedPage });
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
