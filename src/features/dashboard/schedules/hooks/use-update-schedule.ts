"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateSchedule } from "../api/schedules";
import type { UpdateScheduleInput } from "../types";
import { getScheduleErrorMessage, ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useUpdateSchedule(
    organizationId: string,
    scheduleId: string,
) {
    const t = useTranslations("dashboard.schedules.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: scheduleKeys.update(organizationId, scheduleId),
        mutationFn: async (input: UpdateScheduleInput) => {
            const result = await updateSchedule(scheduleId, input);
            if (!result.success) throw new ScheduleRequestError(result.error);
            return result.data;
        },
        onSuccess: (schedule) => {
            queryClient.setQueryData(
                scheduleKeys.detail(organizationId, scheduleId),
                schedule,
            );
            void queryClient.invalidateQueries({
                queryKey: scheduleKeys.lists(organizationId),
            });
            toast.success(t("updated"));
        },
        onError: (error) => {
            toast.error(getScheduleErrorMessage(error, t, "updateFailed"));
        },
    });
    return {
        updateSchedule: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
    };
}
