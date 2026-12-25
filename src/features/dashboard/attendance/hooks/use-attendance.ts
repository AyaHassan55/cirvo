"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
    getAttendanceDashboard,
    getAttendanceRecords,
} from "../api/attendance";
import type { AttendanceRecordFilters } from "../types";
import { AttendanceRequestError } from "../utils/attendance";
import { attendanceKeys } from "./query-keys";

export function useAttendanceRecords(
    organizationId: string | null,
    filters: AttendanceRecordFilters,
) {
    return useQuery({
        queryKey: attendanceKeys.records(organizationId ?? "", filters),
        queryFn: async () => {
            const result = await getAttendanceRecords(filters);
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

export function useAttendanceDashboard(
    organizationId: string | null,
    filters: { from?: string; to?: string } = {},
) {
    return useQuery({
        queryKey: attendanceKeys.dashboard(organizationId ?? "", filters),
        queryFn: async () => {
            const result = await getAttendanceDashboard(filters);
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
