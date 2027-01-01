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
import { usePlatformSitePages } from "@/features/platform-admin/hooks/use-platform-site-pages";
import type { PlatformSitePageSummary } from "@/features/platform-admin/types";

import { ResetSitePageDialog } from "./reset-site-page-dialog";
import { SitePageDialog } from "./site-page-dialog";

function formatDate(value: string | null, locale: string): string | null {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(intlLocale(locale), {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(date);
}

/** Platform Admin site settings: list editable website pages and languages. */
export function SettingsDashboard() {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const pagesQuery = usePlatformSitePages();
    const [editingPage, setEditingPage] =
        useState<PlatformSitePageSummary | null>(null);
    const [resettingPage, setResettingPage] =
        useState<PlatformSitePageSummary | null>(null);

    const rows = pagesQuery.data ?? [];

    const languageLabel = (value: string) => {
        const key = `settings.languages.${value}`;
        return t.has(key) ? t(key) : value;
    };

    const columns: DataTableColumn<PlatformSitePageSummary>[] = [
        {
            id: "page",
            header: t("settings.columns.page"),
            width: 200,
            grow: true,
            cell: (page) => (
                <span className="block truncate text-14 leading-5 font-semibold text-gray-950">
                    {page.page}
                </span>
            ),
        },
        {
            id: "language",
            header: t("settings.columns.language"),
            width: 120,
            cell: (page) => (
                <span className="block truncate text-13 text-gray-600">
                    {languageLabel(page.locale)}
                </span>
            ),
        },
        {
            id: "lastEdited",
            header: t("settings.columns.lastEdited"),
            width: 170,
            cell: (page) => {
                const formatted = formatDate(page.last_edited_at, locale);
                return (
                    <span className="block truncate text-13 text-gray-500">
                        {formatted ?? t("settings.neverEdited")}
                    </span>
                );
            },
        },
        {
            id: "actions",
            header: t("settings.columns.actions"),
            width: 190,
            cell: (page) => (
                <span className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingPage(page)}
                    >
                        {t("settings.edit")}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => setResettingPage(page)}
                    >
                        {t("settings.reset")}
                    </Button>
                </span>
            ),
        },
    ];

    return (
        <>
            <DashboardPageHeader
                title={t("settings.title")}
                description={t("settings.subtitle")}
            />

            <SectionFadeIn delay={0.05} className="flex flex-col gap-4">
                {pagesQuery.isError && !pagesQuery.data ? (
                    <DashboardErrorState
                        title={t("settings.loadFailed")}
                        message={pagesQuery.error.message || t("settings.loadFailed")}
                        retryLabel={t("common.retry")}
                        retryingLabel={t("common.retrying")}
                        isRetrying={pagesQuery.isFetching}
                        onRetry={() => {
                            void pagesQuery.refetch();
                        }}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        rows={rows}
                        rowKey={(page) => `${page.page}:${page.locale}`}
                        loading={pagesQuery.isPending}
                        emptyMessage={t("settings.empty")}
                        rowHeight={60}
                        headerHeight={42}
                        columnGap={12}
                        headerBodyGap={8}
                    />
                )}
            </SectionFadeIn>

            <SitePageDialog
                page={editingPage}
                onClose={() => setEditingPage(null)}
            />
            <ResetSitePageDialog
                page={resettingPage}
                onClose={() => setResettingPage(null)}
            />
        </>
    );
}
