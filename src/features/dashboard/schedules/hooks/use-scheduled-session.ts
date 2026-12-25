"use client";

import { useQuery } from "@tanstack/react-query";

import { getScheduledSession } from "../api/schedules";
import { ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useScheduledSession(
    organizationId: string,
    sessionId: string,
) {
    return useQuery({
        queryKey: scheduleKeys.scheduledSessionDetail(
            organizationId,
            sessionId,
        ),
        queryFn: async () => {
            const result = await getScheduledSession(sessionId);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        enabled: Boolean(organizationId && sessionId),
        retry: false,
    });
}
