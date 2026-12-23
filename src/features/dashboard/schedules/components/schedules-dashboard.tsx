"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useMembers } from "@/features/dashboard/members/hooks/use-members";
import { useMemberTeams } from "@/features/dashboard/members/hooks/use-member-teams";
import type { AppSelectOption } from "@/features/dashboard/shared/components/app-select";
import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";

import { getCurrentWeekStart, getScheduleEvents } from "../data/schedules-data";
import { useSchedules } from "../hooks/use-schedules";
import type { ScheduleAudienceFilter, ScheduleResource } from "../types";
import { getScheduleErrorMessage } from "../utils/schedules";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { NewScheduleDialog } from "./new-schedule-dialog";
import { ScheduleDetailsDialog } from "./schedule-details-dialog";
import { ScheduleExceptionsPanel } from "./schedule-exceptions-panel";
import { SchedulesSkeleton } from "./schedules-skeleton";
import { ScheduledSessionsPanel } from "./scheduled-sessions-panel";
import { SchedulesControls } from "./schedules-controls";
import { WeekGrid } from "./week-grid";

const EMPTY_SCHEDULES: ScheduleResource[] = [];

interface SchedulesDashboardProps {
    organizationId: string | null;
    organizationTimezone: string | null;
}

export function SchedulesDashboard({
    organizationId,
    organizationTimezone,
}: SchedulesDashboardProps) {
    const t = useTranslations("dashboard.schedules");
    const tFeedback = useTranslations("dashboard.schedules.feedback");
    const locale = useLocale();
    const isRtl = locale === "ar";
    const [audience, setAudience] = useState<ScheduleAudienceFilter>("all");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [detailId, setDetailId] = useState<string | null>(null);
    const [editingSchedule, setEditingSchedule] =
        useState<ScheduleResource | null>(null);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [membershipId, setMembershipId] = useState("");
    const [teamId, setTeamId] = useState("");
    const [page, setPage] = useState(1);
    const [activityView, setActivityView] =
        useState<"exceptions" | "sessions">("exceptions");
    const [weekStart] = useState(getCurrentWeekStart);

    useEffect(() => {
        const timer = window.setTimeout(
            () => setDebouncedSearch(search.trim()),
            350,
        );
        return () => window.clearTimeout(timer);
    }, [search]);

    const schedulesQuery = useSchedules(organizationId ?? "", {
        ...(membershipId ? { membershipId } : {}),
        ...(teamId ? { teamId } : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        page,
    });
    const membersQuery = useMembers({ page: 1 });
    const teamsQuery = useMemberTeams();
    const schedules = schedulesQuery.data?.items ?? EMPTY_SCHEDULES;
    const visibleSchedules = useMemo(
        () =>
            schedules.filter((schedule) => {
                if (audience === "all" || !schedule.membership) return true;
                return schedule.membership.role ===
                    (audience === "mentors" ? "mentor" : "student");
            }),
        [audience, schedules],
    );
    const events = useMemo(
        () => getScheduleEvents(visibleSchedules, weekStart),
        [visibleSchedules, weekStart],
    );
    const membersOptions = useMemo<AppSelectOption[]>(
        () => [
            { value: "all", label: t("filter.allMembers") },
            ...(membersQuery.data?.items ?? []).map((member) => ({
                value: member.id,
                label: member.user.name || member.user.phone || member.id,
            })),
        ],
        [membersQuery.data?.items, t],
    );
    const teamsOptions = useMemo<AppSelectOption[]>(
        () => [
            { value: "all", label: t("filter.allTeams") },
            ...(teamsQuery.data ?? []).map((team) => ({
                value: team.id,
                label: team.name,
            })),
        ],
        [teamsQuery.data, t],
    );

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };
    const clearFilters = () => {
        setSearch("");
        setDebouncedSearch("");
        setMembershipId("");
        setTeamId("");
        setPage(1);
    };
    const handleDetailEdit = (schedule: ScheduleResource) => {
        setDetailId(null);
        setEditingSchedule(schedule);
    };

    if (!organizationId) {
        return (
            <p role="alert" className="rounded-[14px] border border-destructive/30 bg-card p-5 text-14 text-destructive">
                {tFeedback("noOrganization")}
            </p>
        );
    }

    const errorMessage = schedulesQuery.isError
        ? getScheduleErrorMessage(
              schedulesQuery.error,
              tFeedback,
              "loadFailed",
          )
        : null;
    const weekDates = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + index);
        return date;
    });
    const todayIndex = weekDates.findIndex(
        (date) => date.toDateString() === new Date().toDateString(),
    );
    const meta = schedulesQuery.data?.meta;

    return (
        <section className="grid gap-4">
            <SchedulesControls
                filter={audience}
                search={search}
                membershipId={membershipId}
                teamId={teamId}
                memberOptions={membersOptions}
                teamOptions={teamsOptions}
                onFilterChange={setAudience}
                onSearchChange={handleSearchChange}
                onMembershipChange={(value) => {
                    setMembershipId(value);
                    setPage(1);
                }}
                onTeamChange={(value) => {
                    setTeamId(value);
                    setPage(1);
                }}
                onClearFilters={clearFilters}
                onNewSchedule={() => setDialogOpen(true)}
            />

            {schedulesQuery.isError ? (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-destructive/30 bg-destructive/10 px-4 py-3"
                >
                    <p className="font-inter text-14 text-destructive">
                        {errorMessage}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void schedulesQuery.refetch()}
                        isLoading={schedulesQuery.isFetching}
                    >
                        <RefreshCw aria-hidden className="size-4" />
                        {t("retry")}
                    </Button>
                </div>
            ) : null}

            {schedulesQuery.isPending ? (
                <SchedulesSkeleton label={t("loading")} />
            ) : schedulesQuery.isError && !schedulesQuery.data ? null : (
                <>
                    <WeekGrid
                        events={events}
                        holidays={[]}
                        weekStart={weekStart}
                        todayIndex={todayIndex >= 0 ? todayIndex : undefined}
                        onSelectSchedule={setDetailId}
                    />

                    {visibleSchedules.length === 0 ? (
                        <div className="rounded-[14px] border border-dashboard-members-border bg-card px-4 py-10 text-center font-inter text-14 text-gray-400">
                            {t("empty")}
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {visibleSchedules.map((schedule) => (
                                <article
                                    key={schedule.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-gray-200 bg-card p-4"
                                >
                                    <div className="min-w-0">
                                        <h2 className="truncate font-inter text-16 font-semibold text-gray-950">
                                            {schedule.name}
                                        </h2>
                                        <p className="mt-1 font-inter text-14 text-gray-400">
                                            {schedule.kind === "weekly"
                                                ? t("kind.weekly")
                                                : t("kind.oneOff")}
                                            {" · "}
                                            {schedule.membership?.user.name ??
                                                schedule.team?.name ??
                                                t("assignment.unassigned")}
                                            {" · "}
                                            {schedule.startsOn}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setDetailId(schedule.id)
                                            }
                                        >
                                            {t("detail.open")}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setEditingSchedule(schedule)
                                            }
                                        >
                                            {t("edit.open")}
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {meta && meta.total > 0 ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-3">
                            <p className="text-12 text-gray-400">
                                {t("pagination.summary", {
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
                                    disabled={meta.currentPage <= 1 || schedulesQuery.isFetching}
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1),
                                        )
                                    }
                                >
                                    {isRtl ? (
                                        <ChevronRight aria-hidden className="size-4" />
                                    ) : (
                                        <ChevronLeft aria-hidden className="size-4" />
                                    )}
                                    {t("pagination.previous")}
                                </Button>
                                <span className="text-12 text-gray-400">
                                    {t("pagination.page", {
                                        current: meta.currentPage,
                                        total: meta.lastPage,
                                    })}
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        meta.currentPage >= meta.lastPage ||
                                        schedulesQuery.isFetching
                                    }
                                    onClick={() =>
                                        setPage((current) => current + 1)
                                    }
                                >
                                    {t("pagination.next")}
                                    {isRtl ? (
                                        <ChevronLeft aria-hidden className="size-4" />
                                    ) : (
                                        <ChevronRight aria-hidden className="size-4" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </>
            )}

            <section className="overflow-hidden rounded-[14px] border border-gray-200 bg-card">
                <header className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="grid gap-1">
                        <h2 className="text-base font-semibold text-foreground">
                            {t("activity.title")}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t("activity.subtitle")}
                        </p>
                    </div>
                    <SegmentedTabs
                        options={[
                            {
                                value: "exceptions",
                                label: t("exceptions.title"),
                            },
                            {
                                value: "sessions",
                                label: t("sessions.title"),
                            },
                        ]}
                        value={activityView}
                        onValueChange={setActivityView}
                        ariaLabel={t("activity.views")}
                        className="w-full sm:w-fit"
                        itemClassName="flex-1 sm:flex-none"
                    />
                </header>
                <div className="p-4 sm:p-5">
                    <div
                        className={
                            activityView === "exceptions" ? "block" : "hidden"
                        }
                    >
                        <ScheduleExceptionsPanel
                            organizationId={organizationId}
                            memberOptions={membersOptions}
                            membersLoading={membersQuery.isPending}
                            membersError={membersQuery.isError}
                        />
                    </div>
                    <div
                        className={
                            activityView === "sessions" ? "block" : "hidden"
                        }
                    >
                        <ScheduledSessionsPanel
                            organizationId={organizationId}
                            memberOptions={membersOptions}
                            teamOptions={teamsOptions}
                            membersLoading={membersQuery.isPending}
                            membersError={membersQuery.isError}
                            teamsLoading={teamsQuery.isPending}
                            teamsError={teamsQuery.isError}
                        />
                    </div>
                </div>
            </section>

            {dialogOpen ? (
                <NewScheduleDialog
                    organizationId={organizationId}
                    organizationTimezone={organizationTimezone}
                    onClose={() => setDialogOpen(false)}
                />
            ) : null}
            {detailId ? (
                <ScheduleDetailsDialog
                    organizationId={organizationId}
                    scheduleId={detailId}
                    onClose={() => setDetailId(null)}
                    onEdit={handleDetailEdit}
                />
            ) : null}
            {editingSchedule ? (
                <EditScheduleDialog
                    organizationId={organizationId}
                    schedule={editingSchedule}
                    onClose={() => setEditingSchedule(null)}
                />
            ) : null}
        </section>
    );
}
