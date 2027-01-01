"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import { formatFullDate } from "@/features/dashboard/shared/config/dates";
import { usePlatformInbox } from "@/features/platform-admin/hooks/use-platform-inbox";
import { usePlatformOrganizations } from "@/features/platform-admin/hooks/use-platform-organizations";
import { usePlatformOverview } from "@/features/platform-admin/hooks/use-platform-overview";

import {
    type AttentionItem,
    AttentionCard,
} from "./attention-card";
import { BreakdownCard } from "./breakdown-card";
import { OrganizationsSection } from "./organizations-section";
import {
    OverviewHero,
    type OverviewGreeting,
    type OverviewStatusFilter,
} from "./overview-hero";
import {
    avatarColorFor,
    initialsFromName,
    organizationSubtitle,
    sortOrganizationsByCreatedAt,
} from "./overview-utils";
import { RecentOrganizationsCard } from "./recent-organizations-card";
import { StatusChart } from "./status-chart";

interface OverviewDashboardProps {
    userName: string;
    greeting: OverviewGreeting;
}

const MAX_ATTENTION_ITEMS = 4;
const MAX_RECENT_ORGANIZATIONS = 6;
const SECTION_LIMIT = 4;

function OverviewSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-busy="true"
            aria-label={label}
            className="flex flex-col gap-6 font-inter"
        >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-3">
                    <Skeleton className="h-[38px] w-[320px] max-w-full" />
                    <Skeleton className="h-[22px] w-[440px] max-w-full" />
                </div>
                <Skeleton className="h-12 w-full max-w-[552px] md:w-[420px]" />
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                <Skeleton className="h-[176px] rounded-[18px] md:col-span-2" />
                <Skeleton className="h-[176px] rounded-24" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((card) => (
                    <Skeleton key={card} className="h-[176px] rounded-24" />
                ))}
            </div>
            <Skeleton className="h-[264px] rounded-2xl" />
            <div className="grid gap-6 xl:grid-cols-3">
                <Skeleton className="h-[450px] rounded-24 xl:col-span-2" />
                <Skeleton className="h-[450px] rounded-24" />
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
                <Skeleton className="h-[470px] rounded-24 xl:col-span-2" />
                <Skeleton className="h-[470px] rounded-24" />
            </div>
        </div>
    );
}

/**
 * Platform Admin overview, built on the Figma `Admin (overview)` layout:
 * greeting + status filter, five KPI cards, organizations by status, status
 * chart, attention queue, recent organizations and status breakdown.
 */
export function OverviewDashboard({
    userName,
    greeting,
}: OverviewDashboardProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const [statusFilter, setStatusFilter] =
        useState<OverviewStatusFilter>("all");

    const dateLabel = formatFullDate(new Date(), locale);

    const overview = usePlatformOverview();
    const pendingOrgsQuery = usePlatformOrganizations(
        "pending",
        1,
        SECTION_LIMIT,
    );
    const suspendedOrgsQuery = usePlatformOrganizations(
        "suspended",
        1,
        SECTION_LIMIT,
    );
    const recentOrgsQuery = usePlatformOrganizations(
        statusFilter === "all" ? undefined : statusFilter,
        1,
        MAX_RECENT_ORGANIZATIONS,
    );
    const openInboxQuery = usePlatformInbox({
        status: "open",
        page: 1,
        perPage: MAX_ATTENTION_ITEMS,
    });

    const recentOrganizations = useMemo(
        () =>
            sortOrganizationsByCreatedAt(
                recentOrgsQuery.data?.data ?? [],
                "desc",
            ).slice(0, MAX_RECENT_ORGANIZATIONS),
        [recentOrgsQuery.data?.data],
    );

    const attentionItems = useMemo<AttentionItem[]>(() => {
        const pendingOrganizations = pendingOrgsQuery.data?.data ?? [];
        const messages = openInboxQuery.data?.data ?? [];

        const organizationItems: AttentionItem[] = pendingOrganizations
            .slice(0, MAX_ATTENTION_ITEMS)
            .map((organization) => ({
                id: `organization-${organization.id}`,
                title: organization.name,
                detail:
                    organization.admin?.email ||
                    organizationSubtitle(organization) ||
                    t("overview.attention.awaiting"),
                initials: initialsFromName(organization.name),
                avatarBg: avatarColorFor(organization.name),
                pillBg: "var(--warning-50)",
                dotColor: "var(--warning-500)",
                textColor: "var(--warning-500)",
                pillLabel: t("overview.attention.pendingOrg"),
            }));

        const remaining = Math.max(
            0,
            MAX_ATTENTION_ITEMS - organizationItems.length,
        );

        const messageItems: AttentionItem[] = messages
            .slice(0, remaining)
            .map((message) => {
                const detailParts = [message.organization, message.email].filter(
                    (part): part is string => Boolean(part && part.trim()),
                );
                return {
                    id: `message-${message.id}`,
                    title: message.name,
                    detail:
                        detailParts.join(" · ") || message.message || "—",
                    initials: initialsFromName(message.name),
                    avatarBg: avatarColorFor(message.name),
                    pillBg: "var(--info-50)",
                    dotColor: "var(--info-600)",
                    textColor: "var(--info-600)",
                    pillLabel: t("overview.attention.newMessage"),
                };
            });

        return [...organizationItems, ...messageItems];
    }, [pendingOrgsQuery.data?.data, openInboxQuery.data?.data, t]);

    const attentionLoading =
        pendingOrgsQuery.isPending || openInboxQuery.isPending;
    const openAllHref =
        (pendingOrgsQuery.data?.data.length ?? 0) > 0
            ? "/platform-admin/organizations"
            : "/platform-admin/inbox";

    if (overview.isPending) {
        return <OverviewSkeleton label={t("common.loading")} />;
    }

    if (overview.isError) {
        return (
            <DashboardErrorState
                title={t("overview.loadFailed")}
                message={
                    overview.error.message || t("overview.loadFailed")
                }
                retryLabel={t("common.retry")}
                retryingLabel={t("common.retrying")}
                isRetrying={overview.isFetching}
                onRetry={() => {
                    void overview.refetch();
                }}
            />
        );
    }

    const stats = overview.data;
    const otherStatusCount = Math.max(
        0,
        stats.totalOrganizations -
            stats.activeOrganizations -
            stats.pendingOrganizations,
    );

    return (
        <SectionFadeIn delay={0.05} className="flex flex-col gap-6">
            <OverviewHero
                userName={userName}
                greeting={greeting}
                dateLabel={dateLabel}
                stats={stats}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
            />

            <OrganizationsSection
                dateLabel={dateLabel}
                pendingOrganizations={pendingOrgsQuery.data?.data ?? []}
                suspendedOrganizations={suspendedOrgsQuery.data?.data ?? []}
                pendingLoading={pendingOrgsQuery.isPending}
                suspendedLoading={suspendedOrgsQuery.isPending}
            />

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <StatusChart
                        active={stats.activeOrganizations}
                        pending={stats.pendingOrganizations}
                        other={otherStatusCount}
                    />
                </div>
                <div className="min-w-0">
                    <AttentionCard
                        items={attentionItems}
                        loading={attentionLoading}
                        openAllHref={openAllHref}
                    />
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <RecentOrganizationsCard
                        organizations={recentOrganizations}
                        loading={recentOrgsQuery.isPending}
                    />
                </div>
                <div className="min-w-0">
                    <BreakdownCard
                        active={stats.activeOrganizations}
                        pending={stats.pendingOrganizations}
                        suspended={stats.suspendedOrganizations}
                    />
                </div>
            </div>
        </SectionFadeIn>
    );
}
