"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { useCleanupAttendanceHistory } from "../hooks/use-review-and-cleanup";
import type { AttendanceCleanupSummary } from "../types";

interface AttendanceCleanupSectionProps {
    organizationId: string | null;
}

export function AttendanceCleanupSection({
    organizationId,
}: AttendanceCleanupSectionProps) {
    const t = useTranslations("dashboardAttendance.cleanup");
    const { cleanupAttendanceHistory, isPending } =
        useCleanupAttendanceHistory(organizationId);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [result, setResult] = useState<AttendanceCleanupSummary | null>(
        null,
    );

    const closeConfirm = () => {
        if (isPending) return;
        setConfirmOpen(false);
    };

    const handleConfirm = async () => {
        if (isPending) return;
        try {
            const summary = await cleanupAttendanceHistory();
            setResult(summary);
            setConfirmOpen(false);
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
                <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                    {t("title")}
                </h2>
                <p className="font-inter text-14 leading-5 text-gray-400">
                    {t("subtitle")}
                </p>
                <p className="font-inter text-13 font-medium text-[#c42b2b]">
                    {t("warning")}
                </p>
            </div>

            <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmOpen(true)}
                className="h-10 shrink-0 gap-2"
            >
                <Trash2 aria-hidden className="size-4" />
                {t("deleteButton")}
            </Button>

            <Dialog
                open={confirmOpen}
                onOpenChange={(open) => {
                    if (!open) closeConfirm();
                }}
            >
                <DialogContent size="sm">
                    <DialogHeader>
                        <DialogTitle>{t("dialogTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("dialogDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="hidden" />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeConfirm}
                            disabled={isPending}
                        >
                            {t("cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleConfirm()}
                            isLoading={isPending}
                            loadingText={t("deleting")}
                        >
                            {t("confirm")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={result !== null}
                onOpenChange={(open) => {
                    if (!open) setResult(null);
                }}
            >
                <DialogContent size="sm">
                    <DialogHeader>
                        <DialogTitle>{t("resultTitle")}</DialogTitle>
                        <DialogDescription>{t("resultBefore", {
                            before: result?.before ?? "—",
                        })}</DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-2">
                        {result ? (
                            <ul className="flex flex-col gap-2 rounded-[10px] bg-[#f7f9fe] p-4 font-inter text-14 text-gray-950">
                                <li>
                                    {t("resultSessions", {
                                        count: result.sessions,
                                    })}
                                </li>
                                <li>
                                    {t("resultPresence", {
                                        count: result.presence,
                                    })}
                                </li>
                                <li>
                                    {t("resultEvents", {
                                        count: result.events,
                                    })}
                                </li>
                            </ul>
                        ) : null}
                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setResult(null)}
                        >
                            {t("close")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
