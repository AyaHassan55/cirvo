"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    getReportSettings,
    updateReportSettings,
} from "../api/reports";
import type { ReportSettingsInput } from "../types";
import { getReportsErrorMessage, ReportsRequestError } from "../utils/reports";
import { reportsKeys } from "./query-keys";

export function useReportSettings(organizationId: string | null) {
    return useQuery({
        queryKey: reportsKeys.settings(organizationId ?? ""),
        queryFn: async () => {
            const result = await getReportSettings();
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

export function useUpdateReportSettings(organizationId: string | null) {
    const t = useTranslations("dashboardAdminReports.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: reportsKeys.updateSettings(orgId),
        mutationFn: async (input: ReportSettingsInput) => {
            const result = await updateReportSettings(input);
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async (data) => {
            queryClient.setQueryData(reportsKeys.settings(orgId), data);
            await queryClient.invalidateQueries({
                queryKey: reportsKeys.settings(orgId),
            });
            toast.success(t("settingsSaved"));
        },
        onError: (error) => {
            toast.error(
                getReportsErrorMessage(error, t, "settingsSaveFailed"),
            );
        },
    });

    return {
        updateReportSettings: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
