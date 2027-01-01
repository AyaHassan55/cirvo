"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    createPlatformPlan,
    listPlatformPlans,
    updatePlatformPlan,
} from "@/features/platform-admin/api";
import type {
    CreatePlatformPlanInput,
    UpdatePlatformPlanInput,
} from "@/features/platform-admin/types";
import { platformAdminKeys } from "./queryKeys";

/**
 * Lists all platform plans, including inactive ones.
 */
export function usePlatformPlans(page: number = 1, perPage: number = 20) {
    return useQuery({
        queryKey: platformAdminKeys.plans({ page }),
        queryFn: () => listPlatformPlans(page, perPage),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

/**
 * Creates a new platform plan.
 */
export function useCreatePlatformPlan() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.plans(),
        mutationFn: (input: CreatePlatformPlanInput) => createPlatformPlan(input),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.plans(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("plans.created"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("plans.updateFailed"));
        },
    });
}

/**
 * Updates a platform plan.
 * Plans are never deleted; set `active: false` instead.
 */
export function useUpdatePlatformPlan() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.plans(),
        mutationFn: ({
            planId,
            input,
        }: {
            planId: string;
            input: UpdatePlatformPlanInput;
        }) => updatePlatformPlan(planId, input),
        onSuccess: (plan) => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.plans(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.plan(plan.id),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("plans.updated"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("plans.updateFailed"));
        },
    });
}
