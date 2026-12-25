import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
    CorrectionRequest,
    AttendanceCorrectionFormValues,
    ReviewRequestFormValues,
} from "../types";
import { getCorrectionRequests, createAttendanceCorrection, createCorrectionRequest } from "../api/attendance-api";

export function useCorrectionRequests(
    organizationId: string,
    options: {
        status?: "pending" | "applied" | "dismissed";
        attendance_session_id?: string;
        enabled?: boolean;
    } = {},
) {
    return useQuery({
        queryKey: ["correction-requests", organizationId, options.status, options.attendance_session_id],
        queryFn: () => getCorrectionRequests(organizationId, options),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
        enabled: options.enabled !== false && !!organizationId,
        refetchOnReconnect: false,
    });
}

export function useCreateAttendanceCorrection(
    organizationId: string,
    attendanceSessionId: string,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: AttendanceCorrectionFormValues) =>
            createAttendanceCorrection(organizationId, attendanceSessionId, variables),
        onSuccess: (data, variables) => {
            // Invalidate and refetch correction requests
            queryClient.invalidateQueries({
                queryKey: ["correction-requests", organizationId],
            });
            // Optionally refresh attendance details
            queryClient.invalidateQueries({
                queryKey: ["attendance-records", organizationId],
            });
        },
        onError: (error: Error) => {
            // Error notification would be done in the component
        },
    });
}

export function useCreateReviewRequest(
    organizationId: string,
    attendanceSessionId: string,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: ReviewRequestFormValues) =>
            createCorrectionRequest(organizationId, variables),
        onSuccess: (data, variables) => {
            // Invalidate and refetch correction requests
            queryClient.invalidateQueries({
                queryKey: ["correction-requests", organizationId],
            });
            // Optionally refresh attendance details
            queryClient.invalidateQueries({
                queryKey: ["attendance-records", organizationId],
            });
        },
        onError: (error: Error) => {
            // Error notification would be done in the component
        },
    });
}