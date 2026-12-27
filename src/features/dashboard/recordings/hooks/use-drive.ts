"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    getDriveStatus,
    connectDrive,
    disconnectDrive,
} from "../api/actions";
import type { DriveConnectInput, DriveStatus } from "../types";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useDrive(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");

    return useQuery({
        queryKey: recordingKeys.drive(organizationId),
        queryFn: async (): Promise<DriveStatus> => {
            const result = await getDriveStatus();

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

export function useDriveConnect(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.driveConnect(),
        mutationFn: async (
            input: DriveConnectInput,
        ): Promise<{ authorizationUrl: string }> => {
            const result = await connectDrive(input);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.drive(organizationId),
            });

            toast.success(t("driveConnected"));
        },
        onError: (error) => {
            toast.error(
                getRecordingsErrorMessage(error, t, "driveConnectFailed"),
            );
        },
    });

    return {
        connectDrive: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}

export function useDriveDisconnect(organizationId: string) {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.driveDisconnect(),
        mutationFn: async (): Promise<void> => {
            const result = await disconnectDrive();

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.drive(organizationId),
            });

            toast.success(t("driveDisconnected"));
        },
        onError: (error) => {
            toast.error(
                getRecordingsErrorMessage(error, t, "driveDisconnectFailed"),
            );
        },
    });

    return {
        disconnectDrive: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
