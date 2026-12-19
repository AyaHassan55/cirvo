"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { MEMBER_FILTERS, TEAM_FILTERS } from "../data/members-data";
import type {
    MemberFilter,
    MembersTeamFilter,
} from "../types";

const FILTER_LABEL_KEYS: Record<MemberFilter, string> = {
    all: "members.filters.all",
    mentors: "members.filters.mentors",
    students: "members.filters.students",
    pendingInvites: "members.filters.pendingInvites",
};

interface MembersControlsProps {
    filter: MemberFilter;
    team: MembersTeamFilter;
    onFilterChange: (filter: MemberFilter) => void;
    onTeamChange: (team: MembersTeamFilter) => void;
}


export function MembersControls({
    filter,
    team,
    onFilterChange,
    onTeamChange,
}: MembersControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-2">
            <div
                role="group"
                aria-label={t("members.filters.label")}
                className="flex h-10 w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-[10px] border border-gray-200 bg-card p-0.75"
            >
                {MEMBER_FILTERS.map((option) => {
                    const active = option === filter;

                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onFilterChange(option)}
                            className={`flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-8 px-2 py-1.5 font-inter text-14 leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:px-3 ${
                                active
                                    ? "bg-dashboard-members-segment font-medium text-gray-950"
                                    : "font-normal text-gray-400 hover:text-gray-950"
                            }`}
                        >
                            {t(FILTER_LABEL_KEYS[option])}
                        </button>
                    );
                })}
            </div>

            <div className="relative shrink-0">
                <select
                    aria-label={t("filter.label")}
                    value={team}
                    onChange={(event) =>
                        onTeamChange(event.target.value as MembersTeamFilter)
                    }
                    className="h-9.5 min-w-29 appearance-none rounded-[10px] border border-gray-200 bg-card ps-3 pe-8 font-inter text-14 font-medium leading-5 text-gray-950 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                    {TEAM_FILTERS.map((option) => (
                        <option key={option} value={option}>
                            {option === "all"
                                ? t("filter.allTeams")
                                : t(`filter.${option}`)}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute inset-e-3 top-1/2 size-5 -translate-y-1/2 text-gray-300"
                />
            </div>
        </div>
    );
}
