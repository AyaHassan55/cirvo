"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FilterX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DataTable,
    MutedCell,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import { useReportDeliveries } from "../hooks/use-report-deliveries";
import type {
    ReportDeliveryFilters,
    ReportDeliveryRecord,
    ReportDeliveryStatus,
    ReportKind,
} from "../types";
import {
    formatReportDateTime,
    getReportsErrorMessage,
} from "../utils/reports";

interface ReportDeliveriesSectionProps {
    organizationId: string | null;
}

const STATUS_VARIANT: Record<
    ReportDeliveryStatus,
    "info" | "success" | "danger"
> = {
    queued: "info",
    sent: "success",
    failed: "danger",
};

export function ReportDeliveriesSection({
    organizationId,
}: ReportDeliveriesSectionProps) {
    const t = useTranslations("dashboardAdminReports.deliveries");
    const tFeedback = useTranslations("dashboardAdminReports.feedback");
    const locale = useLocale();

    const [kind, setKind] = useState<ReportKind | "all">("all");
    const [status, setStatus] = useState<ReportDeliveryStatus | "all">("all");

    const filters = useMemo<ReportDeliveryFilters>(
        () => ({
            kind: kind === "all" ? undefined : kind,
            status: status === "all" ? undefined : status,
        }),
        [kind, status],
    );

    const query = useReportDeliveries(organizationId, filters);
    const deliveries = query.data?.items ?? [];

    const kindOptions = useMemo<AppSelectOption[]>(
        () => [
            { value: "all", label: t("filters.allKinds") },
            { value: "daily_summary", label: t("kinds.daily_summary") },
            { value: "weekly_summary", label: t("kinds.weekly_summary") },
            { value: "alert", label: t("kinds.alert") },
        ],
        [t],
    );

    const statusOptions = useMemo<AppSelectOption[]>(
        () => [
            { value: "all", label: t("filters.allStatuses") },
            { value: "queued", label: t("statuses.queued") },
            { value: "sent", label: t("statuses.sent") },
            { value: "failed", label: t("statuses.failed") },
        ],
        [t],
    );

    const hasFilters = kind !== "all" || status !== "all";

    const columns: DataTableColumn<ReportDeliveryRecord>[] = useMemo(() => {
        const getKindLabel = (value: string | null): string => {
            if (value === "daily_summary") return t("kinds.daily_summary");
            if (value === "weekly_summary") return t("kinds.weekly_summary");
            if (value === "alert") return t("kinds.alert");
            return value ?? t("notAvailable");
        };
        const getStatusLabel = (value: string | null): string => {
            if (value === "queued") return t("statuses.queued");
            if (value === "sent") return t("statuses.sent");
            if (value === "failed") return t("statuses.failed");
            return value ?? t("notAvailable");
        };
        return [
            {
                id: "kind",
                header: t("columns.kind"),
                width: 130,
                cell: (delivery) => (
                    <TextCell className="font-medium">
                        {typeof delivery.raw === "string"
                            ? delivery.raw
                            : getKindLabel(delivery.kind)}
                    </TextCell>
                ),
            },
            {
                id: "status",
                header: t("columns.status"),
                width: 100,
                cell: (delivery) => {
                    if (!delivery.status) {
                        return (
                            <span className="text-14 text-gray-400">
                                {t("notAvailable")}
                            </span>
                        );
                    }
                    const label = getStatusLabel(delivery.status);
                    const variant =
                        delivery.status === "queued" ||
                        delivery.status === "sent" ||
                        delivery.status === "failed"
                            ? STATUS_VARIANT[delivery.status]
                            : "info";
                    return <Badge variant={variant}>{label}</Badge>;
                },
            },
            {
                id: "recipient",
                header: t("columns.recipient"),
                width: 210,
                grow: true,
                cell: (delivery) => (
                    <TextCell>{delivery.recipientEmail ?? t("notAvailable")}</TextCell>
                ),
            },
            {
                id: "createdAt",
                header: t("columns.createdAt"),
                width: 150,
                cell: (delivery) => (
                    <MutedCell>
                        {formatReportDateTime(delivery.createdAt, locale)}
                    </MutedCell>
                ),
            },
            {
                id: "scheduledFor",
                header: t("columns.scheduledFor"),
                width: 150,
                cell: (delivery) => (
                    <MutedCell>
                        {formatReportDateTime(delivery.scheduledFor, locale)}
                    </MutedCell>
                ),
            },
            {
                id: "sentAt",
                header: t("columns.sentAt"),
                width: 150,
                cell: (delivery) => (
                    <MutedCell>
                        {formatReportDateTime(delivery.sentAt, locale)}
                    </MutedCell>
                ),
            },
            {
                id: "error",
                header: t("columns.error"),
                width: 170,
                cell: (delivery) => (
                    <MutedCell className="text-[#c42b2b]">
                        {delivery.error ?? t("notAvailable")}
                    </MutedCell>
                ),
            },
        ];
    }, [locale, t]);

    return (
        <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5">
            <div className="flex flex-col gap-1">
                <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                    {t("title")}
                </h2>
                <p className="font-inter text-14 leading-5 text-gray-400">
                    {t("subtitle")}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <AppSelect
                    value={kind}
                    onValueChange={(value) =>
                        setKind(value as ReportKind | "all")
                    }
                    ariaLabel={t("filters.kind")}
                    options={kindOptions}
                />
                <AppSelect
                    value={status}
                    onValueChange={(value) =>
                        setStatus(value as ReportDeliveryStatus | "all")
                    }
                    ariaLabel={t("filters.status")}
                    options={statusOptions}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setKind("all");
                        setStatus("all");
                    }}
                    disabled={!hasFilters}
                    className="h-10.5 gap-1.5"
                >
                    <FilterX aria-hidden className="size-4" />
                    {t("filters.clear")}
                </Button>
            </div>

            {query.isError && !query.data ? (
                <DashboardErrorState
                    title={t("loadErrorTitle")}
                    message={getReportsErrorMessage(
                        query.error,
                        tFeedback,
                        "deliveriesLoadFailed",
                    )}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => void query.refetch()}
                />
            ) : deliveries.length === 0 && !query.isPending ? (
                <div
                    role="status"
                    className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-[10px] bg-[#f7f9fe] px-4 py-6 text-center"
                >
                    <p className="font-inter text-14 font-medium text-gray-950">
                        {t("emptyTitle")}
                    </p>
                    <p className="font-inter text-13 text-gray-400">
                        {t("emptyDescription")}
                    </p>
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    rows={deliveries}
                    rowKey={(delivery) =>
                        delivery.id ??
                        [
                            typeof delivery.raw === "string" ? delivery.raw : "",
                            delivery.kind ?? "",
                            delivery.status ?? "",
                            delivery.recipientEmail ?? "",
                            delivery.createdAt ?? "",
                            delivery.scheduledFor ?? "",
                            delivery.sentAt ?? "",
                            delivery.error ?? "",
                        ].join("|")
                    }
                    rowHeight={56}
                    loading={query.isPending}
                    emptyMessage={t("emptyTitle")}
                />
            )}
        </section>
    );
}
