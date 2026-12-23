"use client";

import { useState, type FormEvent } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Plus,
    RefreshCw,
    Trash2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";

import { useScheduleExceptions } from "../hooks/use-schedule-exceptions";
import type {
    ScheduleExceptionFilters,
    ScheduleExceptionResource,
} from "../types";
import { getScheduleErrorMessage } from "../utils/schedules";
import { CreateScheduleExceptionDialog } from "./create-schedule-exception-dialog";
import { DeleteScheduleExceptionDialog } from "./delete-schedule-exception-dialog";

interface ScheduleExceptionsPanelProps {
    organizationId: string;
    memberOptions: AppSelectOption[];
    membersLoading: boolean;
    membersError: boolean;
}

export function ScheduleExceptionsPanel({
    organizationId,
    memberOptions,
    membersLoading,
    membersError,
}: ScheduleExceptionsPanelProps) {
    const t = useTranslations("dashboard.schedules");
    const tFeedback = useTranslations("dashboard.schedules.feedback");
    const locale = useLocale();
    const isRtl = locale === "ar";
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [membershipId, setMembershipId] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [deletingException, setDeletingException] =
        useState<ScheduleExceptionResource | null>(null);
    const [filters, setFilters] = useState<ScheduleExceptionFilters>({
        page: 1,
    });
    const query = useScheduleExceptions(organizationId, filters);
    const isInvalidRange = Boolean(from && to && from > to);
    const meta = query.data?.meta;

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isInvalidRange) return;

        setFilters({
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
            ...(membershipId ? { membershipId } : {}),
            page: 1,
        });
    };

    const clearFilters = () => {
        setFrom("");
        setTo("");
        setMembershipId("");
        setFilters({ page: 1 });
    };

    const errorMessage = query.isError
        ? getScheduleErrorMessage(
              query.error,
              tFeedback,
              "exceptionsLoadFailed",
          )
        : null;

    return (
        <section className="grid gap-4 rounded-[14px] border border-border bg-card p-4 sm:p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-base font-semibold text-foreground">
                        {t("exceptions.title")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {t("exceptions.subtitle")}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="gradient"
                    onClick={() => setCreateOpen(true)}
                >
                    <Plus aria-hidden className="size-4" />
                    {t("exceptions.create")}
                </Button>
            </header>

            <form
                className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1fr)_auto_auto]"
                onSubmit={applyFilters}
            >
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("exceptions.from")}</span>
                    <Input
                        type="date"
                        value={from}
                        max={to || undefined}
                        onChange={(event) => setFrom(event.target.value)}
                        aria-invalid={isInvalidRange || undefined}
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("exceptions.to")}</span>
                    <Input
                        type="date"
                        value={to}
                        min={from || undefined}
                        onChange={(event) => setTo(event.target.value)}
                        aria-invalid={isInvalidRange || undefined}
                    />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-foreground">
                    <span>{t("exceptions.member")}</span>
                    <AppSelect
                        value={membershipId || "all"}
                        onValueChange={(value) =>
                            setMembershipId(value === "all" ? "" : value)
                        }
                        options={memberOptions}
                        ariaLabel={t("exceptions.member")}
                        disabled={membersLoading || membersError}
                        triggerClassName="h-10 w-full rounded-lg"
                    />
                </label>
                <Button
                    type="submit"
                    variant="gradient"
                    disabled={isInvalidRange}
                >
                    {t("exceptions.apply")}
                </Button>
                {from || to || membershipId ? (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={clearFilters}
                    >
                        {t("exceptions.clear")}
                    </Button>
                ) : null}
            </form>

            {isInvalidRange ? (
                <p role="alert" className="text-sm text-destructive">
                    {t("exceptions.invalidRange")}
                </p>
            ) : null}
            {membersError ? (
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
                <div className="grid gap-3" aria-label={t("exceptions.loading")}>
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                    <div className="h-16 animate-pulse rounded-lg bg-muted" />
                </div>
            ) : query.isError && !query.data ? null : query.data?.items.length ? (
                <ul className="divide-y divide-border rounded-lg border border-border">
                    {query.data.items.map((exception) => (
                        <li
                            key={exception.id}
                            className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
                        >
                            <div className="grid min-w-0 gap-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                                        {t(`exceptions.kinds.${exception.kind}`)}
                                    </span>
                                    <span className="truncate text-sm font-semibold text-foreground">
                                        {exception.membership?.user.name ||
                                            t("exceptions.allMembers")}
                                    </span>
                                </div>
                                {exception.reason ? (
                                    <p className="break-words text-sm text-muted-foreground">
                                        {exception.reason}
                                    </p>
                                ) : null}
                            </div>
                            <p
                                dir="ltr"
                                className="text-start text-sm text-muted-foreground"
                            >
                                <time dateTime={exception.startsOn}>
                                    {exception.startsOn}
                                </time>
                                {exception.endsOn !== exception.startsOn
                                    ? ` – ${exception.endsOn}`
                                    : ""}
                            </p>
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                aria-label={t("exceptions.deleteItem", {
                                    kind: t(
                                        `exceptions.kinds.${exception.kind}`,
                                    ),
                                })}
                                onClick={() =>
                                    setDeletingException(exception)
                                }
                            >
                                <Trash2 aria-hidden className="size-4" />
                                {t("exceptions.delete")}
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : query.data ? (
                <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    {t("exceptions.empty")}
                </div>
            ) : null}

            {meta && meta.total > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <p className="text-xs text-muted-foreground">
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
                            disabled={meta.currentPage <= 1 || query.isFetching}
                            onClick={() =>
                                setFilters((current) => ({
                                    ...current,
                                    page: Math.max(1, current.page - 1),
                                }))
                            }
                        >
                            {isRtl ? (
                                <ChevronRight
                                    aria-hidden
                                    className="size-4"
                                />
                            ) : (
                                <ChevronLeft aria-hidden className="size-4" />
                            )}
                            {t("pagination.previous")}
                        </Button>
                        <span className="text-xs text-muted-foreground">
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
                                query.isFetching
                            }
                            onClick={() =>
                                setFilters((current) => ({
                                    ...current,
                                    page: current.page + 1,
                                }))
                            }
                        >
                            {t("pagination.next")}
                            {isRtl ? (
                                <ChevronLeft aria-hidden className="size-4" />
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

            {createOpen ? (
                <CreateScheduleExceptionDialog
                    organizationId={organizationId}
                    memberOptions={memberOptions}
                    membersLoading={membersLoading}
                    membersError={membersError}
                    onClose={() => setCreateOpen(false)}
                />
            ) : null}
            {deletingException ? (
                <DeleteScheduleExceptionDialog
                    organizationId={organizationId}
                    exception={deletingException}
                    onClose={() => setDeletingException(null)}
                />
            ) : null}
        </section>
    );
}
