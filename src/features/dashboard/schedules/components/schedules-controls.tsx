"use client";

import { Plus, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { SCHEDULE_AUDIENCES } from "../data/schedules-data";
import type { ScheduleAudienceFilter } from "../types";
import { SegmentedTabs } from "../../shared/components/segmented-tabs";
import { AppSelect, type AppSelectOption } from "../../shared/components/app-select";

const AUDIENCE_LABEL_KEYS: Record<ScheduleAudienceFilter, string> = {
    all: "schedules.filter.everyone",
    mentors: "schedules.filter.mentors",
    students: "schedules.filter.students",
};

interface SchedulesControlsProps {
    filter: ScheduleAudienceFilter;
    search: string;
    membershipId: string;
    teamId: string;
    memberOptions: AppSelectOption[];
    teamOptions: AppSelectOption[];
    onFilterChange: (filter: ScheduleAudienceFilter) => void;
    onSearchChange: (search: string) => void;
    onMembershipChange: (membershipId: string) => void;
    onTeamChange: (teamId: string) => void;
    onClearFilters: () => void;
    onNewSchedule: () => void;
}


export function SchedulesControls({
    filter,
    search,
    membershipId,
    teamId,
    memberOptions,
    teamOptions,
    onFilterChange,
    onSearchChange,
    onMembershipChange,
    onTeamChange,
    onClearFilters,
    onNewSchedule,
}: SchedulesControlsProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">

            <SegmentedTabs
                options={SCHEDULE_AUDIENCES.map((option) => ({
                    value: option,
                    label: t(AUDIENCE_LABEL_KEYS[option]),
                }))}
                value={filter}
                onValueChange={onFilterChange}
                ariaLabel={t("schedules.filter.label")}
                variant="outlined"
                className="self-start sm:self-auto"
            />

            <Input
                type="search"
                value={search}
                maxLength={100}
                onChange={(event) => onSearchChange(event.target.value)}
                aria-label={t("schedules.search")}
                placeholder={t("schedules.search")}
                startIcon={<Search aria-hidden className="size-4" />}
                endIcon={
                    search ? (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            aria-label={t("schedules.clearSearch")}
                            className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                        >
                            <X aria-hidden className="size-4" />
                        </button>
                    ) : undefined
                }
                wrapperClassName="min-w-[180px] flex-1 sm:max-w-[260px]"
                className="h-10 rounded-[10px] border-gray-200 text-14"
            />
            <AppSelect
                value={membershipId || "all"}
                onValueChange={(value) =>
                    onMembershipChange(value === "all" ? "" : value)
                }
                options={memberOptions}
                ariaLabel={t("schedules.filter.members")}
                triggerClassName="h-10! min-w-32 rounded-[10px] border-gray-200 px-3"
            />
            <AppSelect
                value={teamId || "all"}
                onValueChange={(value) =>
                    onTeamChange(value === "all" ? "" : value)
                }
                options={teamOptions}
                ariaLabel={t("schedules.filter.teams")}
                triggerClassName="h-10! min-w-32 rounded-[10px] border-gray-200 px-3"
            />
            {search || membershipId || teamId ? (
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClearFilters}
                    className="h-10"
                >
                    {t("schedules.clearFilters")}
                </Button>
            ) : null}

            <Button
                variant="gradient"
                onClick={onNewSchedule}
                className="h-10 gap-2 rounded-8 px-4 font-readex text-[15px] leading-[1.3] font-medium"
            >
                <Plus aria-hidden className="size-6" />
                {t("schedules.newSchedule")}
            </Button>
        </div>
    );
}
