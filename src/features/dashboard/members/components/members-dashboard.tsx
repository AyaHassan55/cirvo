"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useMemberTeams } from "../hooks/use-member-teams";
import { useMembers } from "../hooks/use-members";
import type {
    Member,
    MemberFilter,
    MembersQueryParams,
} from "../types";
import {
    getMembersErrorMessage,
    getUniqueMemberTeams,
    MEMBER_FILTER_TO_PARAMS,
} from "../utils/members";
import type { AppSelectOption } from "../../shared/components/app-select";
import { MembersControls } from "./members-controls";
import { MembersTable } from "./members-table";
import { MentorshipSection } from "./mentorship-section";

const SEARCH_DEBOUNCE_MS = 350;
const EMPTY_MEMBERS: Member[] = [];

export function MembersDashboard() {
    const t = useTranslations("dashboard");
    const tFeedback = useTranslations("dashboard.members.feedback");
    const locale = useLocale();
    const isRtl = locale === "ar";

    const [filter, setFilter] = useState<MemberFilter>("all");
    const [status, setStatus] = useState<"all" | "active" | "invited" | "suspended" | "deactivated">("all");
    const [teamId, setTeamId] = useState("all");
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const queryParams = useMemo<MembersQueryParams>(
        () => ({
            ...MEMBER_FILTER_TO_PARAMS[filter],
            ...(status !== "all" ? { status } : {}),
            ...(teamId !== "all" ? { teamId } : {}),
            ...(debouncedSearch ? { search: debouncedSearch } : {}),
            page,
        }),
        [filter, status, teamId, debouncedSearch, page],
    );

    const {
        data,
        error,
        isError,
        isFetching,
        isPending,
        refetch,
    } = useMembers(queryParams);
    const teamsQuery = useMemberTeams();

    const members = data?.items ?? EMPTY_MEMBERS;
    const meta = data?.meta;

    const teamOptions = useMemo<AppSelectOption[]>(() => {
        const teams =
            teamsQuery.data ??
            getUniqueMemberTeams(data?.items ?? EMPTY_MEMBERS);
        const options: AppSelectOption[] = [
            {
                value: "all",
                label: t("members.filters.allTeams"),
            },
        ];

        for (const team of teams) {
            options.push({ value: team.id, label: team.name });
        }

        return options;
    }, [data?.items, t, teamsQuery.data]);

    const errorMessage = isError
        ? getMembersErrorMessage(error, tFeedback, "loadFailed")
        : null;

    const handleFilterChange = (nextFilter: MemberFilter) => {
        setFilter(nextFilter);
        setPage(1);
    };

    const handleTeamChange = (nextTeamId: string) => {
        setTeamId(nextTeamId);
        setPage(1);
    };

    const handleStatusChange = (
        nextStatus: "all" | "active" | "invited" | "suspended" | "deactivated",
    ) => {
        setStatus(nextStatus);
        setPage(1);
    };

    const handleSearchChange = (nextSearch: string) => {
        setSearchInput(nextSearch);
        setPage(1);
    };

    const handleRetry = () => {
        void refetch();
    };

    const canGoPrevious = (meta?.currentPage ?? 1) > 1;
    const canGoNext =
        Boolean(meta) && (meta?.currentPage ?? 1) < (meta?.lastPage ?? 1);

    return (
        <section
            aria-busy={isFetching || isPending}
            className="flex min-w-0 flex-col gap-3.5 rounded-[14px] border border-dashboard-members-border bg-card p-5"
        >
            <MembersControls
                filter={filter}
                status={status}
                teamId={teamId}
                search={searchInput}
                teamOptions={teamOptions}
                onFilterChange={handleFilterChange}
                onTeamChange={handleTeamChange}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusChange}
            />

            {isError && !data ? (
                <div
                    role="alert"
                    className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-[10px] bg-[#f7f9fe] px-4 py-8 text-center dark:bg-muted/40"
                >
                    <p className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                        {t("members.errorTitle")}
                    </p>
                    <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                        {errorMessage}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleRetry}
                        isLoading={isFetching}
                        loadingText={tFeedback("retrying")}
                        className="gap-2"
                    >
                        <RefreshCw aria-hidden className="size-4" />
                        {tFeedback("retry")}
                    </Button>
                </div>
            ) : (
                <>
                    {isError && data ? (
                        <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-destructive/30 bg-destructive/10 px-4 py-3"
                        >
                            <p className="font-inter text-14 leading-5 text-destructive">
                                {errorMessage}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleRetry}
                                isLoading={isFetching}
                                loadingText={tFeedback("retrying")}
                            >
                                {tFeedback("retry")}
                            </Button>
                        </div>
                    ) : null}

                    <div
                        className={
                            isFetching && !isPending
                                ? "opacity-60 transition-opacity"
                                : undefined
                        }
                    >
                        <MembersTable
                            members={members}
                            loading={isPending}
                            emptyMessage={t("members.tableEmpty")}
                        />
                    </div>

                    {meta && meta.total > 0 ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashboard-members-border pt-3.5">
                            <p className="font-inter text-12 leading-4 text-gray-400">
                                {t("members.pagination.summary", {
                                    from: meta.from ?? 0,
                                    to: meta.to ?? 0,
                                    total: meta.total,
                                })}
                            </p>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        !canGoPrevious || isFetching
                                    }
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1),
                                        )
                                    }
                                    className="gap-1"
                                >
                                    {isRtl ? (
                                        <ChevronRight
                                            aria-hidden
                                            className="size-4"
                                        />
                                    ) : (
                                        <ChevronLeft
                                            aria-hidden
                                            className="size-4"
                                        />
                                    )}
                                    {t("members.pagination.previous")}
                                </Button>

                                <span className="px-1 font-inter text-12 leading-4 text-gray-400">
                                    {t("members.pagination.page", {
                                        current: meta.currentPage,
                                        total: meta.lastPage,
                                    })}
                                </span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={!canGoNext || isFetching}
                                    onClick={() =>
                                        setPage((current) => current + 1)
                                    }
                                    className="gap-1"
                                >
                                    {t("members.pagination.next")}
                                    {isRtl ? (
                                        <ChevronLeft
                                            aria-hidden
                                            className="size-4"
                                        />
                                    ) : (
                                        <ChevronRight
                                            aria-hidden
                                            className="size-4"
                                        />
                                    )}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </>
            )}
            <MentorshipSection />
        </section>
    );
}
