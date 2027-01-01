"use client";

import { useLocale, useTranslations } from "next-intl";

import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";
import type { PlatformOverviewStats } from "@/features/platform-admin/types";

export type OverviewGreeting = "morning" | "afternoon" | "evening";
export type OverviewStatusFilter = "all" | "active" | "pending" | "suspended";

const STATUS_FILTERS: OverviewStatusFilter[] = [
    "all",
    "active",
    "pending",
    "suspended",
];

interface OverviewHeroProps {
    userName: string;
    greeting: OverviewGreeting;
    dateLabel: string;
    stats: PlatformOverviewStats;
    statusFilter: OverviewStatusFilter;
    onStatusFilterChange: (value: OverviewStatusFilter) => void;
}

interface StatCardProps {
    label: string;
    value: string;
    note: string;
    labelClassName?: string;
    noteClassName?: string;
}

function StatCard({
    label,
    value,
    note,
    labelClassName = "text-gray-950",
    noteClassName = "text-gray-950",
}: StatCardProps) {
    return (
        <div className="flex h-44 min-w-0 flex-col gap-4.5 rounded-24 bg-card px-4 py-6">
            <p className={`text-16 leading-5.5 ${labelClassName}`}>{label}</p>
            <p className="text-40 font-bold leading-12 text-gray-950">{value}</p>
            <p className={`text-16 leading-5.5 ${noteClassName}`}>{note}</p>
        </div>
    );
}

/**
 * Greeting, organization-status filter and the five KPI cards from the
 * Figma `Admin (overview)` layout, wired to the platform overview stats.
 */
export function OverviewHero({
    userName,
    greeting,
    dateLabel,
    stats,
    statusFilter,
    onStatusFilterChange,
}: OverviewHeroProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const numberFormatter = new Intl.NumberFormat(
        locale === "ar" ? "ar-u-nu-latn" : locale,
    );
    const format = (value: number) => numberFormatter.format(value);

    const heroValues: Record<OverviewStatusFilter, number> = {
        all: stats.totalOrganizations,
        active: stats.activeOrganizations,
        pending: stats.pendingOrganizations,
        suspended: stats.suspendedOrganizations,
    };
    const heroValue = format(heroValues[statusFilter]);
    const heroNoteParams = {
        total: format(stats.totalOrganizations),
        active: format(stats.activeOrganizations),
        pending: format(stats.pendingOrganizations),
    };

    return (
        <div className="flex flex-col gap-6 font-inter">
            {/* Greeting + status filter */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-col gap-3">
                    <h1 className="text-24 font-bold leading-8 text-gray-950 sm:text-32 sm:leading-9.5">
                        {t(`overview.greeting.${greeting}`, {
                            name:
                                userName.trim() ||
                                t("overview.greeting.fallbackName"),
                        })}
                    </h1>
                    <p className="text-14 leading-5 text-gray-400 sm:text-16 sm:leading-5.5">
                        {t("overview.greeting.meta", {
                            date: dateLabel,
                            count: format(stats.totalOrganizations),
                        })}
                    </p>
                </div>

                <SegmentedTabs
                    options={STATUS_FILTERS.map((value) => ({
                        value,
                        label: t(`overview.filter.${value}`),
                    }))}
                    value={statusFilter}
                    onValueChange={onStatusFilterChange}
                    ariaLabel={t("overview.filter.label")}
                    variant="outlined"
                    className="max-w-none md:w-[552px]"
                    itemClassName="px-1"
                />
            </div>

            {/* Hero stats row */}
            <div className="grid gap-6 md:grid-cols-3">
                <div className="flex h-44 min-w-0 flex-col gap-4.5 rounded-[18px] bg-dashboard-hero px-4 py-6 md:col-span-2">
                    <p className="text-16 leading-5.5 text-dashboard-on-color">
                        {t(`overview.hero.${statusFilter}.label`)}
                    </p>
                    <p className="text-40 font-bold leading-12 text-dashboard-on-color">
                        {heroValue}
                    </p>
                    <p className="text-16 leading-5.5 text-dashboard-on-color">
                        {t(
                            `overview.hero.${statusFilter}.note`,
                            heroNoteParams,
                        )}
                    </p>
                </div>

                <StatCard
                    label={t("overview.stats.totalUsers")}
                    value={format(stats.totalUsers)}
                    note={t("overview.stats.weeklySignups", {
                        count: format(stats.weeklySignups),
                    })}
                    noteClassName="text-success-500"
                />
            </div>

            {/* Secondary stats row */}
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label={t("overview.stats.pending")}
                    value={format(stats.pendingOrganizations)}
                    note={t("overview.stats.pendingNote")}
                    labelClassName="text-warning-500"
                    noteClassName="text-warning-500"
                />
                <StatCard
                    label={t("overview.stats.suspended")}
                    value={format(stats.suspendedOrganizations)}
                    note={t("overview.stats.suspendedNote")}
                    labelClassName="text-error-500"
                />
                <StatCard
                    label={t("overview.stats.unhandled")}
                    value={format(stats.unhandledMessages)}
                    note={t("overview.stats.unhandledNote")}
                />
            </div>
        </div>
    );
}
