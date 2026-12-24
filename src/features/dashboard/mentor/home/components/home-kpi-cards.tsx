import { getTranslations } from "next-intl/server";

import type { MentorHomeKpis } from "../types";

interface HomeKpiCardsProps {
    kpis: MentorHomeKpis;
}

interface KpiCardProps {
    label: string;
    value: string;
    note: string;
    noteClassName: string;
}

function KpiCard({ label, value, note, noteClassName }: KpiCardProps) {
    return (
        <article className="flex min-h-[104px] flex-col justify-center gap-1.5 rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white px-4 py-3">
            <p className="font-pjs text-13 leading-4 text-gray-400">{label}</p>
            <p className="font-pjs text-20 font-bold leading-6 text-gray-950">
                {value}
            </p>
            <p className={`font-pjs text-12 leading-4 ${noteClassName}`}>
                {note}
            </p>
        </article>
    );
}

export async function HomeKpiCards({ kpis }: HomeKpiCardsProps) {
    const t = await getTranslations("dashboardMentor.home");

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
                label={t("kpi.studentsPresent")}
                value={String(kpis.studentsPresent)}
                note={t("kpi.studentsPresentNote", {
                    total: kpis.studentsTotal,
                })}
                noteClassName="text-success-500"
            />
            <KpiCard
                label={t("kpi.lateToday")}
                value={String(kpis.lateToday)}
                note={t("kpi.lateNote")}
                noteClassName="text-warning-500"
            />
            <KpiCard
                label={t("kpi.attendance")}
                value={`${kpis.attendanceRate}%`}
                note={t("kpi.attendanceNote", {
                    minimum: kpis.attendanceMinimum,
                })}
                noteClassName="text-success-500"
            />
            <KpiCard
                label={t("kpi.recordings")}
                value={String(kpis.recordingsThisWeek)}
                note={t("kpi.recordingsNote")}
                noteClassName="text-gray-400"
            />
        </div>
    );
}
