"use client";

import { useLocale, useTranslations } from "next-intl";

import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { usePlatformOverview } from "@/features/platform-admin/hooks/use-platform-overview";
import { Link } from "@/i18n/navigation";

function KpiCard({
    label,
    value,
    accent = false,
}: {
    label: string;
    value: string;
    accent?: boolean;
}) {
    return (
        <div
            className={`flex min-w-0 flex-col gap-1 rounded-[14px] p-4 ${
                accent
                    ? "bg-[linear-gradient(135deg,#0e1530_0%,#1b1f4a_60%,#0e7490_100%)]"
                    : "border border-dashboard-members-border bg-card"
            }`}
        >
            <span
                className={`font-inter text-14 leading-5 font-medium ${
                    accent ? "text-[#c7d2fe]" : "text-gray-400"
                }`}
            >
                {label}
            </span>
            <span
                className={`font-inter text-28 leading-9 font-semibold ${
                    accent ? "text-white" : "text-gray-950"
                }`}
            >
                {value}
            </span>
        </div>
    );
}

function StatRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-14 text-gray-500">{label}</span>
            <span className="text-14 font-semibold text-gray-950">{value}</span>
        </div>
    );
}

function OverviewSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-busy="true" aria-label={label} className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="motion-guard h-24 animate-pulse rounded-[14px] border border-dashboard-members-border bg-card"
                    />
                ))}
            </div>
            <div className="grid gap-6 xl:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="motion-guard h-44 animate-pulse rounded-[14px] border border-dashboard-members-border bg-card"
                    />
                ))}
            </div>
        </div>
    );
}

/** Platform Admin overview: platform-wide stats and quick links. */
export function OverviewDashboard() {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();
    const overview = usePlatformOverview();

    const numberFormatter = new Intl.NumberFormat(
        locale === "ar" ? "ar-u-nu-latn" : locale,
    );
    const format = (value: number | undefined) =>
        numberFormatter.format(value ?? 0);

    return (
        <>
            <DashboardPageHeader
                title={t("overview.title")}
                description={t("overview.subtitle")}
            />

            {overview.isPending ? (
                <OverviewSkeleton label={t("common.loading")} />
            ) : overview.isError ? (
                <DashboardErrorState
                    title={t("overview.loadFailed")}
                    message={overview.error.message || t("overview.loadFailed")}
                    retryLabel={t("common.retry")}
                    retryingLabel={t("common.retrying")}
                    isRetrying={overview.isFetching}
                    onRetry={() => {
                        void overview.refetch();
                    }}
                />
            ) : (
                <SectionFadeIn delay={0.05} className="flex flex-col gap-6">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <KpiCard
                            accent
                            label={t("overview.kpi.organizations")}
                            value={format(overview.data.totalOrganizations)}
                        />
                        <KpiCard
                            label={t("overview.kpi.activeOrganizations")}
                            value={format(overview.data.activeOrganizations)}
                        />
                        <KpiCard
                            label={t("overview.kpi.totalUsers")}
                            value={format(overview.data.totalUsers)}
                        />
                        <KpiCard
                            label={t("overview.kpi.totalRevenue")}
                            value={format(overview.data.totalRevenue)}
                        />
                    </div>

                    <div className="grid gap-6 xl:grid-cols-2">
                        <section className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-16 font-semibold text-gray-950">
                                    {t("overview.sections.organizations")}
                                </h2>
                                <Link
                                    href="/platform-admin/organizations"
                                    className="text-13 font-medium text-primary-500 hover:underline"
                                >
                                    {t("overview.links.viewOrganizations")}
                                </Link>
                            </div>
                            <div className="flex flex-col gap-3">
                                <StatRow
                                    label={t("overview.kpi.activeOrganizations")}
                                    value={format(overview.data.activeOrganizations)}
                                />
                                <StatRow
                                    label={t("overview.kpi.pendingOrganizations")}
                                    value={format(overview.data.pendingOrganizations)}
                                />
                                <StatRow
                                    label={t("overview.kpi.suspendedOrganizations")}
                                    value={format(overview.data.suspendedOrganizations)}
                                />
                                <StatRow
                                    label={t("common.rejected")}
                                    value={format(overview.data.rejectedOrganizations)}
                                />
                            </div>
                        </section>

                        <section className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-16 font-semibold text-gray-950">
                                    {t("overview.sections.billing")}
                                </h2>
                                <Link
                                    href="/platform-admin/plans"
                                    className="text-13 font-medium text-primary-500 hover:underline"
                                >
                                    {t("overview.links.viewPlans")}
                                </Link>
                            </div>
                            <div className="flex flex-col gap-3">
                                <StatRow
                                    label={t("overview.kpi.monthlyRevenue")}
                                    value={format(overview.data.monthlyRevenue)}
                                />
                                <StatRow
                                    label={t("overview.kpi.paidInvoices")}
                                    value={format(overview.data.paidInvoices)}
                                />
                                <StatRow
                                    label={t("overview.kpi.openInvoices")}
                                    value={format(overview.data.openInvoices)}
                                />
                                <StatRow
                                    label={t("overview.kpi.platformAdmins")}
                                    value={format(overview.data.platformAdmins)}
                                />
                            </div>
                        </section>

                        <section className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-16 font-semibold text-gray-950">
                                    {t("overview.sections.usage")}
                                </h2>
                                <Link
                                    href="/platform-admin/settings"
                                    className="text-13 font-medium text-primary-500 hover:underline"
                                >
                                    {t("overview.links.viewSettings")}
                                </Link>
                            </div>
                            <div className="flex flex-col gap-3">
                                <StatRow
                                    label={t("overview.kpi.activeUsers")}
                                    value={format(overview.data.activeUsers)}
                                />
                                <StatRow
                                    label={t("overview.kpi.workspaces")}
                                    value={format(overview.data.totalWorkspaces)}
                                />
                                <StatRow
                                    label={t("overview.kpi.rooms")}
                                    value={format(overview.data.totalRooms)}
                                />
                                <StatRow
                                    label={t("overview.kpi.storageUsed")}
                                    value={format(overview.data.totalStorageUsed)}
                                />
                                <StatRow
                                    label={t("overview.kpi.weeklySignups")}
                                    value={format(overview.data.weeklySignups)}
                                />
                            </div>
                        </section>

                        <section className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-16 font-semibold text-gray-950">
                                    {t("overview.sections.inbox")}
                                </h2>
                                <Link
                                    href="/platform-admin/inbox"
                                    className="text-13 font-medium text-primary-500 hover:underline"
                                >
                                    {t("overview.links.viewInbox")}
                                </Link>
                            </div>
                            <div className="flex flex-col gap-3">
                                <StatRow
                                    label={t("overview.kpi.unhandledMessages")}
                                    value={format(overview.data.unhandledMessages)}
                                />
                            </div>
                        </section>
                    </div>
                </SectionFadeIn>
            )}
        </>
    );
}
