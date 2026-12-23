"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createSchedule } from "../api/schedules";
import type { CreateScheduleInput } from "../types";
import { getScheduleErrorMessage, ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useCreateSchedule(organizationId: string) {
    const t = useTranslations("dashboard.schedules.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: scheduleKeys.create(organizationId),
        mutationFn: async (input: CreateScheduleInput) => {
            const result = await createSchedule(input);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: scheduleKeys.lists(organizationId),
            });
            toast.success(t("created"));
        },
        onError: (error) => {
            toast.error(getScheduleErrorMessage(error, t, "createFailed"));
        },
    });
    return {
        createSchedule: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
    };
}
