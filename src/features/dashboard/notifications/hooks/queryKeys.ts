/**
 * Centralized TanStack Query keys for the notifications feature.
 */
export const notificationsKeys = {
    all: ["notifications"] as const,
    list: () => [...notificationsKeys.all, "list"] as const,
    markRead: () => [...notificationsKeys.all, "mark-read"] as const,
} as const;
