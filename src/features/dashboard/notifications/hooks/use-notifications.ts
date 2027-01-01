"use client";

import { useQuery } from "@tanstack/react-query";

import { getNotifications } from "../api/actions";
import type { NotificationsResult } from "../types";
import { NotificationsRequestError } from "../utils/notifications";
import { notificationsKeys } from "./queryKeys";

const NOTIFICATIONS_POLL_INTERVAL_MS = 20_000;

/**
 * Loads the current user's notifications through the server action and polls
 * while the tab is visible so the header badge stays current.
 */
export function useNotifications() {
    return useQuery({
        queryKey: notificationsKeys.list(),
        queryFn: async (): Promise<NotificationsResult> => {
            const result = await getNotifications();

            if (!result.success) {
                throw new NotificationsRequestError(result.error);
            }

            return result.data;
        },
        staleTime: 15_000,
        refetchInterval: () =>
            typeof document !== "undefined" &&
            document.visibilityState === "visible"
                ? NOTIFICATIONS_POLL_INTERVAL_MS
                : false,
        refetchOnWindowFocus: true,
        retry: false,
    });
}
