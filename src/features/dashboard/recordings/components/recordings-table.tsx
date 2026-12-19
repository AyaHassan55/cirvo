import { Video } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { intlLocale } from "@/features/dashboard/shared/config/dates";
import { cn } from "@/lib/utils";

import { RECORDINGS } from "../data/recordings-data";
import type { RecordingRow, RecordingStatus } from "../types";
import { UploadStatusPill, type UploadStatusTone } from "./upload-status-pill";

const STATUS_TONE: Record<RecordingStatus, UploadStatusTone> = {
    uploaded: "success",
    uploading: "info",
    retrying: "warning",
    failed: "danger",
    queued: "info",
};

const STATUS_LABEL_KEY: Record<RecordingStatus, string> = {
    uploaded: "recordings.status.uploaded",
    uploading: "recordings.status.uploading",
    retrying: "recordings.status.retrying",
    failed: "recordings.status.failed",
    queued: "recordings.status.queued",
};

const OUTLINE_BUTTON_CLASS =
    "h-10 min-w-[143px] rounded-[8px] border-gray-300 bg-card px-4 font-pjs text-14 font-semibold leading-none text-gray-400";
const PRIMARY_BUTTON_CLASS =
    "h-10 min-w-[140px] rounded-[8px] px-4 font-pjs text-14 font-semibold leading-none text-white";

const LAST_ROW_ID = RECORDINGS[RECORDINGS.length - 1].id;

/** Rows that add a progress / error sub-line are taller in Figma. */
function recordingRowHeight(row: RecordingRow): number {
    if (row.status === "failed") return 86;
    if (row.status === "uploading" || row.status === "retrying") return 85;
    return 66;
}

function formatRecordingDate(isoDate: string, locale: string): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "short",
        day: "numeric",
    }).format(new Date(`${isoDate}T00:00:00`));
}

/**
 * Recordings table (Figma 360:21583). Session, host, duration, size, upload
 * state (status pill + optional progress / retry / failure copy) and the
 * contextual "Open in Drive" / "Retry upload" action.
 */
export async function RecordingsTable() {
    const [t, locale] = await Promise.all([
        getTranslations("dashboard"),
        getLocale(),
    ]);

    const header = (label: string) => (
        <span className="font-inter whitespace-nowrap">{label}</span>
    );

    const columns: DataTableColumn<RecordingRow>[] = [
        {
            id: "session",
            header: header(t("recordings.columns.session")),
            width: 324,
            grow: true,
            cell: (row) => (
                <span className="flex min-w-0 items-center gap-2.5">
                    <span
                        aria-hidden
                        className="grid size-8.5 shrink-0 place-items-center rounded-[9px] bg-dashboard-recordings-tile"
                    >
                        <Video className="size-6 text-dashboard-icon-dark" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-px">
                        <span className="truncate font-inter text-14 leading-5 font-medium text-gray-950">
                            <bdi>{row.session}</bdi>
                        </span>
                        <span className="truncate font-inter text-14 leading-5 text-gray-400">
                            {formatRecordingDate(row.dateIso, locale)}
                        </span>
                    </span>
                </span>
            ),
        },
        {
            id: "host",
            header: header(t("recordings.columns.host")),
            width: 120,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                    <bdi>{row.host}</bdi>
                </span>
            ),
        },
        {
            id: "duration",
            header: header(t("recordings.columns.duration")),
            width: 90,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                    <bdi>{row.duration}</bdi>
                </span>
            ),
        },
        {
            id: "size",
            header: header(t("recordings.columns.size")),
            width: 90,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 font-medium text-gray-950">
                    <bdi>{row.size}</bdi>
                </span>
            ),
        },
        {
            id: "upload",
            header: header(t("recordings.columns.upload")),
            width: 230,
            cell: (row) => (
                <span className="flex flex-col items-start gap-1.25">
                    <UploadStatusPill tone={STATUS_TONE[row.status]}>
                        {t(STATUS_LABEL_KEY[row.status])}
                    </UploadStatusPill>

                    {(row.status === "uploading" ||
                        row.status === "retrying") &&
                        row.progressPct !== undefined && (
                            <>
                                <span
                                    aria-hidden
                                    className="block h-1.5 w-37.5 overflow-hidden rounded-[9px] bg-dashboard-members-border"
                                >
                                    <span
                                        className="bg-dashboard-recordings-progress block h-full rounded-[9px]"
                                        style={{ width: `${row.progressPct}%` }}
                                    />
                                </span>
                                <span className="block font-inter text-14 leading-5 text-gray-400">
                                    {row.status === "uploading"
                                        ? t("recordings.table.progressPct", {
                                              pct: row.progressPct,
                                          })
                                        : row.retry
                                          ? t("recordings.table.retryNote", {
                                                attempt: row.retry.attempt,
                                                max: row.retry.maxAttempts,
                                                seconds: row.retry.nextInSeconds,
                                            })
                                          : null}
                                </span>
                            </>
                        )}

                    {row.status === "failed" && (
                        <span className="block max-w-52.5 font-inter text-12 leading-4 text-error-500">
                            {t("recordings.table.storageFull")}
                        </span>
                    )}
                </span>
            ),
        },
        {
            id: "actions",
            header: <span aria-hidden className="block h-4 w-px" />,
            width: 140,
            cell: (row) => {
                if (row.status === "uploaded") {
                    return (
                        <Button
                            type="button"
                            variant="outline"
                            className={OUTLINE_BUTTON_CLASS}
                        >
                            {t("recordings.actions.openInDrive")}
                        </Button>
                    );
                }
                if (row.status === "failed") {
                    return (
                        <Button
                            type="button"
                            variant="gradient"
                            className={PRIMARY_BUTTON_CLASS}
                        >
                            {t("recordings.actions.retryUpload")}
                        </Button>
                    );
                }
                return null;
            },
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={[...RECORDINGS]}
            rowKey={(row) => row.id}
            rowHeight={recordingRowHeight}
            headerHeight={39}
            headerClassName="bg-dashboard-students-surface"
            columnGap={12}
            headerBodyGap={0}
            rowClassName={(row) =>
                cn(
                    "rounded-none border-b border-dashboard-members-border bg-transparent",
                    row.id === LAST_ROW_ID && "border-b-0",
                )
            }
        />
    );
}
