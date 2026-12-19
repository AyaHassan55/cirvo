import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { StudentPanelData, StudentStatus } from "../types";

const STATUS_DOT_CLASS: Record<StudentStatus, string> = {
    ontime: "bg-dashboard-members-active",
    late: "bg-dashboard-students-warning",
    absent: "bg-dashboard-students-danger",
    info: "bg-dashboard-members-pending",
};

const STATUS_TEXT_CLASS: Record<StudentStatus, string> = {
    ontime: "text-dashboard-members-active",
    late: "text-dashboard-students-warning",
    absent: "text-dashboard-students-danger",
    info: "text-dashboard-members-pending",
};

const STATUS_LABEL_KEY: Record<StudentStatus, string> = {
    ontime: "status.ontime",
    late: "status.late",
    absent: "status.absent",
    info: "status.info",
};

const WEEK_CELL_CLASS: Record<
    "ontime" | "late" | "absent" | "empty",
    string
> = {
    ontime: "bg-success-500",
    late: "bg-warning-500",
    absent: "bg-error-500",
    empty: "bg-dashboard-students-surface",
};

const LEGEND_ITEMS = [
    { key: "ontime", dotClass: "bg-success-500", labelKey: "legend.ontime" },
    { key: "late", dotClass: "bg-warning-500", labelKey: "legend.late" },
    { key: "absent", dotClass: "bg-error-500", labelKey: "legend.absent" },
] as const;

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between">
            <span className="font-inter text-14 leading-5 text-gray-400">
                {label}
            </span>
            <span className="font-inter text-16 leading-[22px] font-medium text-dashboard-students-dark-text">
                {value}
            </span>
        </div>
    );
}

function MiniStat({
    value,
    label,
    valueClass,
}: {
    value: string;
    label: string;
    valueClass?: string;
}) {
    return (
        <div className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-[12px] bg-card px-1.5 py-3">
            <span
                className={`font-inter text-24 leading-[30px] font-bold ${valueClass ?? "text-dashboard-students-dark-text"}`}
            >
                {value}
            </span>
            <span className="font-inter text-14 leading-5 text-gray-400">
                {label}
            </span>
        </div>
    );
}

interface StudentPanelProps {
    data: StudentPanelData;
}

export function StudentPanel({ data }: StudentPanelProps) {
    const t = useTranslations("dashboardAdminStudent");
    const tDashboard = useTranslations("dashboard");

    return (
        <div className="flex w-full shrink-0 flex-col gap-[18px] rounded-[18px] border border-dashboard-students-border bg-card p-[22px] xl:w-[340px]">
            {/* Header */}
            <div className="flex items-center gap-3.5">
                <span
                    aria-hidden
                    className="grid size-14 shrink-0 place-items-center rounded-full bg-dashboard-team-violet font-readex text-12 font-semibold leading-[1.55] text-white"
                >
                    {data.initials}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate font-inter text-24 leading-[30px] font-bold text-gray-950">
                        {data.name}
                    </span>
                    <span className="truncate font-inter text-14 leading-5 text-gray-400">
                        {t("panel.role", {
                            role: tDashboard("attendance.roles.student"),
                            cohort: tDashboard(`filter.${data.team}`),
                        })}
                    </span>
                    <span
                        className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-readex text-12-5 leading-[1.55] ${STATUS_TEXT_CLASS[data.status]}`}
                    >
                        <span
                            aria-hidden
                            className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[data.status]}`}
                        />
                        {t(STATUS_LABEL_KEY[data.status])}
                    </span>
                </div>
            </div>

            {/* Info */}
            <div className="flex flex-col gap-2.5">
                <InfoRow
                    label={t("panel.mentor")}
                    value={data.mentor}
                />
                <InfoRow
                    label={t("panel.mobile")}
                    value={data.mobile}
                />
                <InfoRow
                    label={t("panel.joined")}
                    value={data.joined}
                />
                <InfoRow
                    label={t("panel.lastSeen")}
                    value={data.lastSeen}
                />
            </div>

            {/* Mini stats */}
            <div className="flex gap-2.5">
                <MiniStat
                    value={`${data.attendancePct}%`}
                    label={t("panel.attendance")}
                    valueClass="text-success-500"
                />
                <MiniStat
                    value={`${data.connectedHours}h`}
                    label={t("panel.connected")}
                />
                <MiniStat
                    value={String(data.lateCount)}
                    label={t("panel.late")}
                    valueClass="text-warning-500"
                />
            </div>

            {/* Last 4 weeks */}
            <div className="flex flex-col gap-2.5">
                <span className="font-inter text-16 leading-[22px] font-medium text-gray-950">
                    {t("panel.last4Weeks")}
                </span>
                <div className="flex flex-col gap-1.5">
                    {data.weeks.map((week, wi) => (
                        <div key={wi} className="flex gap-1.5">
                            {week.map((day, di) => (
                                <span
                                    key={di}
                                    aria-hidden
                                    className={`h-[22px] flex-1 rounded-[6px] ${WEEK_CELL_CLASS[day]}`}
                                />
                            ))}
                        </div>
                    ))}
                </div>
                <div className="flex gap-3.5">
                    {LEGEND_ITEMS.map((item) => (
                        <span
                            key={item.key}
                            className="flex items-center gap-1.5"
                        >
                            <span
                                aria-hidden
                                className={`size-2 shrink-0 rounded-full ${item.dotClass}`}
                            />
                            <span className="font-inter text-14 leading-5 text-gray-400">
                                {t(item.labelKey)}
                            </span>
                        </span>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="mt-auto flex flex-col gap-2.5">
                <Button
                    variant="gradient"
                    className="h-10 w-full rounded-8 font-pjs text-14 font-semibold"
                >
                    {t("panel.viewFullProfile")}
                </Button>
                <Button
                    variant="outline"
                    disabled
                    className="h-10 w-full rounded-8 font-pjs text-14 font-semibold"
                >
                    {t("panel.messageStudent")}
                </Button>
            </div>
        </div>
    );
}
