"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getSchedules } from "../api/schedules";
import type { ScheduleFilters } from "../types";
import { ScheduleRequestError, normalizeScheduleQuery } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useSchedules(
    organizationId: string,
    filters: ScheduleFilters,
) {
    const normalized = normalizeScheduleQuery(filters);
    return useQuery({
        queryKey: scheduleKeys.list(organizationId, normalized),
        queryFn: async () => {
            const result = await getSchedules(normalized);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
