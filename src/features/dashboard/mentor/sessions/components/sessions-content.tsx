
"use client";

import { useMemo, useState } from "react";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import SessionActions, {
    type SessionsFilter,
} from "./session-actions";

import { SessionsList } from "./sessions-list";
import { MOCK_MENTOR_SESSIONS } from "../data/session-data";

interface SessionsContentProps {
    title: string;
    description: string;
}

function getStartOfWeek(date: Date) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);

    const day = result.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    result.setDate(result.getDate() + difference);

    return result;
}

function parseSessionDate(date: string) {
    return new Date(`${date}T00:00:00`);
}

export function SessionsContent({
    title,
    description,
}: SessionsContentProps) {
    const [filter, setFilter] =
        useState<SessionsFilter>("thisWeek");

    const filteredSessions = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const weekStart = getStartOfWeek(today);

        const nextWeekStart = new Date(weekStart);
        nextWeekStart.setDate(nextWeekStart.getDate() + 7);

        const weekAfterNextStart = new Date(nextWeekStart);
        weekAfterNextStart.setDate(weekAfterNextStart.getDate() + 7);

        return MOCK_MENTOR_SESSIONS
            .filter((session) => {
                const sessionDate = parseSessionDate(session.date);

                switch (filter) {
                    case "thisWeek":
                        return (
                            sessionDate >= weekStart &&
                            sessionDate < nextWeekStart
                        );

                    case "nextWeek":
                        return (
                            sessionDate >= nextWeekStart &&
                            sessionDate < weekAfterNextStart
                        );

                    case "past":
                        return sessionDate < weekStart;

                    default:
                        return false;
                }
            })
            .sort((a, b) =>
                filter === "past"
                    ? b.date.localeCompare(a.date)
                    : a.date.localeCompare(b.date)
            );
    }, [filter]);

    return (
        <div className="space-y-6">
            <DashboardPageHeader
                title={title}
                description={description}
                actions={
                    <SessionActions
                        value={filter}
                        onFilterChange={setFilter}
                    />
                }
            />

            <SessionsList sessions={filteredSessions} />
        </div>
    );
}
