"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getScheduleExceptions } from "../api/schedules";
import { normalizeScheduleExceptionFilters } from "../schemas/schedule.schema";
import type { ScheduleExceptionFilters } from "../types";
import {
    ScheduleRequestError,
} from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useScheduleExceptions(
    organizationId: string,
    filters: ScheduleExceptionFilters,
) {
    const normalized = normalizeScheduleExceptionFilters(filters);
    return useQuery({
        queryKey: scheduleKeys.exceptionList(organizationId, normalized),
        queryFn: async () => {
            const result = await getScheduleExceptions(normalized);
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
