"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { markNotificationsRead } from "../api/actions";
import type {
    MarkNotificationsReadPayload,
    NotificationsResult,
} from "../types";
import {
    getNotificationsErrorMessage,
    NotificationsRequestError,
} from "../utils/notifications";
import { notificationsKeys } from "./queryKeys";

/**
 * Marks one notification (or all notifications when `ids` is omitted) as read.
 * The cached list is updated immediately and then refreshed from the backend.
 */
export function useMarkNotificationsRead() {
    const t = useTranslations("dashboard.notifications.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: notificationsKeys.markRead(),
        mutationFn: async (
            payload: MarkNotificationsReadPayload,
        ): Promise<{ ids: string[] | null }> => {
            const ids = Array.from(
                new Set(
                    (payload.ids ?? [])
                        .map((id) => id.trim())
                        .filter((id) => id.length > 0),
                ),
            );

            const result = await markNotificationsRead(
                ids.length > 0 ? { ids } : {},
            );

            if (!result.success) {
                throw new NotificationsRequestError(result.error);
            }

            return { ids: ids.length > 0 ? ids : null };
        },
        onSuccess: ({ ids }) => {
            const listKey = notificationsKeys.list();
            const now = new Date().toISOString();

            queryClient.setQueryData<NotificationsResult>(
                listKey,
                (current) => {
                    if (!current) return current;

                    const idSet = ids ? new Set(ids) : null;
                    let markedCount = 0;
                    const items = current.items.map((notification) => {
                        if (notification.readAt) return notification;
                        if (idSet && !idSet.has(notification.id)) {
                            return notification;
                        }
                        markedCount += 1;
                        return { ...notification, readAt: now };
                    });

                    return {
                        items,
                        unreadCount: idSet
                            ? Math.max(
                                  0,
                                  current.unreadCount - markedCount,
                              )
                            : 0,
                    };
                },
            );

            void queryClient.invalidateQueries({ queryKey: listKey });
        },
        onError: (error) => {
            toast.error(
                getNotificationsErrorMessage(error, t, "markReadFailed"),
            );
        },
    });

    return {
        markRead: mutation.mutate,
        markReadAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
