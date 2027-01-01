"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { deleteRecording } from "../api/actions";
import {
    RecordingsRequestError,
    getRecordingsErrorMessage,
} from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useDeleteRecording() {
    const t = useTranslations("dashboard.recordings.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: recordingKeys.mutations.delete(),
        mutationFn: async (recordingId: string): Promise<void> => {
            const result = await deleteRecording(recordingId);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: recordingKeys.all,
            });

            toast.success(t("deleted"));
        },
        onError: (error) => {
            toast.error(getRecordingsErrorMessage(error, t, "deleteFailed"));
        },
    });

    return {
        deleteRecording: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
