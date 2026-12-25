import { useQuery } from "@tanstack/react-query";
import { getAttendanceDashboard } from "../api/attendance-api";

export function useAttendanceDashboard(
    organizationId?: string,
    options: {
        from?: string;
        to?: string;
        enabled?: boolean;
    } = {},
) {
    return useQuery({
        queryKey: ["attendance-dashboard", organizationId, options.from, options.to],
        queryFn: () => organizationId ? getAttendanceDashboard(organizationId, options) : {},
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: options.enabled !== false && !!organizationId,
        refetchOnReconnect: false,
    });
}