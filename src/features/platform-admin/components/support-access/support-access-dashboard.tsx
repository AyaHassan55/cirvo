"use client";

import { useLocale, useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { intlLocale } from "@/features/dashboard/shared/config/dates";
import type { SupportAccessGrant } from "@/features/platform-admin/types";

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

function typeKey(value: string): string | null {
    const normalized = value.trim().toLowerCase();
    if (normalized.includes("office")) return "supportAccess.types.office";
    if (normalized.includes("recording")) return "supportAccess.types.recording";
    if (normalized.includes("read")) return "supportAccess.types.readOnly";
    return null;
}

interface SupportAccessDashboardProps {
    grants: SupportAccessGrant[];
}

/** Platform Admin support access: read-only grants on the current session. */
export function SupportAccessDashboard({ grants }: SupportAccessDashboardProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const typeLabel = (value: string) => {
        const key = typeKey(value);
        return key && t.has(key) ? t(key) : value || "—";
    };

    const columns: DataTableColumn<SupportAccessGrant>[] = [
        {
            id: "id",
            header: t("supportAccess.columns.id"),
            width: 240,
            grow: true,
            cell: (grant) => (
                <span className="block truncate font-mono text-13 text-gray-600">
                    {grant.id}
                </span>
            ),
        },
        {
            id: "type",
            header: t("supportAccess.columns.type"),
            width: 180,
            cell: (grant) => (
                <span className="block truncate text-14 leading-5 font-semibold text-gray-950">
                    {typeLabel(grant.type)}
                </span>
            ),
        },
        {
            id: "grantedAt",
            header: t("supportAccess.columns.grantedAt"),
            width: 160,
            cell: (grant) => (
                <span className="block truncate text-13 text-gray-500">
                    {formatDate(grant.grantedAt, locale)}
                </span>
            ),
        },
    ];

    return (
        <>
            <DashboardPageHeader
                title={t("supportAccess.title")}
                description={t("supportAccess.subtitle")}
            />

            <SectionFadeIn delay={0.05} className="flex flex-col gap-4">
                <DataTable
                    columns={columns}
                    rows={grants}
                    rowKey={(grant) => grant.id}
                    emptyMessage={t("supportAccess.empty")}
                    rowHeight={60}
                    headerHeight={42}
                    columnGap={12}
                    headerBodyGap={8}
                />
            </SectionFadeIn>
        </>
    );
}
