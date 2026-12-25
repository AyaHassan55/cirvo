"use client";

import { useMemo, useState } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DataTable,
    MutedCell,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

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
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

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

    const query = useAuditLogs(organizationId, applied, isAdmin);
    const entries = query.data?.items ?? [];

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

    const columns: DataTableColumn<AuditLogEntry>[] = useMemo(
        () => [
            {
                id: "action",
                header: tList("columns.action"),
                width: 200,
                grow: true,
                cell: (entry) => (
                    <TextCell className="font-medium">
                        {entry.action ?? tList("unknownAction")}
                    </TextCell>
                ),
            },
            {
                id: "target",
                header: tList("columns.target"),
                width: 220,
                cell: (entry) => {
                    const target = [entry.targetType, entry.targetId]
                        .filter(Boolean)
                        .join(" · ");
                    return <TextCell>{target || "—"}</TextCell>;
                },
            },
            {
                id: "actor",
                header: tList("columns.actor"),
                width: 180,
                cell: (entry) => (
                    <TextCell>{entry.actorUserId ?? "—"}</TextCell>
                ),
            },
            {
                id: "time",
                header: tList("columns.time"),
                width: 170,
                cell: (entry) => (
                    <MutedCell>
                        {formatAuditLogTimestamp(entry.createdAt, locale)}
                    </MutedCell>
                ),
            },
            {
                id: "details",
                header: tList("columns.details"),
                width: 120,
                cell: (entry) => (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(entry)}
                    >
                        {tList("viewDetails")}
                    </Button>
                ),
            },
        ],
        [locale, tList],
    );

    const rawEntries =
        selected && typeof selected.raw !== "string"
            ? Object.entries(selected.raw)
            : [];

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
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
                    <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5">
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
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                            errors.targetId ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.targetId
                                                ? "audit-target-id-error"
                                                : undefined
                                        }
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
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
                                    <Filter aria-hidden className="size-4" />
                                    {tFilters("apply")}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleClear}
                                    disabled={query.isFetching}
                                    className="h-10 gap-2"
                                >
                                    <RotateCcw aria-hidden className="size-4" />
                                    {tFilters("clear")}
                                </Button>
                            </div>
                        </form>
                    </section>

                    <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5">
                        <div className="flex flex-col gap-1">
                            <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                                {tList("title")}
                            </h2>
                            <p className="font-inter text-14 leading-5 text-gray-400">
                                {tList("subtitle")}
                            </p>
                        </div>

                        {query.isPending ? (
                            <DataTable
                                columns={columns}
                                rows={[]}
                                rowKey={(entry) =>
                                    entry.id ??
                                    formatAuditLogTimestamp(
                                        entry.createdAt,
                                        locale,
                                    )
                                }
                                loading
                                emptyMessage={tList("emptyTitle")}
                            />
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
                            <div
                                role="status"
                                className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-[10px] bg-[#f7f9fe] px-4 py-6 text-center"
                            >
                                <p className="font-inter text-14 font-medium text-gray-950">
                                    {tList("emptyTitle")}
                                </p>
                                <p className="font-inter text-13 text-gray-400">
                                    {tList("emptyDescription")}
                                </p>
                            </div>
                        ) : (
                            <DataTable
                                columns={columns}
                                rows={entries}
                                rowKey={(entry) => {
                                    if (entry.id) return entry.id;
                                    if (typeof entry.raw === "string") {
                                        return `raw-${entry.raw}`;
                                    }
                                    return [
                                        entry.action ?? "",
                                        entry.targetType ?? "",
                                        entry.targetId ?? "",
                                        entry.actorUserId ?? "",
                                        entry.createdAt ?? "",
                                        JSON.stringify(entry.raw),
                                    ].join("|");
                                }}
                                rowHeight={56}
                                emptyMessage={tList("emptyTitle")}
                            />
                        )}
                    </section>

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
