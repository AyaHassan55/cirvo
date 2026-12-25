"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getAuditLogs } from "../api/audit-logs";
import type { AuditLogFilters } from "../types/audit-log.types";
import { AuditLogsRequestError } from "../utils/audit-logs";
import { auditLogKeys } from "./query-keys";

export function useAuditLogs(
    organizationId: string | null,
    filters: AuditLogFilters,
    enabled = true,
) {
    return useQuery({
        queryKey: auditLogKeys.list(organizationId ?? "", filters),
        queryFn: async () => {
            const result = await getAuditLogs(filters);
            if (!result.success) {
                throw new AuditLogsRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId) && enabled,
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
