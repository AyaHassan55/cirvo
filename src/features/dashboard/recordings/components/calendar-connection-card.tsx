"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Calendar, Link } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { UploadStatusPill } from "./upload-status-pill";
import { useCalendar, useCalendarConnect, useCalendarDisconnect } from "../hooks/use-calendar";
import {
    formatRecordingDate,
    isIntegrationConnected,
    isIntegrationError,
} from "../utils/recordings";
import { cn } from "@/lib/utils";

const OUTLINE_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-base font-medium leading-none text-gray-400";

interface CalendarConnectionCardProps {
    organizationId: string | null;
}

export function CalendarConnectionCard({
    organizationId,
}: CalendarConnectionCardProps) {
    const t = useTranslations("dashboard.recordings");
    const tFeedback = useTranslations("dashboard.recordings.feedback");
    const locale = useLocale();

    const query = useCalendar(organizationId ?? "");
    const connectCalendar = useCalendarConnect(organizationId ?? "");
    const disconnectCalendar = useCalendarDisconnect(organizationId ?? "");

    const calendar = query.data;
    const isConnected = isIntegrationConnected(calendar?.state);
    const hasError = isIntegrationError(calendar?.state);

    const [connectDialogOpen, setConnectDialogOpen] = useState(false);
    const [disconnectConfirmOpen, setDisconnectConfirmOpen] = useState(false);

    const handleConnect = async () => {
        try {
            await connectCalendar.connectCalendar({
                returnPath:
                    typeof window !== "undefined"
                        ? window.location.pathname
                        : undefined,
            });
            setConnectDialogOpen(false);
        } catch {
            // Error toast already shown by the hook
        }
    };

    const handleDisconnect = async () => {
        setDisconnectConfirmOpen(true);
    };

    const handleConfirmDisconnect = async () => {
        try {
            await disconnectCalendar.disconnectCalendar();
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
                <Calendar
                    className={cn(
                        "size-5 text-dashboard-chart-blue",
                        isConnected && "text-dashboard-members-active",
                        hasError && "text-dashboard-students-danger",
                    )}
                    aria-hidden
                />
            </span>

            <div className="flex min-w-[220px] flex-1 flex-col gap-[3px]">
                <span className="font-inter text-14 leading-5 font-medium text-gray-950">
                    {t("calendar.title")}
                </span>
                <span className="font-inter text-14 leading-5 text-gray-400">
                    {calendar && calendar.accountEmail ? (
                        <span dir="ltr">{calendar.accountEmail}</span>
                    ) : hasError ? (
                        <span className="text-error-500">
                            {calendar?.lastError ?? t("calendar.connectionError")}
                        </span>
                    ) : (
                        t("calendar.disconnected")
                    )}
                </span>
                {calendar && calendar.lastSyncedAt && isConnected && (
                    <span className="font-readex text-11 leading-4 text-gray-400">
                        {t("calendar.lastSyncedAt", {
                            date: formatRecordingDate(calendar.lastSyncedAt, locale),
                        })}
                    </span>
                )}
                {calendar && calendar.connectedAt && isConnected && (
                    <span className="font-readex text-11 leading-4 text-gray-400">
                        {t("calendar.connectedAt", {
                            date: formatRecordingDate(calendar.connectedAt, locale),
                        })}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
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
                        ? t("calendar.connected")
                        : hasError
                          ? t("calendar.error")
                          : t("calendar.disconnected")}
                </UploadStatusPill>
                <div className="flex flex-wrap items-center gap-3.5">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={connectCalendar.isPending}
                        className={cn(OUTLINE_BUTTON_CLASS, "min-w-[152px]")}
                        onClick={() => setConnectDialogOpen(true)}
                        isLoading={connectCalendar.isPending}
                        loadingText={tFeedback("connecting")}
                    >
                        {t("calendar.connect")}
                    </Button>
                    {isConnected && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={disconnectCalendar.isPending}
                            className={cn(OUTLINE_BUTTON_CLASS, "min-w-[129px]")}
                            onClick={handleDisconnect}
                            isLoading={disconnectCalendar.isPending}
                            loadingText={tFeedback("disconnecting")}
                        >
                            {t("calendar.disconnect")}
                        </Button>
                    )}
                    {isConnected && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                if (typeof window !== "undefined") {
                                    window.open(
                                        "https://calendar.google.com",
                                        "_blank",
                                    );
                                }
                            }}
                            className="h-9 px-2.5"
                        >
                            <Link size={16} aria-hidden />
                            <span className="hidden sm:inline">
                                {t("calendar.openInCalendar")}
                            </span>
                        </Button>
                    )}
                </div>
            </div>

            {connectDialogOpen && (
                <Dialog open onOpenChange={setConnectDialogOpen}>
                    <DialogContent size="sm" className="gap-3">
                        <DialogHeader>
                            <DialogTitle>{t("calendar.connectTitle")}</DialogTitle>
                            <DialogDescription>
                                {t("calendar.connectDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConnectDialogOpen(false)}
                                disabled={connectCalendar.isPending}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={handleConnect}
                                disabled={connectCalendar.isPending}
                                isLoading={connectCalendar.isPending}
                                loadingText={tFeedback("connecting")}
                            >
                                {t("calendar.connect")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {disconnectConfirmOpen && (
                <Dialog open onOpenChange={setDisconnectConfirmOpen}>
                    <DialogContent size="sm" className="gap-3">
                        <DialogHeader>
                            <DialogTitle>
                                {t("calendar.disconnectTitle")}
                            </DialogTitle>
                            <DialogDescription>
                                {t("calendar.disconnectDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDisconnectConfirmOpen(false)}
                                disabled={disconnectCalendar.isPending}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleConfirmDisconnect}
                                disabled={disconnectCalendar.isPending}
                                isLoading={disconnectCalendar.isPending}
                                loadingText={tFeedback("disconnecting")}
                            >
                                {t("calendar.disconnect")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
