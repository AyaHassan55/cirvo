import { useQuery } from "@tanstack/react-query";
import { fetchAuth } from "@/lib/auth/api-client";
import type {
    MyAttendanceData,
    MyAttendanceRole,
    AttendanceMetric,
    AttendanceCalendarMonth,
    AttendanceCalendarDay,
    AttendanceSession,
} from "@/features/dashboard/my-attendance/types";

export function useMyAttendance(
    role: MyAttendanceRole,
    options: {
        organizationId?: string;
        from?: string;
        to?: string;
        enabled?: boolean;
    } = {},
) {
    const orgId = options.organizationId || "";

    return useQuery({
        queryKey: ["my-attendance", orgId, role, options.from, options.to],
        queryFn: async () => {
            if (!orgId) {
                // Try to get organization from session
                try {
                    const { response } = await fetchAuth("/me", {
                        method: "GET",
                        cache: "no-store",
                    });
                    if (response.status === 200) {
                        const data = await response.json();
                        if (data && typeof data === "object" && "data" in data) {
                            const user = data.data;
                            if (user.organizationId) {
                                return {
                                    organizationId: user.organizationId,
                                    role,
                                    metrics: [],
                                    calendar: {
                                        year: new Date().getFullYear(),
                                        month: new Date().getMonth() + 1,
                                        leadingBlanks: 0,
                                        days: [],
                                    } as AttendanceCalendarMonth,
                                    recentSessions: [] as AttendanceSession[],
                                } as MyAttendanceData;
                            }
                        }
                    }
                } catch {
                    // Continue without organization ID
                }
            }
            // If we don't have organization ID yet, return placeholder data
            // that matches the MyAttendanceData shape
            return {
                role,
                metrics: [] as AttendanceMetric[],
                calendar: {
                    year: new Date().getFullYear(),
                    month: new Date().getMonth() + 1,
                    leadingBlanks: 0,
                    days: [] as AttendanceCalendarDay[],
                } as AttendanceCalendarMonth,
                recentSessions: [] as AttendanceSession[],
            } as MyAttendanceData;
        },
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: options.enabled !== false && !!orgId,
        refetchOnReconnect: false,
    });
}