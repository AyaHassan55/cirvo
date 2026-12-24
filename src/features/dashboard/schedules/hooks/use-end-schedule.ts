"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRef } from "react";

import { endSchedule as endScheduleAction } from "../api/schedules";
import { getScheduleErrorMessage, ScheduleRequestError } from "../utils/schedules";
import { scheduleKeys } from "./query-keys";

export function useEndSchedule(organizationId: string, scheduleId: string) {
    const t = useTranslations("dashboard.schedules.feedback");
    const queryClient = useQueryClient();
    const requestInFlight = useRef(false);
    const mutation = useMutation({
        mutationKey: scheduleKeys.end(organizationId, scheduleId),
        mutationFn: async () => {
            const result = await endScheduleAction(scheduleId);
            if (!result.success) throw new ScheduleRequestError(result.error);
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: scheduleKeys.lists(organizationId),
                }),
                queryClient.invalidateQueries({
                    queryKey: scheduleKeys.details(organizationId),
                }),
                queryClient.invalidateQueries({
                    queryKey: scheduleKeys.scheduledSessions(organizationId),
                }),
            ]);
            toast.success(t("ended"));
        },
        onError: (error) => {
            toast.error(getScheduleErrorMessage(error, t, "endFailed"));
        },
    });

    const endSchedule = (onSuccess: () => void) => {
        if (requestInFlight.current) return;
        requestInFlight.current = true;
        mutation.mutate(undefined, {
            onSuccess,
            onSettled: () => {
                requestInFlight.current = false;
            },
        });
    };

    return {
        endSchedule,
        isPending: mutation.isPending,
    };
}
