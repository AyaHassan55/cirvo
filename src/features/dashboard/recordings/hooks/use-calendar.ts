"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    getCalendarStatus,
    connectCalendar,
    disconnectCalendar,
} from "../api/actions";
import type { CalendarConnectInput, CalendarStatus } from "../types";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useCalendar(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");

    return useQuery({
        queryKey: recordingKeys.calendar(organizationId),
        queryFn: async (): Promise<CalendarStatus> => {
            const result = await getCalendarStatus();

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        enabled: Boolean(organizationId),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

export function useCalendarConnect(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.calendarConnect(),
        mutationFn: async (
            input: CalendarConnectInput,
        ): Promise<{ authorizationUrl: string }> => {
            const result = await connectCalendar(input);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.calendar(organizationId),
            });

            toast.success(t("calendarConnected"));
        },
        onError: (error) => {
            toast.error(
                getRecordingsErrorMessage(error, t, "calendarConnectFailed"),
            );
        },
    });

    return {
        connectCalendar: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}

export function useCalendarDisconnect(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.calendarDisconnect(),
        mutationFn: async (): Promise<void> => {
            const result = await disconnectCalendar();

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.calendar(organizationId),
            });

            toast.success(t("calendarDisconnected"));
        },
        onError: (error) => {
            toast.error(
                getRecordingsErrorMessage(error, t, "calendarDisconnectFailed"),
            );
        },
    });

    return {
        disconnectCalendar: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
