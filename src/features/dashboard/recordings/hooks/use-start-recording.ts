"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { startRecording } from "../api/actions";
import type { RecordingResource, StartRecordingInput } from "../types";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useStartRecording() {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.start(),
        mutationFn: async (
            input: StartRecordingInput,
        ): Promise<RecordingResource> => {
            const result = await startRecording(input);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: (data) => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.all,
            });

            if (data.workspaceId) {
                void queryClient.invalidateQueries({
                    queryKey: recordingKeys.list(data.workspaceId, {}),
                });
            }

            toast.success(t("started"));
        },
        onError: (error) => {
            toast.error(getRecordingsErrorMessage(error, t, "startFailed"));
        },
    });

    return {
        startRecording: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
