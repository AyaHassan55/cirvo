"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateOrganizationSettings } from "../api/organization-settings";
import type { OrganizationUpdateInput } from "../types";
import {
    getOrganizationSettingsErrorMessage,
    OrganizationSettingsRequestError,
} from "../utils/organization-settings";
import { organizationSettingsKeys } from "./queryKeys";

/**
 * Saves organization settings through the server action, updates the cached
 * resource, and shows Sonner success/error feedback.
 */
export function useUpdateOrganizationSettings() {
    const t = useTranslations("dashboardPreferences.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: organizationSettingsKeys.update(),
        mutationFn: async (input: OrganizationUpdateInput) => {
            const result = await updateOrganizationSettings(input);

            if (!result.success) {
                throw new OrganizationSettingsRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: (organization) => {
            queryClient.setQueryData(
                organizationSettingsKeys.current(),
                organization,
            );
            void queryClient.invalidateQueries({
                queryKey: organizationSettingsKeys.all,
            });
            toast.success(t("saved"));
        },
        onError: (error) => {
            toast.error(
                getOrganizationSettingsErrorMessage(
                    error,
                    t,
                    "saveFailed",
                ),
            );
        },
    });

    return {
        saveOrganizationSettings: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
}
