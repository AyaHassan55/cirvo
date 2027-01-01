"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { stopRecording } from "../api/actions";
import type { RecordingResource } from "../types";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useStopRecording() {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.stop(),
        mutationFn: async (
            recordingId: string,
        ): Promise<RecordingResource | null> => {
            const result = await stopRecording(recordingId);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: (data, recordingId) => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.all,
            });
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.detail("", recordingId),
            });

            toast.success(t("stopped"));
        },
        onError: (error) => {
            toast.error(getRecordingsErrorMessage(error, t, "stopFailed"));
        },
    });

    return {
        stopRecording: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
