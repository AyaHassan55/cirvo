"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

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

import { useSchedule } from "../hooks/use-schedule";
import { useEndSchedule } from "../hooks/use-end-schedule";
import type { ScheduleResource } from "../types";
import { getScheduleErrorMessage } from "../utils/schedules";

interface ScheduleDetailsDialogProps {
    organizationId: string;
    scheduleId: string;
    onClose: () => void;
    onEdit: (schedule: ScheduleResource) => void;
}

export function ScheduleDetailsDialog({
    organizationId,
    scheduleId,
    onClose,
    onEdit,
}: ScheduleDetailsDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const tFeedback = useTranslations("dashboard.schedules.feedback");
    const query = useSchedule(organizationId, scheduleId);
    const [confirmingEnd, setConfirmingEnd] = useState(false);
    const { endSchedule, isPending: isEnding } = useEndSchedule(
        organizationId,
        scheduleId,
    );
    const schedule = query.data;
    const roomDetails = schedule?.room
        ? Object.entries(schedule.room)
              .filter(
                  ([, value]) =>
                      typeof value === "string" ||
                      typeof value === "number" ||
                      typeof value === "boolean",
              )
              .map(([key, value]) => `${key}: ${String(value)}`)
              .join(", ")
        : "";

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !isEnding && onClose()}
        >
            <DialogContent size="lg" className="gap-0">
                <DialogHeader>
                    <DialogTitle>
                        {confirmingEnd
                            ? t("end.title")
                            : schedule?.name ?? t("detail.title")}
                    </DialogTitle>
                    <DialogDescription>
                        {confirmingEnd
                            ? t("end.description")
                            : schedule
                              ? t("kind.description", {
                                    kind:
                                        schedule.kind === "weekly"
                                            ? t("kind.weekly")
                                            : t("kind.oneOff"),
                                })
                              : t("detail.subtitle")}
                    </DialogDescription>
                </DialogHeader>

                {!confirmingEnd ? (
                    <DialogBody className="grid gap-4">
                        {query.isPending ? (
                            <div
                                className="grid gap-3"
                                aria-label={t("loading")}
                            >
                                <div className="h-10 animate-pulse rounded-lg bg-muted" />
                                <div className="h-10 animate-pulse rounded-lg bg-muted" />
                                <div className="h-20 animate-pulse rounded-lg bg-muted" />
                            </div>
                        ) : null}

                        {query.isError ? (
                            <div role="alert" className="grid gap-3">
                                <p className="text-14 text-destructive">
                                    {getScheduleErrorMessage(
                                        query.error,
                                        tFeedback,
                                        "loadFailed",
                                    )}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => void query.refetch()}
                                    isLoading={query.isFetching}
                                >
                                    {t("retry")}
                                </Button>
                            </div>
                        ) : null}

                        {schedule ? (
                            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                <Detail label={t("fields.kind")}>
                                    {schedule.kind === "weekly"
                                        ? t("kind.weekly")
                                        : t("kind.oneOff")}
                                </Detail>
                                <Detail label={t("fields.assignment")}>
                                    {schedule.membership?.user.name ??
                                        schedule.team?.name ??
                                        t("assignment.unassigned")}
                                </Detail>
                                {schedule.kind === "weekly" ? (
                                    <Detail label={t("fields.days")}>
                                        {schedule.days
                                            .map((day) => t(`days.${day}`))
                                            .join(", ")}
                                    </Detail>
                                ) : null}
                                <Detail label={t("fields.startsOn")}>
                                    {schedule.startsOn}
                                </Detail>
                                <Detail label={t("fields.endsOn")}>
                                    {schedule.endsOn ?? t("fields.noEndDate")}
                                </Detail>
                                <Detail label={t("fields.startTime")}>
                                    {schedule.startTime}
                                </Detail>
                                <Detail label={t("fields.endTime")}>
                                    {schedule.endTime}
                                </Detail>
                                <Detail label={t("fields.timezone")}>
                                    {schedule.timezone ??
                                        t("fields.organizationTimezone")}
                                </Detail>
                                <Detail label={t("fields.graceMinutes")}>
                                    {schedule.graceMinutes}
                                </Detail>
                                <Detail label={t("fields.minAttendance")}>
                                    {schedule.minAttendanceMinutes ??
                                        t("fields.notSet")}
                                </Detail>
                                <Detail label={t("fields.breakMinutes")}>
                                    {schedule.breakMinutes}
                                </Detail>
                                <Detail label={t("fields.room")}>
                                    {roomDetails || t("fields.noRoom")}
                                </Detail>
                                <Detail label={t("fields.breaks")}>
                                    {schedule.breaks.length > 0
                                        ? schedule.breaks
                                              .map(
                                                  (breakItem) =>
                                                      `${breakItem.start}–${breakItem.end}`,
                                              )
                                              .join(", ")
                                        : t("fields.noBreaks")}
                                </Detail>
                            </dl>
                        ) : null}
                    </DialogBody>
                ) : null}
                <DialogFooter>
                    {confirmingEnd ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isEnding}
                                onClick={() => setConfirmingEnd(false)}
                            >
                                {t("dialog.cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                isLoading={isEnding}
                                onClick={() => endSchedule(onClose)}
                            >
                                {t("end.confirm")}
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            {t("dialog.cancel")}
                        </Button>
                    )}
                    {schedule && !confirmingEnd ? (
                        <>
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={isEnding}
                                onClick={() => setConfirmingEnd(true)}
                            >
                                {t("end.action")}
                            </Button>
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={() => onEdit(schedule)}
                            >
                                {t("edit.open")}
                            </Button>
                        </>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0 border-b border-border/70 pb-3">
            <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
            <dd className="wrap-break-word text-sm font-medium text-foreground">
                {children}
            </dd>
        </div>
    );
}
