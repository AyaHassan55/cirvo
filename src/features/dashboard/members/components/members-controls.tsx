"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { MEMBER_FILTERS, TEAM_FILTERS } from "../data/members-data";
import type {
    MemberFilter,
    MembersTeamFilter,
} from "../types";
import { SegmentedTabs } from "../../shared/components/segmented-tabs";
import { AppSelect } from "../../shared/components/app-select";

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
    const teamOptions = TEAM_FILTERS.map((option) => ({
        value: option,
        label:
            option === "all"
                ? t("filter.allTeams")
                : t(`filter.${option}`),
    }));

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


            <AppSelect
                value={team}
                onValueChange={(value) =>
                    onTeamChange(value as MembersTeamFilter)
                }
                options={teamOptions}
                ariaLabel={t("filter.label")}

                triggerClassName="h-11! min-w-29 rounded-[10px] border-gray-200 px-3 font-inter text-14 font-medium leading-5 text-gray-950"
            />
        </div>
    );
}
