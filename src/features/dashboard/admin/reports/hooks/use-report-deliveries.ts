"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getReportDeliveries } from "../api/reports";
import type { ReportDeliveryFilters } from "../types";
import { ReportsRequestError } from "../utils/reports";
import { reportsKeys } from "./query-keys";

export function useReportDeliveries(
    organizationId: string | null,
    filters: ReportDeliveryFilters,
) {
    return useQuery({
        queryKey: reportsKeys.deliveries(organizationId ?? "", filters),
        queryFn: async () => {
            const result = await getReportDeliveries(filters);
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
