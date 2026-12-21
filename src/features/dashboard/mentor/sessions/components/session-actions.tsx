
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { SegmentedTabs } from "../../../shared/components/segmented-tabs";

const SESSIONS_FILTERS = ["thisWeek", "nextWeek", "past"] as const;

export type SessionsFilter = (typeof SESSIONS_FILTERS)[number];

interface SessionActionsProps {
    value?: SessionsFilter;
    onFilterChange?: (value: SessionsFilter) => void;
}

export default function SessionActions({
    value,
    onFilterChange,
}: SessionActionsProps) {
    const t = useTranslations("dashboardMentor.session");

    const [internalFilter, setInternalFilter] =
        useState<SessionsFilter>("thisWeek");

    const selectedFilter = value ?? internalFilter;

    const handleFilterChange = (nextFilter: SessionsFilter) => {
        if (value === undefined) {
            setInternalFilter(nextFilter);
        }

        onFilterChange?.(nextFilter);
    };

    return (
        <SegmentedTabs
            options={SESSIONS_FILTERS.map((option) => ({
                value: option,
                label: t(`filters.${option}`),
            }))}
            value={selectedFilter}
            onValueChange={handleFilterChange}
            ariaLabel={t("filters.label")}
            className="h-11 w-full sm:w-fit"
        />
    );
}
