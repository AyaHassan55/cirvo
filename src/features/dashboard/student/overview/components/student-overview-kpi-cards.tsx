import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { OverviewKpis } from "../types";

interface StudentOverviewKpiCardsProps {
    kpis: OverviewKpis;
}

const HIGHLIGHTED_CARD =
    "border-transparent bg-[linear-gradient(90deg,#2A1A7A_0%,#103A8A_60%,#076A86_100%)] rtl:bg-[linear-gradient(270deg,#2A1A7A_0%,#103A8A_60%,#076A86_100%)]";

interface KpiCardProps {
    label: string;
    value: string;
    note?: string;
    noteClassName?: string;
    highlighted?: boolean;
}

function KpiCard({
    label,
    value,
    note,
    noteClassName,
    highlighted = false,
}: KpiCardProps) {
    return (
        <article
            className={cn(
                "flex min-h-[98px] flex-col justify-center gap-1.5 rounded-[14px] border px-4 py-3",
                highlighted
                    ? HIGHLIGHTED_CARD
                    : "border-[#DDE3F2] dark:border-dashboard-border bg-white",
            )}
        >
            <p
                className={cn(
                    "font-pjs text-13 leading-4",
                    highlighted ? "text-white/70" : "text-gray-400",
                )}
            >
                {label}
            </p>

            <p
                className={cn(
                    "font-pjs text-20 font-bold leading-6",
                    highlighted ? "text-white" : "text-gray-950",
                )}
            >
                {value}
            </p>

            {note && (
                <p
                    className={cn(
                        "font-pjs text-12 leading-4",
                        noteClassName,
                    )}
                >
                    {note}
                </p>
            )}
        </article>
    );
}

export async function StudentOverviewKpiCards({
    kpis,
}: StudentOverviewKpiCardsProps) {
    const t = await getTranslations("dashboardStudent.overview");

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
                highlighted
                label={t("kpi.attendanceRate")}
                value={`${kpis.attendanceRate}%`}
                note={t("kpi.attendanceNote", {
                    minimum: kpis.attendanceMinimum,
                })}
                noteClassName="text-[#A7C8D3]"
            />
            <KpiCard
                label={t("kpi.timesLate")}
                value={String(kpis.timesLate)}
                note={t("kpi.timesLateNote")}
                noteClassName="text-warning-500"
            />
            <KpiCard
                label={t("kpi.connectedHours")}
                value={`${kpis.connectedHours}h`}
                note={t("kpi.connectedNote", {
                    scheduled: kpis.scheduledHours,
                })}
                noteClassName="text-gray-400"
            />
            <KpiCard
                label={t("kpi.sessionsLeft")}
                value={String(kpis.sessionsLeft)}
            />
        </div>
    );
}
