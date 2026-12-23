"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";

import { MEMBER_FILTERS, type MemberFilter } from "../types";
import {
    AppSelect,
    type AppSelectOption,
} from "../../shared/components/app-select";
import { SegmentedTabs } from "../../shared/components/segmented-tabs";

const FILTER_LABEL_KEYS: Record<MemberFilter, string> = {
    all: "members.filters.all",
    mentors: "members.filters.mentors",
    students: "members.filters.students",
    pendingInvites: "members.filters.pendingInvites",
};

interface MembersControlsProps {
    filter: MemberFilter;
    status: "all" | "active" | "invited" | "suspended" | "deactivated";
    teamId: string;
    search: string;
    teamOptions: AppSelectOption[];
    onFilterChange: (filter: MemberFilter) => void;
    onTeamChange: (teamId: string) => void;
    onSearchChange: (search: string) => void;
    onStatusChange: (status: "all" | "active" | "invited" | "suspended" | "deactivated") => void;
}

export function MembersControls({
    filter,
    status,
    teamId,
    search,
    teamOptions,
    onFilterChange,
    onTeamChange,
    onSearchChange,
    onStatusChange,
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

            <AppSelect
                value={teamId}
                onValueChange={onTeamChange}
                options={teamOptions}
                ariaLabel={t("filter.label")}
                triggerClassName="h-11! min-w-29 rounded-[10px] border-gray-200 px-3 font-inter text-14 font-medium leading-5 text-gray-950"
            />

            <AppSelect
                value={status}
                onValueChange={(value) =>
                    onStatusChange(value as "all" | "active" | "invited" | "suspended" | "deactivated")
                }
                options={[
                    { value: "all", label: t("members.filters.allStatus") },
                    { value: "active", label: t("members.status.active") },
                    { value: "invited", label: t("members.status.invited") },
                    { value: "suspended", label: t("members.status.suspended") },
                    { value: "deactivated", label: t("members.status.deactivated") },
                ]}
                ariaLabel={t("members.filters.statusLabel")}
                triggerClassName="h-11! min-w-32 rounded-[10px] border-gray-200 px-3"
            />

            <Input
                id="members-search"
                type="search"
                value={search}
                maxLength={100}
                onChange={(event) => onSearchChange(event.target.value)}
                aria-label={t("members.filters.searchLabel")}
                placeholder={t("members.filters.searchPlaceholder")}
                startIcon={
                    <Search aria-hidden className="size-4.5" />
                }
                endIcon={
                    search ? (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            aria-label={t("members.filters.clearSearch")}
                            className="grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                        >
                            <X aria-hidden className="size-4" />
                        </button>
                    ) : undefined
                }
                wrapperClassName="min-w-[200px] flex-1 sm:max-w-[280px]"
                className="h-11 rounded-[10px] border-gray-200 font-inter text-14 leading-5 text-gray-950 [&::-webkit-search-cancel-button]:hidden"
            />
        </div>
    );
}
