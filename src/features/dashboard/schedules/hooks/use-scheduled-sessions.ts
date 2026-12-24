"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getScheduledSessions } from "../api/schedules";
import { normalizeScheduledSessionFilters } from "../schemas/schedule.schema";
import type { ScheduledSessionFilters } from "../types";
import { ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useScheduledSessions(
    organizationId: string,
    filters: ScheduledSessionFilters,
) {
    const normalized = normalizeScheduledSessionFilters(filters);
    return useQuery({
        queryKey: scheduleKeys.scheduledSessionList(organizationId, normalized),
        queryFn: async () => {
            const result = await getScheduledSessions(normalized);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        enabled: Boolean(organizationId && normalized.from && normalized.to),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
