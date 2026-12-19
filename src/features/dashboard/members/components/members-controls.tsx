"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { MEMBER_FILTERS, TEAM_FILTERS } from "../data/members-data";
import type {
    MemberFilter,
    MembersTeamFilter,
} from "../types";
import { SegmentedTabs } from "../../shared/components/segmented-tabs";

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

            <SegmentedTabs
                options={MEMBER_FILTERS.map((option) => ({
                    value: option,
                    label: t(FILTER_LABEL_KEYS[option]),
                }))}
                value={filter}
                onValueChange={onFilterChange}
                ariaLabel={t("members.filters.label")}
                className="h-11"
            />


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
