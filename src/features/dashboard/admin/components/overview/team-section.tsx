"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import type { OverviewTopData, TeamId } from "../../data/overview-data";
import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";

interface TeamSectionProps {
    data: OverviewTopData;
    /** Pre-formatted greeting date for the active locale. */
    dateLabel: string;
}

interface StatCardProps {
    label: string;
    value: number;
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
        <div className="flex h-44 flex-col gap-4.5 rounded-24 bg-card px-4 py-6">
            <p className={`text-16 leading-5.5 ${labelClassName}`}>{label}</p>
            <p className="text-40 font-bold leading-12 text-gray-950">{value}</p>
            <p className={`text-16 leading-5.5 ${noteClassName}`}>{note}</p>
        </div>
    );
}


//  ======================= Greeting + team filter =======================  

export function TeamSection({ data, dateLabel }: TeamSectionProps) {
    const t = useTranslations("dashboard");
    const [team, setTeam] = useState<TeamId>("all");
    const stats = data.statsByTeam[team];

    return (
        <div className="flex flex-col gap-6 font-inter">
            {/* Greeting + team filter */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-3">
                    <p className="text-32 font-bold leading-9.5 text-gray-950">
                        {t("greeting.evening", { name: data.userName })}
                    </p>
                    <p className="text-16 leading-5.5 text-gray-400">
                        {t("greeting.meta", {
                            date: dateLabel,
                            count: String(stats.expected),
                        })}
                    </p>
                </div>

                <SegmentedTabs
                    options={data.teams.map((option) => ({
                        value: option.id,
                        label: t(option.labelKey),
                    }))}
                    value={team}
                    onValueChange={setTeam}
                    ariaLabel={t("filter.label")}
                    variant="outlined"
                    className="self-start md:self-auto"
                />
            </div>

            {/*=================== Hero stats===================*/}
            <div className="grid gap-6 md:grid-cols-3">
                <div className="flex h-44 flex-col gap-4.5 rounded-[18px] bg-dashboard-hero px-4 py-6 md:col-span-2">
                    <p className="text-16 leading-5.5 text-dashboard-on-color">
                        {t("stats.presentNow")}
                    </p>
                    <p className="text-40 font-bold leading-12 text-dashboard-on-color">
                        {stats.present}
                    </p>
                    <p className="text-16 leading-5.5 text-dashboard-on-color">
                        {t("stats.ofExpected", { count: String(stats.expected) })}
                    </p>
                </div>
                <StatCard
                    label={t("stats.onTime")}
                    value={stats.onTime}
                    note={t("stats.onTimeDelta", {
                        value: String(stats.onTimeDeltaPct),
                    })}
                    noteClassName="text-success-500"
                />
            </div>

            {/*=================== Late / absent / pending review======================== */}
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label={t("stats.late")}
                    value={stats.late}
                    note={t("stats.lateDelta", { value: String(stats.lateDelta) })}
                    labelClassName="text-warning-500"
                    noteClassName="text-warning-500"
                />
                <StatCard
                    label={t("stats.absent")}
                    value={stats.absent}
                    note={t("stats.absentNote")}
                    labelClassName="text-error-500"
                />
                <StatCard
                    label={t("stats.pending")}
                    value={stats.pending}
                    note={t("stats.pendingNote")}
                />
            </div>
        </div>
    );
}
