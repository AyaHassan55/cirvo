"use client";

import { useQuery } from "@tanstack/react-query";

import { listPlatformOrganizations } from "@/features/platform-admin/api";
import type { OrganizationStatus } from "@/features/platform-admin/types";
import { platformAdminKeys } from "./queryKeys";

/**
 * Lists platform organizations with optional status filter and pagination.
 */
export function usePlatformOrganizations(
    status?: OrganizationStatus,
    page: number = 1,
    perPage: number = 20,
) {
    return useQuery({
        queryKey: platformAdminKeys.organizations({ status, page, perPage }),
        queryFn: () => listPlatformOrganizations(status, page, perPage),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
