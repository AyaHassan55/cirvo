"use client";

import { useQuery } from "@tanstack/react-query";

import { getSchedule } from "../api/schedules";
import { ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useSchedule(organizationId: string, scheduleId: string) {
    return useQuery({
        queryKey: scheduleKeys.detail(organizationId, scheduleId),
        queryFn: async () => {
            const result = await getSchedule(scheduleId);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        enabled: Boolean(organizationId && scheduleId),
        retry: false,
    });
}
