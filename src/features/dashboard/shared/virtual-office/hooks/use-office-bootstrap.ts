"use client";

import { useQuery } from "@tanstack/react-query";

import {
    getGuestOfficeBootstrap,
    getMemberOfficeBootstrap,
} from "../api/office-context";
import { unwrapOfficeResult } from "../utils/office";
import { officeKeys } from "./queryKeys";

export function useMemberOfficeBootstrap(
    workspaceId: string | null,
    roomId: string | null,
    enabled = true,
) {
    return useQuery({
        queryKey: officeKeys.bootstrap("member", workspaceId, roomId),
        queryFn: async () =>
            unwrapOfficeResult(
                await getMemberOfficeBootstrap({ workspaceId, roomId }),
            ),
        enabled,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: false,
    });
}

export function useGuestOfficeBootstrap(enabled = true) {
    return useQuery({
        queryKey: officeKeys.bootstrap("guest"),
        queryFn: async () =>
            unwrapOfficeResult(await getGuestOfficeBootstrap()),
        enabled,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: false,
    });
}
