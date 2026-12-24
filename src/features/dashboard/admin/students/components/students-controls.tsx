"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";
import { STUDENT_FILTERS } from "../data/students-data";
import type { StudentFilter } from "../types";

interface StudentsControlsProps {
    filter: StudentFilter;
    search: string;
    onFilterChange: (filter: StudentFilter) => void;
    onSearchChange: (search: string) => void;
}

export function StudentsControls({
    filter,
    search,
    onFilterChange,
    onSearchChange,
}: StudentsControlsProps) {
    const t = useTranslations("dashboardAdminStudent");
    const tDashboard = useTranslations("dashboard");

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs
                options={STUDENT_FILTERS.map((option) => ({
                    value: option,
                    label:
                        option === "all"
                            ? t("filters.all")
                            : tDashboard(`filter.${option}`),
                }))}
                value={filter}
                onValueChange={onFilterChange}
                ariaLabel={t("filters.label")}
                className="h-11"
            />

            <div className="relative">
                <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-dashboard-muted-blue"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    aria-label={t("searchPlaceholder")}
                    className="h-10 w-full rounded-[10px] border border-dashboard-students-border bg-dashboard-students-surface pr-9 pl-3 font-inter text-14 leading-5 text-gray-950 placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:w-55"
                />
            </div>
        </div>
    );
}
