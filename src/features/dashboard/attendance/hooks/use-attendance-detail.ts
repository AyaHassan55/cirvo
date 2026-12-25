import { useQuery } from "@tanstack/react-query";
import { getAttendanceSessionDetails } from "../api/attendance-api";
import type { AttendanceRow } from "../types";

export function useAttendanceDetail(
    organizationId: string,
    attendanceSessionId: string,
) {
    return useQuery({
        queryKey: ["attendance-detail", organizationId, attendanceSessionId],
        queryFn: () => getAttendanceSessionDetails(organizationId, attendanceSessionId),
        staleTime: 3 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: !!organizationId && !!attendanceSessionId,
        refetchOnReconnect: false,
    });
}