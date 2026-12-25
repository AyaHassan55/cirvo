"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    cleanupAttendanceHistory,
    dismissCorrectionRequest,
    exportAttendanceCsv,
    getCorrectionRequests,
} from "../api/attendance";
import type { DismissCorrectionRequestInput } from "../types";
import {
    AttendanceRequestError,
    getAttendanceErrorMessage,
} from "../utils/attendance";
import { attendanceKeys } from "./query-keys";

export function useCorrectionRequests(
    organizationId: string | null,
    filters: { status?: string; attendanceSessionId?: string } = {},
) {
    return useQuery({
        queryKey: attendanceKeys.correctionRequests(
            organizationId ?? "",
            filters,
        ),
        queryFn: async () => {
            const result = await getCorrectionRequests(filters);
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

export function useDismissCorrectionRequest(organizationId: string | null) {
    const t = useTranslations("dashboardAttendance.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: attendanceKeys.dismissCorrectionRequest(orgId, "pending"),
        mutationFn: async (input: DismissCorrectionRequestInput) => {
            const result = await dismissCorrectionRequest(input);
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [
                        ...attendanceKeys.forOrganization(orgId),
                        "correction-requests",
                    ],
                }),
                queryClient.invalidateQueries({
                    queryKey: [
                        ...attendanceKeys.forOrganization(orgId),
                        "records",
                    ],
                }),
            ]);
            toast.success(t("dismissed"));
        },
        onError: (error) => {
            toast.error(
                getAttendanceErrorMessage(error, t, "dismissFailed"),
            );
        },
    });

    return {
        dismissCorrectionRequest: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}

export function useCleanupAttendanceHistory(organizationId: string | null) {
    const t = useTranslations("dashboardAttendance.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: attendanceKeys.cleanupHistory(orgId),
        mutationFn: async () => {
            const result = await cleanupAttendanceHistory();
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: attendanceKeys.forOrganization(orgId),
                }),
                queryClient.invalidateQueries({ queryKey: ["overview"] }),
            ]);
            toast.success(t("cleanupDone"));
        },
        onError: (error) => {
            toast.error(
                getAttendanceErrorMessage(error, t, "cleanupFailed"),
            );
        },
    });

    return {
        cleanupAttendanceHistory: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}

export function useExportAttendanceCsv() {
    const t = useTranslations("dashboardAttendance.feedback");

    const mutation = useMutation({
        mutationFn: async (filters: { from?: string; to?: string }) => {
            const result = await exportAttendanceCsv(filters);
            if (!result.success) {
                throw new AttendanceRequestError(result.error);
            }
            return result.data;
        },
        onError: (error) => {
            toast.error(getAttendanceErrorMessage(error, t, "exportFailed"));
        },
    });

    return {
        exportAttendanceCsv: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
