"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { intlLocale } from "@/features/dashboard/shared/config/dates";
import { PlatformPagination } from "@/features/platform-admin/components/shared/platform-pagination";
import { PlatformStatusBadge } from "@/features/platform-admin/components/shared/platform-status-badge";
import {
    usePlatformInbox,
    useUpdatePlatformInboxMessage,
} from "@/features/platform-admin/hooks/use-platform-inbox";
import type { PlatformInboxMessage } from "@/features/platform-admin/types";
import { cn } from "@/lib/utils";

import { DeleteInboxMessageDialog } from "./delete-inbox-message-dialog";
import { InboxMessageDialog } from "./inbox-message-dialog";

const PER_PAGE = 20;
const STATUS_FILTERS: Array<"open" | "handled"> = ["open", "handled"];

function formatDate(value: string, locale: string): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(intlLocale(locale), {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(date);
}

/** Platform Admin inbox: website contact messages with handling actions. */
export function InboxDashboard() {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const [statusFilter, setStatusFilter] = useState<"open" | "handled">("open");
    const [page, setPage] = useState(1);
    const [selectedMessage, setSelectedMessage] =
        useState<PlatformInboxMessage | null>(null);
    const [deleteTarget, setDeleteTarget] =
        useState<PlatformInboxMessage | null>(null);

    const inboxQuery = usePlatformInbox({
        status: statusFilter,
        page,
        perPage: PER_PAGE,
    });
    const updateMessage = useUpdatePlatformInboxMessage();

    const rows = inboxQuery.data?.data ?? [];

    const handleFilterChange = (next: "open" | "handled") => {
        setStatusFilter(next);
        setPage(1);
    };

    const handleToggleHandled = (message: PlatformInboxMessage) => {
        updateMessage.mutate({
            messageId: message.id,
            handled: !message.handled,
        });
    };

    const columns: DataTableColumn<PlatformInboxMessage>[] = [
        {
            id: "from",
            header: t("inbox.columns.from"),
            width: 180,
            grow: true,
            cell: (message) => (
                <span className="flex min-w-0 flex-col gap-px">
                    <span className="truncate text-14 leading-5 font-semibold text-gray-950">
                        {message.name}
                    </span>
                    <span className="truncate text-12 leading-4 text-gray-400">
                        {message.email || "—"}
                    </span>
                </span>
            ),
        },
        {
            id: "organization",
            header: t("inbox.columns.organization"),
            width: 140,
            cell: (message) => (
                <span className="block truncate text-13 text-gray-600">
                    {message.organization || "—"}
                </span>
            ),
        },
        {
            id: "received",
            header: t("inbox.columns.received"),
            width: 120,
            cell: (message) => (
                <span className="block truncate text-13 text-gray-500">
                    {formatDate(message.created_at, locale)}
                </span>
            ),
        },
        {
            id: "status",
            header: t("inbox.columns.status"),
            width: 105,
            cell: (message) => (
                <PlatformStatusBadge
                    status={message.handled ? "handled" : "open"}
                />
            ),
        },
        {
            id: "actions",
            header: t("common.actions"),
            width: 235,
            cell: (message) => {
                const isUpdating =
                    updateMessage.isPending &&
                    updateMessage.variables?.messageId === message.id;
                return (
                    <span className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedMessage(message)}
                        >
                            {t("inbox.view")}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            isLoading={isUpdating}
                            onClick={() => handleToggleHandled(message)}
                        >
                            {message.handled
                                ? t("inbox.markOpen")
                                : t("inbox.markHandled")}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteTarget(message)}
                        >
                            {t("inbox.delete")}
                        </Button>
                    </span>
                );
            },
        },
    ];

    const showInitialError = inboxQuery.isError && !inboxQuery.data;

    return (
        <>
            <DashboardPageHeader
                title={t("inbox.title")}
                description={t("inbox.subtitle")}
            />

            <SectionFadeIn delay={0.05} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    {STATUS_FILTERS.map((status) => {
                        const isSelected = statusFilter === status;
                        return (
                            <button
                                key={status}
                                type="button"
                                onClick={() => handleFilterChange(status)}
                                aria-pressed={isSelected}
                                className={cn(
                                    "rounded-lg border px-3 py-1.5 text-13 font-medium transition-colors",
                                    isSelected
                                        ? "border-primary-500 bg-primary-50 text-primary-500"
                                        : "border-gray-200 bg-card text-gray-500 hover:bg-gray-50",
                                )}
                            >
                                {t(`common.${status}`)}
                            </button>
                        );
                    })}
                </div>

                {showInitialError ? (
                    <DashboardErrorState
                        title={t("inbox.loadFailed")}
                        message={inboxQuery.error.message || t("inbox.loadFailed")}
                        retryLabel={t("common.retry")}
                        retryingLabel={t("common.retrying")}
                        isRetrying={inboxQuery.isFetching}
                        onRetry={() => {
                            void inboxQuery.refetch();
                        }}
                    />
                ) : (
                    <>
                        <DataTable
                            columns={columns}
                            rows={rows}
                            rowKey={(message) => message.id}
                            loading={inboxQuery.isPending}
                            emptyMessage={t("inbox.empty")}
                            rowHeight={64}
                            headerHeight={42}
                            columnGap={12}
                            headerBodyGap={8}
                        />
                        <PlatformPagination
                            meta={inboxQuery.data?.meta}
                            onPageChange={setPage}
                            disabled={inboxQuery.isFetching}
                        />
                    </>
                )}
            </SectionFadeIn>

            <InboxMessageDialog
                message={selectedMessage}
                onClose={() => setSelectedMessage(null)}
            />
            <DeleteInboxMessageDialog
                message={deleteTarget}
                onClose={() => setDeleteTarget(null)}
            />
        </>
    );
}
