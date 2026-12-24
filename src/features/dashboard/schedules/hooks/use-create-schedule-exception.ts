"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createScheduleException } from "../api/schedules";
import type { CreateScheduleExceptionInput } from "../types";
import { getScheduleErrorMessage, ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useCreateScheduleException(organizationId: string) {
    const t = useTranslations("dashboard.schedules.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: [...scheduleKeys.exceptionLists(organizationId), "create"],
        mutationFn: async (input: CreateScheduleExceptionInput) => {
            const result = await createScheduleException(input);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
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
            toast.success(t("exceptionCreated"));
        },
        onError: (error) => {
            toast.error(
                getScheduleErrorMessage(
                    error,
                    t,
                    "exceptionCreateFailed",
                ),
            );
        },
    });

    return {
        createScheduleException: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
