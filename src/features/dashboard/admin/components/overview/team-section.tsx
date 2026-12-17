"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import type { OverviewTopData, TeamId } from "../../data/overview-data";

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
        <div className="flex h-[176px] flex-col gap-[18px] rounded-[24px] bg-card px-4 py-6">
            <p className={`text-16 leading-[22px] ${labelClassName}`}>{label}</p>
            <p className="text-40 font-bold leading-[48px] text-gray-950">{value}</p>
            <p className={`text-16 leading-[22px] ${noteClassName}`}>{note}</p>
        </div>
    );
}

/**
 * Greeting + team filter + the five stat cards. The filter is real state: it
 * re-derives every stat from the typed per-team mock data.
 */
export function TeamSection({ data, dateLabel }: TeamSectionProps) {
    const t = useTranslations("dashboard");
    const [team, setTeam] = useState<TeamId>("all");
    const stats = data.statsByTeam[team];

    return (
        <div className="flex flex-col gap-6 font-inter">
            {/* Greeting + team filter */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-3">
                    <p className="text-32 font-bold leading-[38px] text-gray-950">
                        {t("greeting.evening", { name: data.userName })}
                    </p>
                    <p className="text-16 leading-[22px] text-gray-400">
                        {t("greeting.meta", {
                            date: dateLabel,
                            count: String(stats.expected),
                        })}
                    </p>
                </div>

                <div
                    role="group"
                    aria-label={t("filter.label")}
                    className="flex h-12 shrink-0 items-center gap-6 self-start rounded-lg bg-card px-4 py-2 md:self-auto"
                >
                    {data.teams.map((option) => {
                        const isSelected = team === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setTeam(option.id)}
                                className={[
                                    "flex shrink-0 items-center justify-center rounded-lg px-5 text-16 leading-[22px] transition-colors",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                                    isSelected
                                        ? "h-8 border border-primary-500 bg-dashboard-primary-selected text-gray-950"
                                        : "h-[30px] border border-transparent text-gray-400 hover:text-gray-950",
                                ].join(" ")}
                            >
                                {t(option.labelKey)}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Hero stats: present now (gradient) + on time */}
            <div className="grid gap-6 md:grid-cols-3">
                <div className="flex h-[176px] flex-col gap-[18px] rounded-[18px] bg-dashboard-hero px-4 py-6 md:col-span-2">
                    <p className="text-16 leading-[22px] text-dashboard-on-color">
                        {t("stats.presentNow")}
                    </p>
                    <p className="text-40 font-bold leading-[48px] text-dashboard-on-color">
                        {stats.present}
                    </p>
                    <p className="text-16 leading-[22px] text-dashboard-on-color">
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

            {/* Late / absent / pending review */}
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
