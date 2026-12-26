"use client";

import { Bell, CheckCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import type { DashboardRole } from "@/features/dashboard/shared/config/types";
import { useRouter } from "@/i18n/navigation";

import { useMarkNotificationsRead } from "../hooks/use-mark-notifications-read";
import { useNotifications } from "../hooks/use-notifications";
import type { DashboardNotification } from "../types";
import {
    formatNotificationTimestamp,
    getNotificationContent,
    getNotificationsErrorMessage,
} from "../utils/notifications";

const EMPTY_NOTIFICATIONS: DashboardNotification[] = [];

interface NotificationsBellProps {
    role: DashboardRole;
}

function NotificationsSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-busy="true"
            aria-label={label}
            className="flex flex-col gap-3 p-4"
        >
            {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex items-start gap-3">
                    <Skeleton className="mt-1.5 size-2 rounded-full" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-2.5 w-16" />
                    </div>
                </div>
            ))}
        </div>
    );
}

/**
 * Dashboard header bell: shows the unread badge, opens the notifications
 * panel, marks notifications as read, and navigates to the related page.
 */
export function NotificationsBell({ role }: NotificationsBellProps) {
    const t = useTranslations("dashboard.notifications");
    const tHeader = useTranslations("dashboard.header");
    const tFeedback = useTranslations("dashboard.notifications.feedback");
    const locale = useLocale();
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const panelId = useId();

    const notificationsQuery = useNotifications();
    const markRead = useMarkNotificationsRead();

    const notifications =
        notificationsQuery.data?.items ?? EMPTY_NOTIFICATIONS;
    const unreadCount = notificationsQuery.data?.unreadCount ?? 0;

    const errorMessage = notificationsQuery.isError
        ? getNotificationsErrorMessage(notificationsQuery.error, tFeedback)
        : null;

    useEffect(() => {
        if (!isOpen) return;

        const handleMouseDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleMouseDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const handleToggle = () => {
        const next = !isOpen;
        setIsOpen(next);
        if (next && notificationsQuery.isStale) {
            void notificationsQuery.refetch();
        }
    };

    const handleNotificationClick = (
        notification: DashboardNotification,
        target: string | null,
    ) => {
        if (!notification.readAt) {
            markRead.markRead({ ids: [notification.id] });
        }
        setIsOpen(false);
        if (target) {
            router.push(target);
        }
    };

    return (
        <div ref={containerRef} className="relative shrink-0">
            <button
                type="button"
                aria-label={
                    unreadCount > 0
                        ? tHeader("notificationsUnread", {
                              count: unreadCount,
                          })
                        : tHeader("notifications")
                }
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                onClick={handleToggle}
                className="relative hidden h-10 w-10 place-items-center rounded-[10px] border border-gray-200 bg-card text-dashboard-text-blue transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 lg:grid"
            >
                <Bell aria-hidden className="h-5 w-5" strokeWidth={2} />
                {unreadCount > 0 ? (
                    <span
                        aria-hidden
                        className="absolute -end-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-error-600 px-1 text-[10px] font-semibold leading-none text-white"
                    >
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                ) : null}
            </button>

            {isOpen ? (
                <div
                    id={panelId}
                    role="dialog"
                    aria-label={t("title")}
                    className="absolute inset-e-0 top-full z-40 mt-2 flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-dashboard-border bg-card shadow-xl"
                >
                    <div className="flex items-center justify-between gap-3 border-b border-dashboard-border px-4 py-3">
                        <h2 className="text-14 font-bold leading-5 text-gray-950">
                            {t("title")}
                        </h2>

                        {unreadCount > 0 ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => markRead.markRead({})}
                                isLoading={markRead.isPending}
                                loadingText={t("markAllRead")}
                                className="h-7 rounded-lg px-2 text-12 font-medium text-dashboard-text-blue hover:bg-gray-50"
                            >
                                {t("markAllRead")}
                            </Button>
                        ) : null}
                    </div>

                    {notificationsQuery.isPending &&
                    notifications.length === 0 ? (
                        <NotificationsSkeleton label={t("loadingLabel")} />
                    ) : errorMessage && notifications.length === 0 ? (
                        <div
                            role="alert"
                            className="flex flex-col items-center gap-3 px-4 py-8 text-center"
                        >
                            <p className="text-13 font-semibold text-gray-950">
                                {t("feedback.loadFailed")}
                            </p>
                            <p className="max-w-xs text-12 leading-5 text-gray-400">
                                {errorMessage}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    void notificationsQuery.refetch()
                                }
                                isLoading={notificationsQuery.isFetching}
                                loadingText={tFeedback("retrying")}
                            >
                                {tFeedback("retry")}
                            </Button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                            <span
                                aria-hidden
                                className="grid size-10 place-items-center rounded-full bg-gray-50 text-gray-400"
                            >
                                <CheckCheck className="size-5" />
                            </span>
                            <p className="text-13 font-medium text-gray-950">
                                {t("empty")}
                            </p>
                        </div>
                    ) : (
                        <>
                            {errorMessage ? (
                                <div
                                    role="alert"
                                    className="flex items-center justify-between gap-2 border-b border-dashboard-border bg-destructive/10 px-4 py-2 text-[11px] leading-4 text-destructive"
                                >
                                    <span>{errorMessage}</span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        onClick={() =>
                                            void notificationsQuery.refetch()
                                        }
                                        isLoading={
                                            notificationsQuery.isFetching
                                        }
                                        className="h-6 px-2 text-[11px]"
                                    >
                                        {tFeedback("retry")}
                                    </Button>
                                </div>
                            ) : null}

                            <ul className="max-h-[min(28rem,calc(100vh-7rem))] divide-y divide-dashboard-border overflow-y-auto">
                                {notifications.map((notification) => {
                                    const content = getNotificationContent(
                                        notification,
                                        role,
                                        {
                                            t: (key, values) =>
                                                t(key, values),
                                            has: (key) => t.has(key),
                                            locale,
                                        },
                                    );
                                    const timestamp =
                                        formatNotificationTimestamp(
                                            notification.createdAt,
                                            locale,
                                        );
                                    const isUnread = !notification.readAt;

                                    return (
                                        <li key={notification.id}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleNotificationClick(
                                                        notification,
                                                        content.target,
                                                    )
                                                }
                                                className={`flex w-full items-start gap-3 px-4 py-3 text-start transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 ${
                                                    isUnread
                                                        ? "bg-primary-50/60 dark:bg-primary-500/10"
                                                        : ""
                                                }`}
                                            >
                                                <span
                                                    aria-hidden
                                                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                                                        isUnread
                                                            ? "bg-primary-500"
                                                            : "bg-transparent"
                                                    }`}
                                                />
                                                <span className="flex min-w-0 flex-1 flex-col gap-1">
                                                    <span
                                                        className={`break-words text-12 leading-5 ${
                                                            isUnread
                                                                ? "font-medium text-gray-950"
                                                                : "text-gray-500"
                                                        }`}
                                                    >
                                                        <bdi>
                                                            {content.text}
                                                        </bdi>
                                                    </span>
                                                    {timestamp ? (
                                                        <span className="text-[10px] leading-4 text-gray-400">
                                                            <bdi>
                                                                {timestamp}
                                                            </bdi>
                                                        </span>
                                                    ) : null}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}
                </div>
            ) : null}
        </div>
    );
}
