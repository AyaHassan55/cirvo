"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { PlatformPagination } from "@/features/platform-admin/components/shared/platform-pagination";
import { PlatformStatusBadge } from "@/features/platform-admin/components/shared/platform-status-badge";
import {
    usePlatformPlans,
    useUpdatePlatformPlan,
} from "@/features/platform-admin/hooks/use-platform-plans";
import type { PlatformPlan } from "@/features/platform-admin/types";
import { intlLocale } from "@/features/dashboard/shared/config/dates";

import { PlanDialog } from "./plan-dialog";

const PER_PAGE = 20;

function formatNumber(value: number | null | undefined, locale: string): string {
    if (value === null || value === undefined) return "—";
    return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

/** Platform Admin plans management: list, create, edit and activate/deactivate. */
export function PlansDashboard() {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const [page, setPage] = useState(1);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<PlatformPlan | null>(null);

    const plansQuery = usePlatformPlans(page, PER_PAGE);
    const updatePlan = useUpdatePlatformPlan();

    const openCreate = () => {
        setEditingPlan(null);
        setDialogOpen(true);
    };

    const openEdit = (plan: PlatformPlan) => {
        setEditingPlan(plan);
        setDialogOpen(true);
    };

    const handleToggleActive = (plan: PlatformPlan) => {
        updatePlan.mutate({
            planId: plan.id,
            input: { active: !plan.active },
        });
    };

    const unlimited = t("common.unlimited");
    const rows = plansQuery.data?.data ?? [];

    const columns: DataTableColumn<PlatformPlan>[] = [
        {
            id: "key",
            header: t("plans.columns.key"),
            width: 130,
            grow: true,
            cell: (plan) => (
                <span className="block truncate text-14 leading-5 font-semibold text-gray-950">
                    {plan.key}
                </span>
            ),
        },
        {
            id: "price",
            header: t("plans.columns.price"),
            width: 90,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-700">
                    {formatNumber(plan.price, locale)}
                </span>
            ),
        },
        {
            id: "seats",
            header: t("plans.columns.seats"),
            width: 80,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-600">
                    {plan.seats === null || plan.seats === undefined
                        ? unlimited
                        : formatNumber(plan.seats, locale)}
                </span>
            ),
        },
        {
            id: "workspaces",
            header: t("plans.columns.workspaces"),
            width: 95,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-600">
                    {plan.workspaces === null || plan.workspaces === undefined
                        ? unlimited
                        : formatNumber(plan.workspaces, locale)}
                </span>
            ),
        },
        {
            id: "rooms",
            header: t("plans.columns.rooms"),
            width: 75,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-600">
                    {plan.rooms === null || plan.rooms === undefined
                        ? unlimited
                        : formatNumber(plan.rooms, locale)}
                </span>
            ),
        },
        {
            id: "storage",
            header: t("plans.columns.storage"),
            width: 100,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-600">
                    {plan.storage_gb === null || plan.storage_gb === undefined
                        ? unlimited
                        : formatNumber(plan.storage_gb, locale)}
                </span>
            ),
        },
        {
            id: "guestMinutes",
            header: t("plans.columns.guestMinutes"),
            width: 105,
            cell: (plan) => (
                <span className="block truncate text-13 text-gray-600">
                    {plan.guest_minutes === null ||
                    plan.guest_minutes === undefined
                        ? unlimited
                        : formatNumber(plan.guest_minutes, locale)}
                </span>
            ),
        },
        {
            id: "status",
            header: t("plans.columns.status"),
            width: 95,
            cell: (plan) => (
                <PlatformStatusBadge status={plan.active ? "active" : "inactive"} />
            ),
        },
        {
            id: "actions",
            header: t("common.actions"),
            width: 160,
            cell: (plan) => {
                const isToggling =
                    updatePlan.isPending &&
                    updatePlan.variables?.planId === plan.id &&
                    updatePlan.variables?.input.active !== undefined &&
                    updatePlan.variables?.input.price === undefined;
                return (
                    <span className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(plan)}
                        >
                            {t("settings.edit")}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={plan.active ? "destructive" : "default"}
                            isLoading={isToggling}
                            onClick={() => handleToggleActive(plan)}
                        >
                            {plan.active
                                ? t("plans.deactivate")
                                : t("plans.activate")}
                        </Button>
                    </span>
                );
            },
        },
    ];

    const showInitialError = plansQuery.isError && !plansQuery.data;

    return (
        <>
            <DashboardPageHeader
                title={t("plans.title")}
                description={t("plans.subtitle")}
                actions={
                    <Button
                        type="button"
                        variant="gradient"
                        className="text-white"
                        onClick={openCreate}
                    >
                        <Plus aria-hidden className="size-4" />
                        {t("plans.create")}
                    </Button>
                }
            />

            <SectionFadeIn delay={0.05} className="flex flex-col gap-4">
                {showInitialError ? (
                    <DashboardErrorState
                        title={t("plans.loadFailed")}
                        message={plansQuery.error.message || t("plans.loadFailed")}
                        retryLabel={t("common.retry")}
                        retryingLabel={t("common.retrying")}
                        isRetrying={plansQuery.isFetching}
                        onRetry={() => {
                            void plansQuery.refetch();
                        }}
                    />
                ) : (
                    <>
                        <DataTable
                            columns={columns}
                            rows={rows}
                            rowKey={(plan) => plan.id}
                            loading={plansQuery.isPending}
                            emptyMessage={t("plans.empty")}
                            rowHeight={60}
                            headerHeight={42}
                            columnGap={12}
                            headerBodyGap={8}
                        />
                        <PlatformPagination
                            meta={plansQuery.data?.meta}
                            onPageChange={setPage}
                            disabled={plansQuery.isFetching}
                        />
                    </>
                )}
            </SectionFadeIn>

            <PlanDialog
                open={dialogOpen}
                onOpenChange={(open) => {
                    setDialogOpen(open);
                    if (!open) setEditingPlan(null);
                }}
                plan={editingPlan}
            />
        </>
    );
}
