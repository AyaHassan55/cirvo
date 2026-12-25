import { useQuery } from "@tanstack/react-query";
import { getAttendanceSummary } from "../api/attendance-api";

export function useAttendanceSummary(
    organizationId?: string,
    options: {
        period?: "day" | "week" | "month";
        enabled?: boolean;
    } = {},
) {
    return useQuery({
        queryKey: ["attendance-summary", organizationId, options.period],
        queryFn: () => organizationId ? getAttendanceSummary(organizationId, options) : {},
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: options.enabled !== false && !!organizationId,
        refetchOnReconnect: false,
    });
}