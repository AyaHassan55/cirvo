"use client";

import { useQuery } from "@tanstack/react-query";

import { getPlatformOverview } from "@/features/platform-admin/api";
import { platformAdminKeys } from "./queryKeys";

/**
 * Fetches platform overview statistics.
 * Cached for 30 seconds, no refetch on window focus, no retry.
 */
export function usePlatformOverview() {
    return useQuery({
        queryKey: platformAdminKeys.overview(),
        queryFn: () => getPlatformOverview(),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
