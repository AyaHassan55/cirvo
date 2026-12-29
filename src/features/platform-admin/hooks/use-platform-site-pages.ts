"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    getPlatformSitePage,
    listPlatformSitePages,
    resetPlatformSitePage,
    updatePlatformSitePage,
} from "@/features/platform-admin/api";
import { platformAdminKeys } from "./queryKeys";

/**
 * Lists all website pages and languages with their last edited timestamps.
 */
export function usePlatformSitePages() {
    return useQuery({
        queryKey: platformAdminKeys.sitePages(),
        queryFn: async () => {
            const result = await listPlatformSitePages();
            return result.data;
        },
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

/**
 * Fetches a single page in a specific language.
 */
export function usePlatformSitePage(
    page: string | null,
    locale: "en" | "ar" | null,
) {
    return useQuery({
        queryKey: platformAdminKeys.sitePage(page ?? "", locale ?? ""),
        queryFn: () => getPlatformSitePage(page as string, locale as "en" | "ar"),
        enabled: Boolean(page && locale),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

/**
 * Updates a single page in a specific language.
 */
export function useUpdatePlatformSitePage() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.sitePages(),
        mutationFn: (params: {
            page: string;
            locale: "en" | "ar";
            content: string[];
        }) => updatePlatformSitePage(params.page, params.locale, params.content),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.sitePages(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.sitePage(
                    variables.page,
                    variables.locale,
                ),
            });
            toast.success(t("settings.saved"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("settings.saveFailed"));
        },
    });
}

/**
 * Resets a single page in a specific language to its default text.
 */
export function useResetPlatformSitePage() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.sitePages(),
        mutationFn: (params: { page: string; locale: "en" | "ar" }) =>
            resetPlatformSitePage(params.page, params.locale),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.sitePages(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.sitePage(
                    variables.page,
                    variables.locale,
                ),
            });
            toast.success(t("settings.resetDone"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("settings.resetFailed"));
        },
    });
}
