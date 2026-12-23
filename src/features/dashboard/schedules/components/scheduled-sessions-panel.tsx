"use client";

import { useState, type FormEvent } from "react";
import { RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";
import { cn } from "@/lib/utils";

import { formatScheduledSessionTimeRange } from "../data/schedules-data";
import { useScheduledSessions } from "../hooks/use-scheduled-sessions";
import type {
    ScheduledSessionFilters,
    ScheduledSessionResource,
    ScheduledSessionState,
} from "../types";
import { getScheduleErrorMessage } from "../utils/schedules";
import { ScheduledSessionDetailsDialog } from "./scheduled-session-details-dialog";

interface ScheduledSessionsPanelProps {
    organizationId: string;
    memberOptions: AppSelectOption[];
    teamOptions: AppSelectOption[];
    membersLoading: boolean;
    membersError: boolean;
    teamsLoading: boolean;
    teamsError: boolean;
}

function toLocalDateInputValue(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function getDefaultDateRange(): Pick<ScheduledSessionFilters, "from" | "to"> {
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - ((from.getDay() + 1) % 7));
    const to = new Date(from);
    to.setDate(to.getDate() + 6);
    return {
        from: toLocalDateInputValue(from),
        to: toLocalDateInputValue(to),
    };
}

export function ScheduledSessionsPanel({
    organizationId,
    memberOptions,
    teamOptions,
    membersLoading,
    membersError,
    teamsLoading,
    teamsError,
}: ScheduledSessionsPanelProps) {
    const t = useTranslations("dashboard.schedules");
    const tFeedback = useTranslations("dashboard.schedules.feedback");
    const locale = useLocale();
    const [defaultRange] = useState(getDefaultDateRange);
    const [from, setFrom] = useState(defaultRange.from);
    const [to, setTo] = useState(defaultRange.to);
    const [membershipId, setMembershipId] = useState("");
    const [teamId, setTeamId] = useState("");
    const [state, setState] = useState<ScheduledSessionState | "all">("all");
    const [filters, setFilters] =
        useState<ScheduledSessionFilters>(defaultRange);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
        null,
    );
    const query = useScheduledSessions(organizationId, filters);
    const isInvalidRange = from > to;

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isInvalidRange) return;
        setFilters({
            from,
            to,
            ...(membershipId ? { membershipId } : {}),
            ...(teamId ? { teamId } : {}),
            ...(state !== "all" ? { state } : {}),
        });
    };

    const clearFilters = () => {
        const range = getDefaultDateRange();
        setFrom(range.from);
        setTo(range.to);
        setMembershipId("");
        setTeamId("");
        setState("all");
        setFilters(range);
    };

    const stateOptions = [
        { value: "all", label: t("sessions.stateFilter.all") },
        { value: "scheduled", label: t("sessions.states.scheduled") },
        { value: "excused", label: t("sessions.states.excused") },
        { value: "cancelled", label: t("sessions.states.cancelled") },
    ];
    const errorMessage = query.isError
        ? getScheduleErrorMessage(query.error, tFeedback, "sessionLoadFailed")
        : null;

    return (
        <section className="grid gap-4 rounded-[14px] border border-border bg-card p-4 sm:p-5">
            <header className="grid gap-1">
                <h2 className="text-base font-semibold text-foreground">
                    {t("sessions.title")}
                </h2>
                <p className="text-sm text-muted-foreground">
                    {t("sessions.subtitle")}
                </p>
            </header>

            <form
                className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(2,minmax(0,1fr))_repeat(3,minmax(10rem,1fr))_auto_auto]"
                onSubmit={applyFilters}
            >
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("sessions.from")}</span>
                    <Input
                        type="date"
                        required
                        value={from}
                        max={to}
                        onChange={(event) => setFrom(event.target.value)}
                        aria-invalid={isInvalidRange || undefined}
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("sessions.to")}</span>
                    <Input
                        type="date"
                        required
                        value={to}
                        min={from}
                        onChange={(event) => setTo(event.target.value)}
                        aria-invalid={isInvalidRange || undefined}
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("sessions.member")}</span>
                    <AppSelect
                        value={membershipId || "all"}
                        onValueChange={(value) =>
                            setMembershipId(value === "all" ? "" : value)
                        }
                        options={memberOptions}
                        ariaLabel={t("sessions.member")}
                        disabled={membersLoading || membersError}
                        triggerClassName="h-10 w-full rounded-lg"
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("sessions.team")}</span>
                    <AppSelect
                        value={teamId || "all"}
                        onValueChange={(value) =>
                            setTeamId(value === "all" ? "" : value)
                        }
                        options={teamOptions}
                        ariaLabel={t("sessions.team")}
                        disabled={teamsLoading || teamsError}
                        triggerClassName="h-10 w-full rounded-lg"
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("sessions.stateFilter.label")}</span>
                    <AppSelect
                        value={state}
                        onValueChange={(value) => {
                            if (
                                value === "all" ||
                                value === "scheduled" ||
                                value === "excused" ||
                                value === "cancelled"
                            ) {
                                setState(value);
                            }
                        }}
                        options={stateOptions}
                        ariaLabel={t("sessions.stateFilter.label")}
                        triggerClassName="h-10 w-full rounded-lg"
                    />
                </label>
                <Button
                    type="submit"
                    variant="gradient"
                    disabled={isInvalidRange}
                >
                    {t("sessions.apply")}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                >
                    {t("sessions.clear")}
                </Button>
            </form>

            {isInvalidRange ? (
                <p role="alert" className="text-sm text-destructive">
                    {t("sessions.invalidRange")}
                </p>
            ) : null}
            {membersError || teamsError ? (
                <p role="alert" className="text-sm text-destructive">
                    {t("feedback.assignmentsFailed")}
                </p>
            ) : null}

            {query.isError ? (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3"
                >
                    <p className="text-sm text-destructive">{errorMessage}</p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void query.refetch()}
                        isLoading={query.isFetching}
                    >
                        <RefreshCw aria-hidden className="size-4" />
                        {t("retry")}
                    </Button>
                </div>
            ) : null}

            {query.isPending ? (
                <div
                    role="status"
                    aria-label={t("sessions.loading")}
                    className="grid gap-3"
                >
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                </div>
            ) : query.isError && !query.data ? null : query.data?.items.length ? (
                <div className="grid gap-3">
                    {query.data.items.map((session: ScheduledSessionResource) => (
                        <article
                            key={session.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background p-4"
                        >
                            <div className="grid min-w-0 gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="truncate text-sm font-semibold text-foreground">
                                        {session.membership?.user.name ??
                                            t("sessions.noMember")}
                                    </h3>
                                    <span
                                        className={cn(
                                            "rounded-full px-2.5 py-1 text-xs font-medium",
                                            session.state === "scheduled" &&
                                                "bg-primary/10 text-primary",
                                            session.state === "excused" &&
                                                "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                                            session.state === "cancelled" &&
                                                "bg-muted text-muted-foreground",
                                        )}
                                    >
                                        {t(`sessions.states.${session.state}`)}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    <time dateTime={session.localDate}>
                                        {session.localDate}
                                    </time>
                                    {" · "}
                                    {formatScheduledSessionTimeRange(
                                        session,
                                        locale,
                                    )}
                                    {session.timezone
                                        ? ` · ${session.timezone}`
                                        : ""}
                                </p>
                                {session.room?.name ? (
                                    <p className="text-sm text-muted-foreground">
                                        {t("sessions.room")}: {session.room.name}
                                    </p>
                                ) : null}
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    setSelectedSessionId(session.id)
                                }
                            >
                                {t("sessions.details")}
                            </Button>
                        </article>
                    ))}
                </div>
            ) : query.data ? (
                <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    {t("sessions.empty")}
                </div>
            ) : null}

            {selectedSessionId ? (
                <ScheduledSessionDetailsDialog
                    organizationId={organizationId}
                    sessionId={selectedSessionId}
                    onClose={() => setSelectedSessionId(null)}
                />
            ) : null}
        </section>
    );
}
