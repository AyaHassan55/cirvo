"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { UploadStatusPill } from "./upload-status-pill";
import { DriveIcon } from "./drive-icon";
import { useDrive, useDriveConnect, useDriveDisconnect } from "../hooks/use-drive";
import {
    formatRecordingDate,
    isIntegrationConnected,
    isIntegrationError,
} from "../utils/recordings";
import { cn } from "@/lib/utils";

const OUTLINE_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-base font-medium leading-none text-gray-400";

interface DriveConnectionCardProps {
    organizationId: string | null;
    isAdmin: boolean;
    onConnected?: () => void;
}

export function DriveConnectionCard({
    organizationId,
    isAdmin,
    onConnected,
}: DriveConnectionCardProps) {
    const t = useTranslations("dashboard.recordings");
    const tFeedback = useTranslations("dashboard.recordings.feedback");
    const locale = useLocale();

    const query = useDrive(organizationId ?? "");
    const connectDrive = useDriveConnect(organizationId ?? "");
    const disconnectDrive = useDriveDisconnect(organizationId ?? "");

    const drive = query.data;
    const isConnected = isIntegrationConnected(drive?.state);
    const hasError = isIntegrationError(drive?.state);

    const [folderName, setFolderName] = useState("");
    const [connectDialogOpen, setConnectDialogOpen] = useState(false);
    const [disconnectConfirmOpen, setDisconnectConfirmOpen] = useState(false);

    const handleConnect = async () => {
        if (!isAdmin) return;
        setConnectDialogOpen(true);
    };

    const handleConfirmConnect = async () => {
        if (!isAdmin) return;
        try {
            await connectDrive.connectDrive({
                folderName: folderName.trim() || undefined,
                returnPath: typeof window !== "undefined" ? window.location.pathname : undefined,
            });
            setConnectDialogOpen(false);
            setFolderName("");
            void onConnected?.();
        } catch {
            // Error toast already shown by the hook
        }
    };

    const handleDisconnect = async () => {
        if (!isAdmin) return;
        setDisconnectConfirmOpen(true);
    };

    const handleConfirmDisconnect = async () => {
        if (!isAdmin) return;
        try {
            await disconnectDrive.disconnectDrive();
            setDisconnectConfirmOpen(false);
        } catch {
            // Error toast already shown by the hook
        }
    };

    return (
        <div className="flex min-h-[138px] flex-wrap items-center gap-3.5 rounded-24 border border-dashboard-students-border bg-card p-[18px]">
            <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-dashboard-recordings-tile"
            >
                <DriveIcon
                    className={cn(
                        "size-5 text-dashboard-chart-blue",
                        isConnected && "text-dashboard-members-active",
                        hasError && "text-dashboard-students-danger",
                    )}
                />
            </span>

            <div className="flex min-w-[220px] flex-1 flex-col gap-[3px]">
                <span className="font-inter text-14 leading-5 font-medium text-gray-950">
                    {t("drive.title")}
                </span>
                <span className="font-inter text-14 leading-5 text-gray-400">
                    {drive && drive.accountEmail ? (
                        <>
                            <span dir="ltr">{drive.accountEmail}</span>
                            <span aria-hidden className="mx-1 inline-block rtl:-scale-x-100">
                                →
                            </span>
                            <span dir="ltr">
                                {drive.folderName ?? t("drive.folderNotSet")}
                            </span>
                        </>
                    ) : hasError ? (
                        <span className="text-error-500">
                            {drive?.lastError ?? t("drive.connectionError")}
                        </span>
                    ) : (
                        t("drive.disconnected")
                    )}
                </span>
                {drive && drive.connectedAt && isConnected && (
                    <span className="font-readex text-11 leading-4 text-gray-400">
                        {t("drive.connectedAt", {
                            date: formatRecordingDate(drive.connectedAt, locale),
                        })}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
                {isAdmin ? (
                    <>
                        {isConnected ? (
                            <UploadStatusPill tone="success" className="h-[27px]">
                                {t("drive.connected")}
                            </UploadStatusPill>
                        ) : hasError ? (
                            <UploadStatusPill tone="danger" className="h-[27px]">
                                {t("drive.error")}
                            </UploadStatusPill>
                        ) : (
                            <UploadStatusPill tone="warning" className="h-[27px]">
                                {t("drive.disconnected")}
                            </UploadStatusPill>
                        )}
                        <div className="flex flex-wrap items-center gap-3.5">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={connectDrive.isPending}
                                className={cn(
                                    OUTLINE_BUTTON_CLASS,
                                    "min-w-[152px]",
                                )}
                                onClick={handleConnect}
                                isLoading={connectDrive.isPending}
                                loadingText={tFeedback("connecting")}
                            >
                                {t("drive.connect")}
                            </Button>
                            {isConnected && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={disconnectDrive.isPending}
                                    className={cn(
                                        OUTLINE_BUTTON_CLASS,
                                        "min-w-[129px]",
                                    )}
                                    onClick={handleDisconnect}
                                    isLoading={disconnectDrive.isPending}
                                    loadingText={tFeedback("disconnecting")}
                                >
                                    {t("drive.disconnect")}
                                </Button>
                            )}
                            {isConnected && drive?.folderUrl && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        if (drive.folderUrl) {
                                            window.open(drive.folderUrl, "_blank");
                                        }
                                    }}
                                    className="h-9 px-2.5"
                                >
                                    <Link size={16} aria-hidden />
                                    <span className="hidden sm:inline">
                                        {t("drive.openInDrive")}
                                    </span>
                                </Button>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <UploadStatusPill
                            tone={
                                isConnected
                                    ? "success"
                                    : hasError
                                      ? "danger"
                                      : "info"
                            }
                            className="h-[27px]"
                        >
                            {isConnected
                                ? t("drive.connected")
                                : hasError
                                  ? t("drive.error")
                                  : t("drive.disconnected")}
                        </UploadStatusPill>
                    </>
                )}
            </div>

            {connectDialogOpen && (
                <Dialog open onOpenChange={setConnectDialogOpen}>
                    <DialogContent size="sm" className="gap-3">
                        <DialogHeader>
                            <DialogTitle>{t("drive.connectFolder")}</DialogTitle>
                            <DialogDescription>
                                {t("drive.connectFolderDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-3">
                            <Input
                                type="text"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                placeholder={t("drive.folderNamePlaceholder")}
                                maxLength={120}
                                disabled={connectDrive.isPending}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConnectDialogOpen(false)}
                                disabled={connectDrive.isPending}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={handleConfirmConnect}
                                disabled={connectDrive.isPending}
                                isLoading={connectDrive.isPending}
                                loadingText={tFeedback("connecting")}
                            >
                                {t("drive.connect")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {disconnectConfirmOpen && (
                <Dialog open onOpenChange={setDisconnectConfirmOpen}>
                    <DialogContent size="sm" className="gap-3">
                        <DialogHeader>
                            <DialogTitle>{t("drive.disconnectTitle")}</DialogTitle>
                            <DialogDescription>
                                {t("drive.disconnectDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDisconnectConfirmOpen(false)}
                                disabled={disconnectDrive.isPending}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleConfirmDisconnect}
                                disabled={disconnectDrive.isPending}
                                isLoading={disconnectDrive.isPending}
                                loadingText={tFeedback("disconnecting")}
                            >
                                {t("drive.disconnect")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
