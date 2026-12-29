"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { PlatformPagination } from "@/features/platform-admin/components/shared/platform-pagination";
import { PlatformStatusBadge } from "@/features/platform-admin/components/shared/platform-status-badge";
import { usePlatformOrganizations } from "@/features/platform-admin/hooks/use-platform-organizations";
import { useApprovePlatformOrganization } from "@/features/platform-admin/hooks/use-platform-organizations-mutations";
import type {
    OrganizationStatus,
    PlatformOrganization,
} from "@/features/platform-admin/types";
import { intlLocale } from "@/features/dashboard/shared/config/dates";
import { cn } from "@/lib/utils";

import { CreateOrganizationDialog } from "./create-organization-dialog";
import { RejectOrganizationDialog } from "./reject-organization-dialog";

const PER_PAGE = 20;

const STATUS_FILTERS: Array<OrganizationStatus | "all"> = [
    "all",
    "active",
    "pending",
    "suspended",
    "rejected",
];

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

/** Platform Admin organizations management: filter, search, approve, reject, create. */
export function OrganizationsDashboard() {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const [statusFilter, setStatusFilter] = useState<OrganizationStatus | undefined>(
        undefined,
    );
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [rejectTarget, setRejectTarget] = useState<PlatformOrganization | null>(
        null,
    );

    const organizationsQuery = usePlatformOrganizations(
        statusFilter,
        page,
        PER_PAGE,
    );
    const approveOrganization = useApprovePlatformOrganization();

    const rows = useMemo(() => {
        const items = organizationsQuery.data?.data ?? [];
        const query = search.trim().toLowerCase();
        if (!query) return items;
        return items.filter((organization) =>
            [organization.name, organization.slug, organization.admin?.email ?? ""]
                .join(" ")
                .toLowerCase()
                .includes(query),
        );
    }, [organizationsQuery.data?.data, search]);

    const handleFilterChange = (next: OrganizationStatus | undefined) => {
        setStatusFilter(next);
        setPage(1);
    };

    const handleApprove = (organization: PlatformOrganization) => {
        approveOrganization.mutate(organization.id);
    };

    const columns: DataTableColumn<PlatformOrganization>[] = [
        {
            id: "organization",
            header: t("organizations.columns.organization"),
            width: 200,
            grow: true,
            cell: (organization) => (
                <span className="flex min-w-0 flex-col gap-px">
                    <span className="truncate text-14 leading-5 font-semibold text-gray-950">
                        {organization.name}
                    </span>
                    <span className="truncate text-12 leading-4 text-gray-400">
                        {organization.admin?.email || organization.slug || "—"}
                    </span>
                </span>
            ),
        },
        {
            id: "status",
            header: t("organizations.columns.status"),
            width: 120,
            cell: (organization) => (
                <PlatformStatusBadge status={organization.status} />
            ),
        },
        {
            id: "timezone",
            header: t("organizations.columns.timezone"),
            width: 130,
            cell: (organization) => (
                <span className="block truncate text-13 text-gray-600">
                    {organization.timezone || "—"}
                </span>
            ),
        },
        {
            id: "students",
            header: t("organizations.columns.students"),
            width: 90,
            cell: (organization) => (
                <span className="block truncate text-13 text-gray-600">
                    {organization.student_count ?? "—"}
                </span>
            ),
        },
        {
            id: "created",
            header: t("organizations.columns.created"),
            width: 120,
            cell: (organization) => (
                <span className="block truncate text-13 text-gray-500">
                    {formatDate(organization.created_at, locale)}
                </span>
            ),
        },
        {
            id: "actions",
            header: t("organizations.columns.actions"),
            width: 170,
            cell: (organization) => (
                <span className="flex items-center gap-2">
                    {(organization.status === "pending" ||
                        organization.status === "rejected") && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            isLoading={
                                approveOrganization.isPending &&
                                approveOrganization.variables === organization.id
                            }
                            loadingText={t("organizations.approving")}
                            onClick={() => handleApprove(organization)}
                        >
                            {t("organizations.approve")}
                        </Button>
                    )}
                    {organization.status === "pending" && (
                        <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => setRejectTarget(organization)}
                        >
                            {t("organizations.reject")}
                        </Button>
                    )}
                </span>
            ),
        },
    ];

    const showInitialError =
        organizationsQuery.isError && !organizationsQuery.data;

    return (
        <>
            <DashboardPageHeader
                title={t("organizations.title")}
                description={t("organizations.subtitle")}
                actions={
                    <Button
                        type="button"
                        variant="gradient"
                        className="text-white"
                        onClick={() => setCreateOpen(true)}
                    >
                        <Plus aria-hidden className="size-4" />
                        {t("organizations.create")}
                    </Button>
                }
            />

            <SectionFadeIn delay={0.05} className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        {STATUS_FILTERS.map((status) => {
                            const isSelected =
                                status === "all"
                                    ? statusFilter === undefined
                                    : statusFilter === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() =>
                                        handleFilterChange(
                                            status === "all" ? undefined : status,
                                        )
                                    }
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
                    <div className="w-full max-w-xs">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t("organizations.searchPlaceholder")}
                            startIcon={<Search aria-hidden className="size-4" />}
                        />
                    </div>
                </div>

                {showInitialError ? (
                    <DashboardErrorState
                        title={t("organizations.loadFailed")}
                        message={
                            organizationsQuery.error.message ||
                            t("organizations.loadFailed")
                        }
                        retryLabel={t("common.retry")}
                        retryingLabel={t("common.retrying")}
                        isRetrying={organizationsQuery.isFetching}
                        onRetry={() => {
                            void organizationsQuery.refetch();
                        }}
                    />
                ) : (
                    <>
                        <DataTable
                            columns={columns}
                            rows={rows}
                            rowKey={(organization) => organization.id}
                            loading={organizationsQuery.isPending}
                            emptyMessage={t("organizations.empty")}
                            errorMessage={
                                organizationsQuery.isError &&
                                rows.length === 0 &&
                                organizationsQuery.data
                                    ? t("organizations.loadFailed")
                                    : undefined
                            }
                            rowHeight={64}
                            headerHeight={42}
                            columnGap={12}
                            headerBodyGap={8}
                        />
                        <PlatformPagination
                            meta={organizationsQuery.data?.meta}
                            onPageChange={setPage}
                            disabled={organizationsQuery.isFetching}
                        />
                    </>
                )}
            </SectionFadeIn>

            <CreateOrganizationDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
            />
            <RejectOrganizationDialog
                organization={rejectTarget}
                onClose={() => setRejectTarget(null)}
            />
        </>
    );
}
