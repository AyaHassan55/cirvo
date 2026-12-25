import { useQuery } from "@tanstack/react-query";
import { getAttendanceRecords } from "../api/attendance-api";
import type { AttendanceRow } from "../types";

export function useAttendanceRecords(
    organizationId: string,
    options: {
        from?: string;
        to?: string;
        status?: string;
        role?: string;
        enabled?: boolean;
    } = {},
) {
    return useQuery({
        queryKey: ["attendance-records", organizationId, options.from, options.to, options.status, options.role],
        queryFn: () => getAttendanceRecords(organizationId, options),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: options.enabled !== false && !!organizationId,
        refetchOnReconnect: false,
    });
}