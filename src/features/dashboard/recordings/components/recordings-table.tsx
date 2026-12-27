"use client";

import { useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Download, ExternalLink, RefreshCw, StopCircle, Trash2 } from "lucide-react";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppSelectOption } from "@/features/dashboard/shared/components/app-select";
import { AppSelect } from "@/features/dashboard/shared/components/app-select";
import { cn } from "@/lib/utils";

import type { RecordingResource, RecordingStatus, UploadStatus } from "../types";
import {
    formatRecordingStatus,
    formatUploadStatus,
    formatDurationSeconds,
    formatSizeBytes,
    formatRecordingDate,
} from "../utils/recordings";

const OUTLINE_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-base font-medium leading-none text-gray-400";
const PRIMARY_BUTTON_CLASS =
    "h-10 min-w-[140px] rounded-[8px] px-4 font-manrope text-base font-medium leading-[28px] text-white";
const DESTRUCTIVE_BUTTON_CLASS =
    "h-10 rounded-[8px] border-red-200 bg-red-50 px-4 font-manrope text-base font-medium leading-none text-red-600 hover:bg-red-100";

interface RecordingActionHandlers {
    onOpenInDrive?: (recording: RecordingResource) => void;
    onStop?: (recording: RecordingResource) => void;
    onRetry?: (recording: RecordingResource) => void;
    onDelete?: (recording: RecordingResource) => void;
    onDetails?: (recording: RecordingResource) => void;
}

interface RecordingsTableProps {
    recordings: RecordingResource[];
    isAdmin: boolean;
    isPending: boolean;
    isFetching: boolean;
    error: string | null;
    onRetry: () => void;
    handlers: RecordingActionHandlers;
    emptyMessage?: string;
    errorMessage?: string;
}

const STATUS_PILL_TONE: Record<string, "success" | "info" | "warning" | "danger"> = {
    recording: "info",
    ready: "success",
    failed: "danger",
    pending: "info",
    uploading: "info",
    uploaded: "success",
    retrying: "warning",
};

function recordingRowHeight(row: RecordingResource): number {
    if (row.uploadStatus === "failed") return 86;
    if (row.uploadStatus === "uploading" || row.uploadStatus === "retrying") return 85;
    return 66;
}

export function RecordingsTable({
    recordings,
    isAdmin,
    isPending,
    isFetching,
    error,
    onRetry,
    handlers,
    emptyMessage,
    errorMessage,
}: RecordingsTableProps) {
    const t = useTranslations("dashboard.recordings");
    const tFeedback = useTranslations("dashboard.recordings.feedback");
    const locale = useLocale();

    const columns: DataTableColumn<RecordingResource>[] = useMemo(
        () => [
            {
                id: "session",
                header: (
                    <span className="font-inter whitespace-nowrap">
                        {t("columns.session")}
                    </span>
                ),
                width: 324,
                grow: true,
                cell: (row) => (
                    <span className="flex min-w-0 items-center gap-2.5">
                        <span
                            aria-hidden
                            className="grid size-8.5 shrink-0 place-items-center rounded-[9px] bg-dashboard-recordings-tile"
                        >
                            <Download size={6} className="text-dashboard-chart-blue" aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-col gap-px">
                            <span className="truncate font-inter text-14 leading-5 font-medium text-gray-950">
                                <bdi>{row.sessionName ?? t("unknownSession")}</bdi>
                            </span>
                            <span className="truncate font-inter text-14 leading-5 text-gray-400">
                                {formatRecordingDate(row.startedAt, locale)}
                            </span>
                        </span>
                    </span>
                ),
            },
            {
                id: "host",
                header: (
                    <span className="font-inter whitespace-nowrap">
                        {t("columns.host")}
                    </span>
                ),
                width: 120,
                cell: (row) => (
                    <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                        <bdi>{row.startedByName ?? "—"}</bdi>
                    </span>
                ),
            },
            {
                id: "duration",
                header: (
                    <span className="font-inter whitespace-nowrap">
                        {t("columns.duration")}
                    </span>
                ),
                width: 90,
                cell: (row) => (
                    <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                        <bdi>{formatDurationSeconds(row.durationSeconds)}</bdi>
                    </span>
                ),
            },
            {
                id: "size",
                header: (
                    <span className="font-inter whitespace-nowrap">
                        {t("columns.size")}
                    </span>
                ),
                width: 90,
                cell: (row) => (
                    <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                        <bdi>{formatSizeBytes(row.sizeBytes)}</bdi>
                    </span>
                ),
            },
            {
                id: "upload",
                header: (
                    <span className="font-inter whitespace-nowrap">
                        {t("columns.upload")}
                    </span>
                ),
                width: 230,
                cell: (row) => (
                    <span className="flex flex-col items-start gap-1.5">
                        <span className="flex items-center gap-2">
                            <span className="inline-flex font-inter h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-sm leading-[155%]">
                                <span
                                    aria-hidden
                                    className="size-1.5 shrink-0 rounded-full bg-current"
                                />
                                {formatRecordingStatus(row.status, (key) => t(key as never))}
                            </span>
                            {row.status === "recording" && (
                                <span className="inline-flex h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs leading-[155%] text-dashboard-students-active bg-success-10">
                                    {t("status.recording")}
                                </span>
                            )}
                        </span>
                        <span className="inline-flex font-inter h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-sm leading-[155%]">
                            <span
                                aria-hidden
                                className="size-1.5 shrink-0 rounded-full bg-current"
                            />
                            {formatUploadStatus(row.uploadStatus, (key) =>
                                t(key as never),
                            )}
                        </span>

                        {(row.uploadStatus === "uploading" ||
                            row.uploadStatus === "retrying") &&
                            row.uploadProgress !== undefined && (
                                <>
                                    <span
                                        aria-hidden
                                        className="block h-1.5 w-37.5 overflow-hidden rounded-[9px] bg-dashboard-members-border"
                                    >
                                        <span
                                            className="bg-dashboard-recordings-progress block h-full rounded-[9px]"
                                            style={{ width: `${row.uploadProgress}%` }}
                                        />
                                    </span>
                                    <span className="block font-inter text-14 leading-5 text-gray-400">
                                        {row.uploadStatus === "uploading"
                                            ? t("table.progressPct", {
                                                  pct: row.uploadProgress ?? 0,
                                              })
                                            : row.uploadStatus === "retrying" &&
                                              row.uploadAttempts !== null
                                              ? t("table.retryNote", {
                                                    attempt: row.uploadAttempts,
                                                    max: 5,
                                                    seconds: 30,
                                                })
                                              : null}
                                    </span>
                                </>
                            )}

                        {row.uploadStatus === "failed" && (
                            <span className="block max-w-52.5 font-inter text-12 leading-4 text-error-500">
                                {t("table.storageFull")}
                            </span>
                        )}
                    </span>
                ),
            },
            {
                id: "actions",
                header: <span aria-hidden className="block h-4 w-px" />,
                width: 150,
                cell: (row) => {
                    const canDrive =
                        Boolean(row.driveUrl) && Boolean(handlers.onOpenInDrive);
                    const canStop =
                        row.status === "recording" &&
                        Boolean(handlers.onStop);
                    const canRetry =
                        isAdmin &&
                        row.uploadStatus === "failed" &&
                        Boolean(handlers.onRetry);
                    const canDelete =
                        isAdmin && Boolean(handlers.onDelete);
                    const canDetails = Boolean(handlers.onDetails);

                    const hasAnyAction =
                        canDrive || canStop || canRetry || canDelete || canDetails;

                    if (!hasAnyAction) return null;

                    return (
                        <span className="flex gap-1.5">
                            {canDetails && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={cn(
                                        OUTLINE_BUTTON_CLASS,
                                        "min-w-auto px-2.5",
                                    )}
                                    size="sm"
                                    onClick={() => handlers.onDetails!(row)}
                                >
                                    {t("actions.details")}
                                </Button>
                            )}
                            {canDrive && row.driveUrl && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={cn(
                                        OUTLINE_BUTTON_CLASS,
                                        "min-w-auto px-2.5",
                                    )}
                                    size="sm"
                                    onClick={() => handlers.onOpenInDrive!(row)}
                                >
                                    <ExternalLink size={14} aria-hidden />
                                    <span className="hidden sm:inline">
                                        {t("actions.openInDrive")}
                                    </span>
                                </Button>
                            )}
                            {canStop && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    className={cn(
                                        DESTRUCTIVE_BUTTON_CLASS,
                                        "min-w-auto px-2.5",
                                    )}
                                    size="sm"
                                    onClick={() => handlers.onStop!(row)}
                                >
                                    <StopCircle size={14} aria-hidden />
                                    <span className="hidden sm:inline">
                                        {t("actions.stop")}
                                    </span>
                                </Button>
                            )}
                            {canRetry && (
                                <Button
                                    type="button"
                                    variant="gradient"
                                    className={cn(
                                        PRIMARY_BUTTON_CLASS,
                                        "min-w-auto px-2.5",
                                    )}
                                    size="sm"
                                    onClick={() => handlers.onRetry!(row)}
                                >
                                    <RefreshCw size={14} aria-hidden />
                                    <span className="hidden sm:inline">
                                        {t("actions.retryUpload")}
                                    </span>
                                </Button>
                            )}
                            {canDelete && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    className={cn(
                                        DESTRUCTIVE_BUTTON_CLASS,
                                        "min-w-auto px-2.5",
                                    )}
                                    size="sm"
                                    onClick={() => handlers.onDelete!(row)}
                                >
                                    <Trash2 size={14} aria-hidden />
                                    <span className="hidden sm:inline">
                                        {t("actions.delete")}
                                    </span>
                                </Button>
                            )}
                        </span>
                    );
                },
            },
        ],
        [t, locale, isAdmin, handlers],
    );

    return (
        <DataTable
            columns={columns}
            rows={recordings}
            rowKey={(row) => row.id}
            rowHeight={recordingRowHeight}
            headerHeight={39}
            headerClassName="bg-dashboard-students-surface"
            columnGap={12}
            headerBodyGap={0}
            rowClassName="rounded-none border-b border-dashboard-members-border bg-transparent"
            loading={isPending}
            emptyMessage={emptyMessage ?? t("table.empty")}
            errorMessage={error ?? errorMessage ?? undefined}
        />
    );
}
