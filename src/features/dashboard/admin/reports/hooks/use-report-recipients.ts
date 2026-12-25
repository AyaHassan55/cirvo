"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    createReportRecipient,
    deleteReportRecipient,
    getReportRecipients,
    updateReportRecipient,
} from "../api/reports";
import type { ReportRecipientInput } from "../types";
import { getReportsErrorMessage, ReportsRequestError } from "../utils/reports";
import { reportsKeys } from "./query-keys";

export function useReportRecipients(organizationId: string | null) {
    return useQuery({
        queryKey: reportsKeys.recipients(organizationId ?? ""),
        queryFn: async () => {
            const result = await getReportRecipients();
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(organizationId),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

export function useCreateReportRecipient(organizationId: string | null) {
    const t = useTranslations("dashboardAdminReports.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: reportsKeys.createRecipient(orgId),
        mutationFn: async (input: ReportRecipientInput) => {
            const result = await createReportRecipient(input);
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: reportsKeys.recipients(orgId),
            });
            toast.success(t("recipientCreated"));
        },
        onError: (error) => {
            toast.error(
                getReportsErrorMessage(error, t, "recipientCreateFailed"),
            );
        },
    });

    return {
        createReportRecipient: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

export function useUpdateReportRecipient(organizationId: string | null) {
    const t = useTranslations("dashboardAdminReports.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: reportsKeys.updateRecipient(orgId, "current"),
        mutationFn: async (variables: {
            recipientId: string;
            input: ReportRecipientInput;
        }) => {
            const result = await updateReportRecipient(
                variables.recipientId,
                variables.input,
            );
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: reportsKeys.recipients(orgId),
            });
            toast.success(t("recipientUpdated"));
        },
        onError: (error) => {
            toast.error(
                getReportsErrorMessage(error, t, "recipientUpdateFailed"),
            );
        },
    });

    return {
        updateReportRecipient: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

export function useDeleteReportRecipient(organizationId: string | null) {
    const t = useTranslations("dashboardAdminReports.feedback");
    const queryClient = useQueryClient();
    const orgId = organizationId ?? "";

    const mutation = useMutation({
        mutationKey: reportsKeys.deleteRecipient(orgId, "current"),
        mutationFn: async (recipientId: string) => {
            const result = await deleteReportRecipient(recipientId);
            if (!result.success) {
                throw new ReportsRequestError(result.error);
            }
            return undefined;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: reportsKeys.recipients(orgId),
            });
            toast.success(t("recipientDeleted"));
        },
        onError: (error) => {
            toast.error(
                getReportsErrorMessage(error, t, "recipientDeleteFailed"),
            );
        },
    });

    return {
        deleteReportRecipient: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
