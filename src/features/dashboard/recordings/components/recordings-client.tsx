"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Plus, RefreshCw, Filter, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { AppSelect } from "@/features/dashboard/shared/components/app-select";

import { DriveConnectionCard } from "./drive-connection-card";
import { CalendarConnectionCard } from "./calendar-connection-card";
import { RecordingsTable } from "./recordings-table";

import type {
    RecordingResource,
    RecordingStatus,
    UploadStatus,
} from "../types";
import {
    formatRecordingDate,
    formatRecordingStatus,
    formatUploadStatus,
} from "../utils/recordings";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSearchParams } from "next/navigation";
import { useRecordings } from "../hooks/use-recordings";
import { useStartRecording } from "../hooks/use-start-recording";
import { useStopRecording } from "../hooks/use-stop-recording";
import { useRetryRecording } from "../hooks/use-retry-recording";
import { useDeleteRecording } from "../hooks/use-delete-recording";

interface FilterState {
    workspaceId: string | null;
    roomId: string | null;
    status: RecordingStatus | "all" | null;
    uploadStatus: UploadStatus | "all" | null;
    from: string | null;
    to: string | null;
    search: string | null;
    page: number | null;
}

export function RecordingsClient({
    organizationId,
    isAdmin,
}: {
    organizationId: string | null;
    isAdmin: boolean;
}) {
    const t = useTranslations("dashboard.recordings");
    const tFeedback = useTranslations("dashboard.recordings.feedback");
    const tCommon = useTranslations("dashboardCommon");
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [filters, setFilters] = useState<FilterState>({
        workspaceId: null,
        roomId: null,
        status: null,
        uploadStatus: null,
        from: null,
        to: null,
        search: null,
        page: 1,
    });

    // ------------------------------------------------------------------
    // OAuth callback handling (drive=connected|error, calendar=connected|error)
    // ------------------------------------------------------------------
    const callbackParam = searchParams.get("drive") ?? searchParams.get("calendar");
    const callbackType = searchParams.get("drive")
        ? "drive"
        : searchParams.get("calendar")
          ? "calendar"
          : null;
    const hasHandledCallback = useRef(false);

    useEffect(() => {
        if (!callbackParam || hasHandledCallback.current) return;
        hasHandledCallback.current = true;

        const isConnected = callbackParam === "connected";
        const kind = callbackType === "drive" ? "Drive" : "Calendar";
        const key = callbackType === "drive" ? "driveConnected" : "calendarConnected";
        const errorKey =
            callbackType === "drive" ? "driveConnectFailed" : "calendarConnectFailed";

        if (isConnected) {
            toast.success(t(key as never));
        } else {
            toast.error(t(errorKey as never));
        }

        // Clean the URL without triggering a full reload.
        void router.replace(pathname);
    }, [callbackParam, callbackType, pathname, router, t]);

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------
    const recordingsQuery = useRecordings(organizationId ?? "", {
        workspaceId: filters.workspaceId,
        roomId: filters.roomId,
        status:
            filters.status === "all" || filters.status === null
                ? undefined
                : filters.status,
        uploadStatus:
            filters.uploadStatus === "all" || filters.uploadStatus === null
                ? undefined
                : filters.uploadStatus,
        from: filters.from,
        to: filters.to,
        search: filters.search,
        page: filters.page,
    });

    const recordings = recordingsQuery.data;
    const items = recordings?.items ?? [];
    const meta = recordings?.meta;
    const permissions = recordings?.permissions;

    const isAdminEffective = permissions?.isAdmin ?? isAdmin;

    // ------------------------------------------------------------------
    // Mutations
    // ------------------------------------------------------------------
    const startRecording = useStartRecording();
    const stopRecording = useStopRecording();
    const retryRecording = useRetryRecording();
    const deleteRecording = useDeleteRecording();

    // ------------------------------------------------------------------
    // Dialog state
    // ------------------------------------------------------------------
    const [startDialogOpen, setStartDialogOpen] = useState(false);
    const [startDialogLoading, setStartDialogLoading] = useState(false);
    const [startConsentGiven, setStartConsentGiven] = useState(false);
    const [pendingStartRoom, setPendingStartRoom] = useState<{
        workspaceId: string;
        roomId: string;
        roomName: string;
    } | null>(null);

    const [stopConfirmOpen, setStopConfirmOpen] = useState(false);
    const [stopConfirmRecording, setStopConfirmRecording] = useState<
        RecordingResource | null
    >(null);

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deleteConfirmRecording, setDeleteConfirmRecording] = useState<
        RecordingResource | null
    >(null);

    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [detailsDialogRecording, setDetailsDialogRecording] = useState<
        RecordingResource | null
    >(null);

    // ------------------------------------------------------------------
    // Filter handlers
    // ------------------------------------------------------------------
    const setFilter = useCallback(
        <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
            setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
        },
        [],
    );

    const resetFilters = useCallback(() => {
        setFilters({
            workspaceId: null,
            roomId: null,
            status: null,
            uploadStatus: null,
            from: null,
            to: null,
            search: null,
            page: 1,
        });
    }, []);

    // ------------------------------------------------------------------
    // Action handlers
    // ------------------------------------------------------------------

    const handleConfirmStart = useCallback(async () => {
        if (!pendingStartRoom || !organizationId || !startConsentGiven) return;
        setStartDialogLoading(true);
        try {
            await startRecording.startRecording({
                workspaceId: pendingStartRoom.workspaceId,
                roomId: pendingStartRoom.roomId,
            });
            setStartDialogOpen(false);
            setPendingStartRoom(null);
            setStartConsentGiven(false);
            setStartDialogLoading(false);
        } catch {
            setStartDialogLoading(false);
            // Error toast already shown by the hook
        }
    }, [pendingStartRoom, organizationId, startConsentGiven, startRecording]);

    const handleStopRecording = useCallback(
        (recording: RecordingResource) => {
            setStopConfirmRecording(recording);
            setStopConfirmOpen(true);
        },
        [],
    );

    const handleConfirmStop = useCallback(async () => {
        if (!stopConfirmRecording) return;
        try {
            await stopRecording.stopRecording(stopConfirmRecording.id);
            setStopConfirmOpen(false);
            setStopConfirmRecording(null);
        } catch {
            // Error toast already shown by the hook
        }
    }, [stopConfirmRecording, stopRecording]);

    const handleRetryRecording = useCallback(
        (recording: RecordingResource) => {
            retryRecording.retryRecording(recording.id);
        },
        [retryRecording],
    );

    const handleDeleteRecording = useCallback(
        (recording: RecordingResource) => {
            setDeleteConfirmRecording(recording);
            setDeleteConfirmOpen(true);
        },
        [],
    );

    const handleConfirmDelete = useCallback(async () => {
        if (!deleteConfirmRecording) return;
        try {
            await deleteRecording.deleteRecording(deleteConfirmRecording.id);
            setDeleteConfirmOpen(false);
            setDeleteConfirmRecording(null);
        } catch {
            // Error toast already shown by the hook
        }
    }, [deleteConfirmRecording, deleteRecording]);

    const handleOpenDetails = useCallback((recording: RecordingResource) => {
        setDetailsDialogRecording(recording);
        setDetailsDialogOpen(true);
    }, []);

    const handleOpenInDrive = useCallback((recording: RecordingResource) => {
        if (recording.driveUrl) {
            window.open(recording.driveUrl, "_blank");
        }
    }, []);

    // ------------------------------------------------------------------
    // Render
    // ------------------------------------------------------------------
    const isLoading = recordingsQuery.isPending && !items.length;
    const isRefetching = recordingsQuery.isFetching;
    const hasError = recordingsQuery.isError;
    const errorMessage = hasError
        ? tFeedback("loadFailed")
        : null;

    const canStartRecording = isAdminEffective; // Admin or mentor admitted to room (UI gate; backend enforces)

    const statusOptions: AppSelectOption[] = [
        { value: "all", label: t("filter.all") },
        { value: "recording", label: t("status.recording") },
        { value: "ready", label: t("status.ready") },
        { value: "failed", label: t("status.failed") },
    ];

    const uploadStatusOptions: AppSelectOption[] = [
        { value: "all", label: t("filter.all") },
        { value: "pending", label: t("uploadStatus.pending") },
        { value: "uploading", label: t("uploadStatus.uploading") },
        { value: "uploaded", label: t("uploadStatus.uploaded") },
        { value: "retrying", label: t("uploadStatus.retrying") },
        { value: "failed", label: t("uploadStatus.failed") },
    ];

    const canGoPrevious = (meta?.currentPage ?? 1) > 1;
    const canGoNext =
        Boolean(meta) &&
        (meta?.currentPage ?? 1) < (meta?.lastPage ?? 1);

    const currentPage = filters.page ?? 1;

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={resetFilters}
                            disabled={isRefetching}
                            className="h-9 px-2.5"
                        >
                            <RefreshCw size={14} aria-hidden />
                        </Button>
                        <Button
                            type="button"
                            variant="gradient"
                            size="sm"
                            disabled={
                                !canStartRecording || startRecording.isPending
                            }
                            onClick={() => {
                                // Start recording is initiated from the virtual office
                                // or from a room-specific action. Show a general prompt.
                                toast.info(t("startFromOffice"));
                            }}
                            isLoading={startRecording.isPending}
                            loadingText={tFeedback("starting")}
                        >
                            <Plus size={14} aria-hidden />
                            <span className="hidden sm:inline">
                                {t("startDialog.confirm")}
                            </span>
                        </Button>
                    </div>
                }
            />

            <SectionFadeIn delay={0.05}>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <DriveConnectionCard
                        organizationId={organizationId}
                        isAdmin={isAdminEffective}
                    />
                    <CalendarConnectionCard
                        organizationId={organizationId}
                    />
                </div>
            </SectionFadeIn>

            <SectionFadeIn delay={0.1}>
                <div className="rounded-[14px] border border-dashboard-students-border bg-card p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            <div className="flex min-w-0 flex-1 gap-2">
                                <Input
                                    type="text"
                                    placeholder={t("filter.searchPlaceholder")}
                                    value={filters.search ?? ""}
                                    onChange={(e) =>
                                        setFilter("search", e.target.value)
                                    }
                                    // leftIcon={<Search size={16} aria-hidden />}
                                    className="min-w-0"
                                />
                                <AppSelect
                                    id="status-filter"
                                    options={statusOptions}
                                    value={
                                        filters.status ??
                                        (filters.status === null
                                            ? "all"
                                            : filters.status)
                                    }
                                    onValueChange={(value) =>
                                        setFilter(
                                            "status",
                                            value === "all"
                                                ? null
                                                : (value as RecordingStatus),
                                        )
                                    }
                                    ariaLabel={t("filter.statusLabel")}
                                    placeholder={t("filter.statusPlaceholder")}
                                    className="w-[160px]"
                                    disabled={isRefetching}
                                />
                            </div>
                            <div className="flex min-w-0 flex-1 gap-2">
                                <AppSelect
                                    id="upload-status-filter"
                                    options={uploadStatusOptions}
                                    value={
                                        filters.uploadStatus ??
                                        (filters.uploadStatus === null
                                            ? "all"
                                            : filters.uploadStatus)
                                    }
                                    onValueChange={(value) =>
                                        setFilter(
                                            "uploadStatus",
                                            value === "all"
                                                ? null
                                                : (value as UploadStatus),
                                        )
                                    }
                                    ariaLabel={t("filter.uploadStatusLabel")}
                                    placeholder={t(
                                        "filter.uploadStatusPlaceholder",
                                    )}
                                    className="w-40"
                                    disabled={isRefetching}
                                />
                                <Input
                                    type="date"
                                    value={filters.from ?? ""}
                                    onChange={(e) =>
                                        setFilter("from", e.target.value)
                                    }
                                    placeholder={t("filter.fromPlaceholder")}
                                    className="min-w-0 w-32.5"
                                    disabled={isRefetching}
                                />
                                <Input
                                    type="date"
                                    value={filters.to ?? ""}
                                    onChange={(e) => setFilter("to", e.target.value)}
                                    placeholder={t("filter.toPlaceholder")}
                                    className="min-w-0 w-32.5"
                                    disabled={isRefetching}
                                />
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilters}
                                disabled={isRefetching}
                                className="h-10 px-4"
                            >
                                <Filter size={16} aria-hidden />
                                {t("filter.reset")}
                            </Button>
                        </div>

                        {isRefetching && (
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <RefreshCw size={14} className="animate-spin" aria-hidden />
                                <span>{tFeedback("refetching")}</span>
                            </div>
                        )}
                    </div>

                    <RecordingsTable
                        recordings={items}
                        isAdmin={isAdminEffective}
                        isPending={isLoading}
                        isFetching={isRefetching}
                        error={errorMessage}
                        onRetry={() => void recordingsQuery.refetch()}
                        handlers={{
                            onOpenInDrive: handleOpenInDrive,
                            onStop: handleStopRecording,
                            onRetry: handleRetryRecording,
                            onDelete: handleDeleteRecording,
                            onDetails: handleOpenDetails,
                        }}
                        emptyMessage={
                            items.length === 0 &&
                            !isLoading &&
                            !hasError
                                ? t("table.empty")
                                : undefined
                        }
                        errorMessage={
                            hasError
                                ? tFeedback("loadErrorTitle")
                                : undefined
                        }
                    />

                    {meta && meta.total > 0 && (
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashboard-members-border pt-3.5">
                            <p className="font-inter text-12 leading-4 text-gray-400">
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
                                    disabled={
                                        !canGoPrevious || isRefetching
                                    }
                                    onClick={() =>
                                        setFilter(
                                            "page",
                                            Math.max(1, currentPage - 1),
                                        )
                                    }
                                    className="h-9 size-9"
                                >
                                    <ChevronLeft size={16} aria-hidden />
                                </Button>
                                <span className="font-inter text-12 leading-4 text-gray-600">
                                    {currentPage} / {meta.lastPage}
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={!canGoNext || isRefetching}
                                    onClick={() =>
                                        setFilter("page", currentPage + 1)
                                    }
                                    className="h-9 size-9"
                                >
                                    <ChevronRight size={16} aria-hidden />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </SectionFadeIn>

            {/* Start recording consent dialog */}
            {startDialogOpen && pendingStartRoom && (
                <Dialog open onOpenChange={setStartDialogOpen}>
                    <DialogContent size="sm" className="gap-4">
                        <DialogHeader>
                            <DialogTitle>{t("startDialog.title")}</DialogTitle>
                            <DialogDescription>
                                {t("startDialog.description", {
                                    room: pendingStartRoom.roomName,
                                })}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-3">
                            <div className="flex items-start gap-3">
                                <input
                                    id="recording-consent"
                                    type="checkbox"
                                    checked={startConsentGiven}
                                    onChange={(e) =>
                                        setStartConsentGiven(e.target.checked)
                                    }
                                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <label
                                    htmlFor="recording-consent"
                                    className="text-sm leading-5 text-gray-700"
                                >
                                    {t("startDialog.consent")}
                                </label>
                            </div>
                            <p className="text-sm leading-5 text-text-muted">
                                {t("startDialog.consentNote")}
                            </p>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStartDialogOpen(false)}
                                disabled={startDialogLoading}
                            >
                                {tCommon("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={handleConfirmStart}
                                disabled={
                                    !startConsentGiven || startDialogLoading
                                }
                                isLoading={startDialogLoading}
                                loadingText={tFeedback("starting")}
                            >
                                {t("startDialog.confirm")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {/* Stop recording confirmation dialog */}
            {stopConfirmOpen && stopConfirmRecording && (
                <Dialog open onOpenChange={setStopConfirmOpen}>
                    <DialogContent size="sm" className="gap-4">
                        <DialogHeader>
                            <DialogTitle>{t("stopDialog.title")}</DialogTitle>
                            <DialogDescription>
                                {t("stopDialog.description", {
                                    session: stopConfirmRecording.sessionName ??
                                        "",
                                })}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStopConfirmOpen(false)}
                                disabled={stopRecording.isPending}
                            >
                                {tCommon("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleConfirmStop}
                                disabled={stopRecording.isPending}
                                isLoading={stopRecording.isPending}
                                loadingText={tFeedback("stopping")}
                            >
                                {t("stopDialog.confirm")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {/* Delete recording confirmation dialog */}
            {deleteConfirmOpen && deleteConfirmRecording && (
                <Dialog open onOpenChange={setDeleteConfirmOpen}>
                    <DialogContent size="sm" className="gap-4">
                        <DialogHeader>
                            <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
                            <DialogDescription>
                                {t("deleteDialog.description", {
                                    session: deleteConfirmRecording.sessionName ??
                                        "",
                                })}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDeleteConfirmOpen(false)}
                                disabled={deleteRecording.isPending}
                            >
                                {tCommon("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleConfirmDelete}
                                disabled={deleteRecording.isPending}
                                isLoading={deleteRecording.isPending}
                                loadingText={tFeedback("deleting")}
                            >
                                {t("deleteDialog.confirm")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {/* Recording details dialog */}
            {detailsDialogOpen && detailsDialogRecording && (
                <Dialog open onOpenChange={setDetailsDialogOpen}>
                    <DialogContent size="lg" className="gap-0">
                        <DialogHeader>
                            <DialogTitle>{t("details.title")}</DialogTitle>
                            <DialogDescription>
                                {detailsDialogRecording.sessionName ?? ""}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6 p-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">
                                        {t("details.status")}
                                    </span>
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {formatRecordingStatus(
                                            detailsDialogRecording.status,
                                            (key) => t(key as never),
                                        )}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">
                                        {t("details.uploadStatus")}
                                    </span>
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {formatUploadStatus(
                                            detailsDialogRecording.uploadStatus,
                                            (key) => t(key as never),
                                        )}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">
                                        {t("details.duration")}
                                    </span>
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {formatRecordingDate(
                                            detailsDialogRecording.startedAt,
                                            locale,
                                        )}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">
                                        {t("details.size")}
                                    </span>
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {detailsDialogRecording.sizeBytes !== null
                                            ? detailsDialogRecording.sizeBytes > 0
                                                ? (() => {
                                                      const b =
                                                          detailsDialogRecording
                                                              .sizeBytes;
                                                      if (b < 1024)
                                                              return `${b} B`;
                                                      const kb = b / 1024;
                                                      if (kb < 1024)
                                                          return `${Math.round(kb)} KB`;
                                                      const mb = kb / 1024;
                                                      if (mb < 1024)
                                                          return `${Math.round(mb)} MB`;
                                                      return `${Math.round(
                                                          mb / 1024,
                                                      )} GB`;
                                                  })()
                                                : "—"
                                            : "—"}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-semibold text-gray-400 uppercase">
                                        {t("details.host")}
                                    </span>
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {detailsDialogRecording.startedByName ??
                                            "—"}
                                    </span>
                                </div>
                                {detailsDialogRecording.roomName && (
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs font-semibold text-gray-400 uppercase">
                                            {t("details.room")}
                                        </span>
                                        <span className="font-inter text-14 leading-5 text-gray-950">
                                            {detailsDialogRecording.roomName}
                                        </span>
                                    </div>
                                )}
                                {detailsDialogRecording.driveUrl && (
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs font-semibold text-gray-400 uppercase">
                                            {t("details.driveLink")}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="link"
                                            size="sm"
                                            onClick={() =>
                                                window.open(
                                                    detailsDialogRecording.driveUrl!,
                                                    "_blank",
                                                )
                                            }
                                        >
                                            {t("details.openInDrive")}
                                        </Button>
                                    </div>
                                )}
                                {typeof detailsDialogRecording.transcript === "string" && detailsDialogRecording.transcript && (
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs font-semibold text-gray-400 uppercase">
                                            {t("details.transcript")}
                                        </span>
                                        <p className="font-readex text-13 leading-5 text-text-muted truncate max-w-[400px]">
                                            {String(detailsDialogRecording.transcript)}
                                        </p>
                                    </div>
                                )}
                                {detailsDialogRecording.transcriptError && (
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs font-semibold text-gray-400 uppercase text-error-500">
                                            {t("details.transcriptError")}
                                        </span>
                                        <span className="font-readex text-13 leading-5 text-error-500 truncate max-w-[400px]">
                                            {detailsDialogRecording.transcriptError}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDetailsDialogOpen(false)}
                            >
                                {tCommon("close")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
                                                                                                                                                                                                                                                                                                                                                                 