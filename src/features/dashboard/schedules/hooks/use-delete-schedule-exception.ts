"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { deleteScheduleException } from "../api/schedules";
import { getScheduleErrorMessage, ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useDeleteScheduleException(
    organizationId: string,
    exceptionId: string,
) {
    const t = useTranslations("dashboard.schedules.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: [
            ...scheduleKeys.exceptionLists(organizationId),
            "delete",
            exceptionId,
        ],
        mutationFn: async () => {
            const result = await deleteScheduleException(exceptionId);
            if (!result.success) throw new ScheduleRequestError(result.error);
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: scheduleKeys.exceptionLists(organizationId),
                }),
                queryClient.invalidateQueries({
                    queryKey: scheduleKeys.scheduledSessions(organizationId),
                }),
            ]);
            toast.success(t("exceptionDeleted"));
        },
        onError: (error) => {
            toast.error(
                getScheduleErrorMessage(
                    error,
                    t,
                    "exceptionDeleteFailed",
                ),
            );
        },
    });

    return {
        deleteScheduleException: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
