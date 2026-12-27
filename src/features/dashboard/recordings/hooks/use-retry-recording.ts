"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { retryRecording } from "../api/actions";
import type { RecordingResource } from "../types";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useRetryRecording() {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.retry(),
        mutationFn: async (
            recordingId: string,
        ): Promise<RecordingResource | null> => {
            const result = await retryRecording(recordingId);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.all,
            });

            toast.success(t("retryStarted"));
        },
        onError: (error) => {
            toast.error(getRecordingsErrorMessage(error, t, "retryFailed"));
        },
    });

    return {
        retryRecording: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
