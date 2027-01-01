"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    deletePlatformInboxMessage,
    listPlatformInbox,
    updatePlatformInboxMessage,
} from "@/features/platform-admin/api";
import type { PlatformInboxMessage } from "@/features/platform-admin/types";
import { platformAdminKeys } from "./queryKeys";

export interface UsePlatformInboxOptions {
    status?: "open" | "handled";
    page?: number;
    perPage?: number;
}

/**
 * Platform inbox: lists contact messages with status filter and pagination.
 */
export function usePlatformInbox(filters: UsePlatformInboxOptions = {}) {
    const { status, page = 1, perPage = 20 } = filters;

    return useQuery({
        queryKey: platformAdminKeys.inbox({ status, page, perPage }),
        queryFn: () => listPlatformInbox({ status, page, perPage }),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

/**
 * Marks a message as handled or reopens it.
 */
export function useUpdatePlatformInboxMessage() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.inbox(),
        mutationFn: (input: { messageId: string; handled: boolean }) =>
            updatePlatformInboxMessage(input.messageId, {
                handled: input.handled,
            }),
        onSuccess: (result) => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.inbox(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(
                t(
                    result.handled
                        ? "inbox.markHandledDone"
                        : "inbox.markOpenDone",
                ),
            );
        },
        onError: (error: Error) => {
            toast.error(error.message || t("inbox.updateFailed"));
        },
    });
}

/**
 * Deletes a contact message.
 */
export function useDeletePlatformInboxMessage() {
    const queryClient = useQueryClient();
    const t = useTranslations("dashboardPlatformAdmin");

    return useMutation({
        mutationKey: platformAdminKeys.inbox(),
        mutationFn: (messageId: string) =>
            deletePlatformInboxMessage(messageId),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.inbox(),
            });
            void queryClient.invalidateQueries({
                queryKey: platformAdminKeys.overview(),
            });
            toast.success(t("inbox.deleted"));
        },
        onError: (error: Error) => {
            toast.error(error.message || t("inbox.deleteFailed"));
        },
    });
}

export type { PlatformInboxMessage };
