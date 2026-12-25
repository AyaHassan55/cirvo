"use client";

import { useTranslations } from "next-intl";

import { BadgeCell } from "@/components/shared/data-table";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

import { useAttendanceDashboard } from "../hooks/use-attendance";
import { getAttendanceErrorMessage } from "../utils/attendance";

const STAT_CONFIG = [
    { key: "onTime", labelKey: "attendance.stats.onTime", color: "#0f7b54", background: "#eff5f3" },
    { key: "late", labelKey: "attendance.stats.late", color: "#b45309", background: "#f6f2ef" },
    { key: "absent", labelKey: "attendance.stats.absent", color: "#c42b2b", background: "#f5f0f0" },
    { key: "partial", labelKey: "attendance.stats.partial", color: "#2346a8", background: "#f0f1f5" },
    { key: "excused", labelKey: "attendance.stats.excused", color: "#2346a8", background: "#f0f1f5" },
    { key: "pending", labelKey: "attendance.stats.pending", color: "#b45309", background: "#f6f2ef" },
] as const;

interface AttendanceStatsProps {
    organizationId: string | null;
}

export function AttendanceStats({ organizationId }: AttendanceStatsProps) {
    const t = useTranslations("dashboard");
    const tAttendance = useTranslations("dashboardAttendance");
    const tFeedback = useTranslations("dashboardAttendance.feedback");
    const query = useAttendanceDashboard(organizationId, {});

    if (query.isPending) {
        return (
            <div
                role="status"
                aria-label={tAttendance("stats.loading")}
                className="grid grid-cols-2 gap-6 sm:grid-cols-6"
            >
                {STAT_CONFIG.map((stat) => (
                    <div
                        key={stat.key}
                        className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                    >
                        <Skeleton className="h-7 w-20 rounded-full" />
                        <Skeleton className="h-10 w-12" />
                    </div>
                ))}
            </div>
        );
    }

    if (query.isError) {
        return (
            <DashboardErrorState
                title={tAttendance("stats.errorTitle")}
                message={getAttendanceErrorMessage(
                    query.error,
                    tFeedback,
                    "statsLoadFailed",
                )}
                retryLabel={tFeedback("retry")}
                retryingLabel={tFeedback("retrying")}
                isRetrying={query.isFetching}
                onRetry={() => void query.refetch()}
            />
        );
    }

    const totals = query.data.totals;

    return (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-6">
            {STAT_CONFIG.map((stat) => (
                <div
                    key={stat.key}
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t(stat.labelKey)}
                        color={stat.color}
                        background={stat.background}
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals[stat.key]}
                    </p>
                </div>
            ))}
        </div>
    );
}
