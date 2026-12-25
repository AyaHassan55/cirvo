"use client";

import { useState } from "react";
import {
    ChevronRight,
    Filter,
    RotateCcw,
    SlidersHorizontal,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

import { useAuditLogs } from "../hooks/use-audit-logs";
import {
    AUDIT_ACTION_MAX_LENGTH,
    AUDIT_ID_MAX_LENGTH,
    AUDIT_TARGET_TYPE_MAX_LENGTH,
    auditLogFiltersSchema,
} from "../schemas/audit-log.schema";
import type {
    AuditLogEntry,
    AuditLogFilters,
} from "../types/audit-log.types";
import {
    formatAuditLogFieldValue,
    formatAuditLogTimestamp,
    getAuditLogsErrorMessage,
} from "../utils/audit-logs";

interface AuditLogsDashboardProps {
    organizationId: string | null;
    isAdmin: boolean;
}

interface FilterDraft {
    action: string;
    targetType: string;
    targetId: string;
    actorUserId: string;
    from: string;
    to: string;
}

const EMPTY_DRAFT: FilterDraft = {
    action: "",
    targetType: "",
    targetId: "",
    actorUserId: "",
    from: "",
    to: "",
};

const FIELD_MAX_LENGTH: Record<string, number> = {
    action: AUDIT_ACTION_MAX_LENGTH,
    targetType: AUDIT_TARGET_TYPE_MAX_LENGTH,
    targetId: AUDIT_ID_MAX_LENGTH,
    actorUserId: AUDIT_ID_MAX_LENGTH,
};

const FILTER_FIELDS: { key: keyof FilterDraft; labelKey: string }[] = [
    { key: "action", labelKey: "action" },
    { key: "targetType", labelKey: "targetType" },
    { key: "targetId", labelKey: "targetId" },
    { key: "actorUserId", labelKey: "actorUserId" },
    { key: "from", labelKey: "from" },
    { key: "to", labelKey: "to" },
];

function getEntryKey(entry: AuditLogEntry, index: number): string {
    if (entry.id) return entry.id;
    if (typeof entry.raw === "string") {
        return `raw-${index}-${entry.raw}`;
    }
    return [
        entry.action ?? "",
        entry.targetType ?? "",
        entry.targetId ?? "",
        entry.actorUserId ?? "",
        entry.createdAt ?? "",
        index,
    ].join("|");
}

export function AuditLogsDashboard({
    organizationId,
    isAdmin,
}: AuditLogsDashboardProps) {
    const t = useTranslations("dashboardAdminAuditLogs");
    const tList = useTranslations("dashboardAdminAuditLogs.list");
    const tFilters = useTranslations("dashboardAdminAuditLogs.filters");
    const tDetails = useTranslations("dashboardAdminAuditLogs.details");
    const tFeedback = useTranslations("dashboardAdminAuditLogs.feedback");
    const locale = useLocale();

    const [draft, setDraft] = useState<FilterDraft>(EMPTY_DRAFT);
    const [applied, setApplied] = useState<AuditLogFilters>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [selected, setSelected] = useState<AuditLogEntry | null>(null);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const query = useAuditLogs(organizationId, applied, isAdmin);
    const entries = query.data?.items ?? [];

    const activeFilters = FILTER_FIELDS.flatMap(({ key, labelKey }) => {
        const value = applied[key];
        return value ? [{ key, label: tFilters(labelKey), value }] : [];
    });

    const updateDraft = (key: keyof FilterDraft, value: string) => {
        setDraft((previous) => ({ ...previous, [key]: value }));
        if (errors[key]) {
            setErrors((previous) => {
                const next = { ...previous };
                delete next[key];
                return next;
            });
        }
    };

    const handleApply = () => {
        const parsed = auditLogFiltersSchema.safeParse(draft);
        if (!parsed.success) {
            const nextErrors: Record<string, string> = {};
            for (const issue of parsed.error.issues) {
                const key = String(issue.path[0] ?? "form");
                if (key === "from" || key === "to") {
                    nextErrors[key] = issue.message.includes("End date")
                        ? tFilters("invalidRange")
                        : tFilters("invalidDate");
                } else if (key in FIELD_MAX_LENGTH) {
                    nextErrors[key] = tFilters("maxLength", {
                        max: FIELD_MAX_LENGTH[key],
                    });
                } else {
                    nextErrors.form = tFeedback("validation");
                }
            }
            setErrors(nextErrors);
            toast.error(tFeedback("validation"));
            return;
        }
        setErrors({});
        setApplied(parsed.data);
        setFiltersOpen(false);
    };

    const handleClear = () => {
        setDraft(EMPTY_DRAFT);
        setApplied({});
        setErrors({});
    };

    const errorMessage =
        query.isError
            ? getAuditLogsErrorMessage(query.error, tFeedback, "loadFailed")
            : null;

    const rawEntries =
        selected && typeof selected.raw !== "string"
            ? Object.entries(selected.raw)
            : [];

    const fieldInputClassName =
        "h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950";

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    isAdmin && organizationId ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setFiltersOpen((open) => !open)}
                            aria-expanded={filtersOpen}
                            aria-controls="audit-log-filters"
                            className="h-10 gap-2"
                        >
                            <SlidersHorizontal
                                aria-hidden
                                className="size-4"
                            />
                            {tFilters("toggle")}
                            {activeFilters.length > 0 ? (
                                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary-500 px-1.5 text-11 font-bold leading-none text-primary-foreground">
                                    {activeFilters.length}
                                </span>
                            ) : null}
                        </Button>
                    ) : undefined
                }
            />

            {!isAdmin ? (
                <AccessDenied
                    title={t("access.title")}
                    description={t("access.description")}
                />
            ) : !organizationId ? (
                <DashboardErrorState
                    title={tList("loadErrorTitle")}
                    message={tFeedback("noOrganization")}
                />
            ) : (
                <>
                    {filtersOpen ? (
                        <section
                            id="audit-log-filters"
                            className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5"
                        >
                            <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                                {tFilters("title")}
                            </h2>

                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    handleApply();
                                }}
                                className="flex flex-col gap-4"
                                noValidate
                            >
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-action"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("action")}
                                        </label>
                                        <Input
                                            id="audit-action"
                                            value={draft.action}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "action",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={tFilters(
                                                "actionPlaceholder",
                                            )}
                                            maxLength={AUDIT_ACTION_MAX_LENGTH}
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.action ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.action
                                                    ? "audit-action-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.action ? (
                                            <p
                                                id="audit-action-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.action}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-target-type"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("targetType")}
                                        </label>
                                        <Input
                                            id="audit-target-type"
                                            value={draft.targetType}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "targetType",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={tFilters(
                                                "targetTypePlaceholder",
                                            )}
                                            maxLength={
                                                AUDIT_TARGET_TYPE_MAX_LENGTH
                                            }
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.targetType
                                                    ? true
                                                    : undefined
                                            }
                                            aria-describedby={
                                                errors.targetType
                                                    ? "audit-target-type-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.targetType ? (
                                            <p
                                                id="audit-target-type-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.targetType}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-target-id"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("targetId")}
                                        </label>
                                        <Input
                                            id="audit-target-id"
                                            value={draft.targetId}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "targetId",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={tFilters(
                                                "targetIdPlaceholder",
                                            )}
                                            maxLength={AUDIT_ID_MAX_LENGTH}
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.targetId
                                                    ? true
                                                    : undefined
                                            }
                                            aria-describedby={
                                                errors.targetId
                                                    ? "audit-target-id-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.targetId ? (
                                            <p
                                                id="audit-target-id-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.targetId}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-actor"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("actorUserId")}
                                        </label>
                                        <Input
                                            id="audit-actor"
                                            value={draft.actorUserId}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "actorUserId",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={tFilters(
                                                "actorUserIdPlaceholder",
                                            )}
                                            maxLength={AUDIT_ID_MAX_LENGTH}
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.actorUserId
                                                    ? true
                                                    : undefined
                                            }
                                            aria-describedby={
                                                errors.actorUserId
                                                    ? "audit-actor-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.actorUserId ? (
                                            <p
                                                id="audit-actor-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.actorUserId}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-from"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("from")}
                                        </label>
                                        <Input
                                            id="audit-from"
                                            type="date"
                                            value={draft.from}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "from",
                                                    event.target.value,
                                                )
                                            }
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.from ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.from
                                                    ? "audit-from-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.from ? (
                                            <p
                                                id="audit-from-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.from}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="audit-to"
                                            className="font-inter text-13 font-medium leading-5 text-gray-950"
                                        >
                                            {tFilters("to")}
                                        </label>
                                        <Input
                                            id="audit-to"
                                            type="date"
                                            value={draft.to}
                                            onChange={(event) =>
                                                updateDraft(
                                                    "to",
                                                    event.target.value,
                                                )
                                            }
                                            disabled={query.isFetching}
                                            aria-invalid={
                                                errors.to ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.to
                                                    ? "audit-to-error"
                                                    : undefined
                                            }
                                            className={fieldInputClassName}
                                        />
                                        {errors.to ? (
                                            <p
                                                id="audit-to-error"
                                                className="font-inter text-12 leading-4 text-destructive"
                                            >
                                                {errors.to}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        type="submit"
                                        disabled={query.isFetching}
                                        className="h-10 gap-2"
                                    >
                                        <Filter
                                            aria-hidden
                                            className="size-4"
                                        />
                                        {tFilters("apply")}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleClear}
                                        disabled={query.isFetching}
                                        className="h-10 gap-2"
                                    >
                                        <RotateCcw
                                            aria-hidden
                                            className="size-4"
                                        />
                                        {tFilters("clear")}
                                    </Button>
                                </div>
                            </form>
                        </section>
                    ) : null}

                    {activeFilters.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-inter text-13 leading-5 text-gray-400">
                                {tList("activeFilters")}
                            </span>
                            {activeFilters.map((item) => (
                                <span
                                    key={item.key}
                                    className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-1 font-inter text-12 leading-4 text-[#2F8BFF]"
                                >
                                    <span className="font-semibold">
                                        {item.label}:
                                    </span>
                                    <span className="truncate">
                                        {item.value}
                                    </span>
                                </span>
                            ))}
                            <button
                                type="button"
                                onClick={handleClear}
                                disabled={query.isFetching}
                                className="font-inter text-12 font-medium leading-4 text-gray-400 underline-offset-2 transition-colors hover:text-gray-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:opacity-50"
                            >
                                {tFilters("clear")}
                            </button>
                        </div>
                    ) : null}

                    {query.isPending ? (
                        <section
                            aria-busy="true"
                            className="rounded-[14px] border border-gray-200 bg-card px-5 py-7 sm:px-7 sm:py-8"
                        >
                            <div
                                role="status"
                                className="flex flex-col font-inter"
                            >
                                <span className="sr-only">
                                    {tList("loading")}
                                </span>
                                {[0, 1, 2, 3, 4].map((index) => (
                                    <div
                                        key={index}
                                        aria-hidden
                                        className="relative flex gap-4 pb-7 last:pb-0"
                                    >
                                        <span className="relative flex w-3 shrink-0 justify-center">
                                            {index < 4 ? (
                                                <span className="absolute top-3 bottom-[-28px] w-px bg-[#2F8BFF]/30" />
                                            ) : null}
                                            <span className="relative mt-1.5 h-3 w-3 rounded-full border-2 border-[#2F8BFF]/40 bg-card" />
                                        </span>
                                        <span className="flex flex-1 flex-col gap-2 pt-0.5">
                                            <Skeleton
                                                className={`h-5 ${
                                                    index % 2 === 0
                                                        ? "w-2/3"
                                                        : "w-1/2"
                                                }`}
                                            />
                                            <Skeleton className="h-4 w-28" />
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ) : errorMessage ? (
                        <DashboardErrorState
                            title={tList("loadErrorTitle")}
                            message={errorMessage}
                            retryLabel={tFeedback("retry")}
                            retryingLabel={tFeedback("retrying")}
                            isRetrying={query.isFetching}
                            onRetry={() => void query.refetch()}
                        />
                    ) : entries.length === 0 ? (
                        <section className="rounded-[14px] border border-gray-200 bg-card px-5 py-7 sm:px-7 sm:py-8">
                            <div
                                role="status"
                                className="flex min-h-40 flex-col items-center justify-center gap-1.5 text-center font-inter"
                            >
                                <p className="text-16 font-semibold leading-5.5 text-gray-950">
                                    {tList("emptyTitle")}
                                </p>
                                <p className="text-14 leading-5 text-gray-400">
                                    {tList("emptyDescription")}
                                </p>
                            </div>
                        </section>
                    ) : (
                        <section className="rounded-[14px] border border-gray-200 bg-card px-5 py-7 sm:px-7 sm:py-8">
                            <ol
                                aria-label={tList("timelineLabel")}
                                className="flex flex-col font-inter"
                            >
                                {entries.map((entry, index) => {
                                    const primary =
                                        entry.action ?? tList("unknownAction");
                                    const target = [
                                        entry.targetType,
                                        entry.targetId,
                                    ]
                                        .filter(Boolean)
                                        .join(" · ");
                                    const isLast =
                                        index === entries.length - 1;
                                    return (
                                        <li
                                            key={getEntryKey(entry, index)}
                                            className="relative ps-7 pb-7 last:pb-0"
                                        >
                                            {!isLast ? (
                                                <span
                                                    aria-hidden
                                                    className="absolute inset-s-[5.5px] top-3 bottom-[-13px] w-px bg-[#2F8BFF]"
                                                />
                                            ) : null}
                                            <span
                                                aria-hidden
                                                className="absolute inset-s-0 top-[7px] h-3 w-3 rounded-full border-2 border-[#2F8BFF] bg-card"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelected(entry)
                                                }
                                                aria-label={`${tList(
                                                    "viewDetails",
                                                )}: ${primary}`}
                                                className="group flex w-full items-start justify-between gap-3 rounded-lg text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
                                            >
                                                <span className="flex min-w-0 flex-1 flex-col gap-1">
                                                    <span className="break-words font-inter text-15 font-medium leading-6 text-gray-950 transition-colors group-hover:text-[#2F8BFF] sm:text-16">
                                                        {primary}
                                                    </span>
                                                    <span className="font-inter text-13 leading-5 text-gray-400 sm:text-14">
                                                        {formatAuditLogTimestamp(
                                                            entry.createdAt,
                                                            locale,
                                                        )}
                                                    </span>
                                                    {target ||
                                                    entry.actorUserId ? (
                                                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-inter text-13 leading-5 text-gray-400">
                                                            {target ? (
                                                                <span className="break-all">
                                                                    {
                                                                        tList(
                                                                            "meta.target",
                                                                        )
                                                                    }
                                                                    :{" "}
                                                                    <span className="text-gray-600">
                                                                        {target}
                                                                    </span>
                                                                </span>
                                                            ) : null}
                                                            {entry.actorUserId ? (
                                                                <span className="break-all">
                                                                    {
                                                                        tList(
                                                                            "meta.actor",
                                                                        )
                                                                    }
                                                                    :{" "}
                                                                    <span className="text-gray-600">
                                                                        {
                                                                            entry.actorUserId
                                                                        }
                                                                    </span>
                                                                </span>
                                                            ) : null}
                                                        </span>
                                                    ) : null}
                                                </span>
                                                <ChevronRight
                                                    aria-hidden
                                                    className="mt-1.5 h-4 w-4 shrink-0 text-gray-300 transition-colors group-hover:text-[#2F8BFF] rtl:rotate-180"
                                                />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </section>
                    )}

                    <Dialog
                        open={selected !== null}
                        onOpenChange={(open) => {
                            if (!open) setSelected(null);
                        }}
                    >
                        <DialogContent size="lg">
                            <DialogHeader>
                                <DialogTitle>{tDetails("title")}</DialogTitle>
                                <DialogDescription>
                                    {tDetails("description")}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogBody className="flex flex-col gap-3">
                                {selected ? (
                                    typeof selected.raw === "string" ? (
                                        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[10px] bg-[#f7f9fe] p-4 font-mono text-12 text-gray-950">
                                            {selected.raw}
                                        </pre>
                                    ) : rawEntries.length === 0 ? (
                                        <p className="font-inter text-14 text-gray-400">
                                            {tDetails("noFields")}
                                        </p>
                                    ) : (
                                        <dl className="grid gap-3 sm:grid-cols-[minmax(0,160px)_minmax(0,1fr)]">
                                            {rawEntries.map(([key, value]) => (
                                                <div
                                                    key={key}
                                                    className="contents"
                                                >
                                                    <dt className="break-words font-mono text-12 font-medium text-gray-400">
                                                        {key}
                                                    </dt>
                                                    <dd className="min-w-0">
                                                        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[8px] bg-[#f7f9fe] px-3 py-2 font-mono text-12 text-gray-950">
                                                            {formatAuditLogFieldValue(
                                                                value,
                                                            )}
                                                        </pre>
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    )
                                ) : null}
                            </DialogBody>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setSelected(null)}
                                >
                                    {tDetails("close")}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </>
    );
}
