import { getTranslations } from "next-intl/server";

import { BadgeCell } from "@/components/shared/data-table";

import { useAttendanceDashboard } from "../hooks/use-attendance-dashboard";

export async function AttendanceStats({
    organizationId,
    from,
    to,
}: {
    organizationId: string;
    from?: string;
    to?: string;
}) {
    const [t, dashboardStats] = await Promise.all([
        getTranslations("dashboard"),
        useAttendanceDashboard(organizationId, { from, to }),
    ]);

    const totals = dashboardStats?.totals || {};

    return (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-6">
            {totals.on_time !== undefined && (
                <div
                    key="on_time"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.onTime")}
                        color="#0f7b54"
                        background="#eff5f3"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.on_time}
                    </p>
                </div>
            )}
            {totals.late !== undefined && (
                <div
                    key="late"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.late")}
                        color="#b45309"
                        background="#f6f2ef"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.late}
                    </p>
                </div>
            )}
            {totals.absent !== undefined && (
                <div
                    key="absent"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.absent")}
                        color="#c42b2b"
                        background="#f5f0f0"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.absent}
                    </p>
                </div>
            )}
            {totals.partial !== undefined && (
                <div
                    key="partial"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.partial")}
                        color="#2346a8"
                        background="#f0f1f5"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.partial}
                    </p>
                </div>
            )}
            {totals.excused !== undefined && (
                <div
                    key="excused"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.excused")}
                        color="#2346a8"
                        background="#f0f1f5"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.excused}
                    </p>
                </div>
            )}
            {totals.present !== undefined && (
                <div
                    key="present"
                    className="flex h-35.5 flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t("attendance.stats.present")}
                        color="#0f7b54"
                        background="#eff5f3"
                    />
                    <p className="text-48 font-bold leading-14.5 text-gray-950">
                        {totals.present}
                    </p>
                </div>
            )}
        </div>
    );
}