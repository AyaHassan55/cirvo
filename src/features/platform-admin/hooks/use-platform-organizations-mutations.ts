"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    approvePlatformOrganization,
    createPlatformOrganization,
    rejectPlatformOrganization,
} from "@/features/platform-admin/api";
import type { CreatePlatformOrganizationInput } from "@/features/platform-admin/types";
import { platformAdminKeys } from "./queryKeys";

/**
 * Creates a new organization and its first admin.
 * Invalidates the organizations list and overview caches after success.
 */
export function useCreatePlatformOrganization() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.organizations(),
        mutationFn: (input: CreatePlatformOrganizationInput) =>
            createPlatformOrganization(input),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.organizations(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("organizations.created"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("organizations.createFailed"));
        },
    });
}

/**
 * Approves a self-registered organization.
 * Invalidates the organizations list and overview caches after success.
 */
export function useApprovePlatformOrganization() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.organizations(),
        mutationFn: (organizationId: string) =>
            approvePlatformOrganization(organizationId),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.organizations(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("organizations.approved"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("organizations.approveFailed"));
        },
    });
}

/**
 * Rejects a pending organization with a reason.
 * Invalidates the organizations list and overview caches after success.
 */
export function useRejectPlatformOrganization() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.organizations(),
        mutationFn: ({
            organizationId,
            reason,
        }: {
            organizationId: string;
            reason: string;
        }) => rejectPlatformOrganization(organizationId, reason),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.organizations(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("organizations.rejected"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("organizations.rejectFailed"));
        },
    });
}
