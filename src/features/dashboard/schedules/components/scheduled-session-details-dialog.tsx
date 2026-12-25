"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";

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

import { formatScheduledSessionTimeRange } from "../data/schedules-data";
import { useScheduledSession } from "../hooks/use-scheduled-session";
import type { ScheduledSessionResource } from "../types";
import { getScheduleErrorMessage } from "../utils/schedules";

interface ScheduledSessionDetailsDialogProps {
    organizationId: string;
    sessionId: string;
    onClose: () => void;
}

export function ScheduledSessionDetailsDialog({
    organizationId,
    sessionId,
    onClose,
}: ScheduledSessionDetailsDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const tFeedback = useTranslations("dashboard.schedules.feedback");
    const locale = useLocale();
    const query = useScheduledSession(organizationId, sessionId);
    const session = query.data;
    const recordings = session?.recordings ?? [];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent size="lg" className="gap-0">
                <DialogHeader>
                    <DialogTitle>{t("sessions.detail.title")}</DialogTitle>
                    <DialogDescription>
                        {session?.localDate ?? t("sessions.detail.subtitle")}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="grid gap-6">
                    {query.isPending ? (
                        <div
                            role="status"
                            aria-label={t("sessions.loading")}
                            className="grid gap-3"
                        >
                            <div className="h-10 animate-pulse rounded-lg bg-muted" />
                            <div className="h-10 animate-pulse rounded-lg bg-muted" />
                            <div className="h-20 animate-pulse rounded-lg bg-muted" />
                        </div>
                    ) : null}
                    {query.isError ? (
                        <div role="alert" className="grid gap-3">
                            <p className="text-sm text-destructive">
                                {getScheduleErrorMessage(
                                    query.error,
                                    tFeedback,
                                    "sessionLoadFailed",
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

                    {session ? (
                        <>
                            <section className="grid gap-3">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {t("sessions.detail.session")}
                                </h3>
                                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                    <Detail label={t("sessions.detail.member")}>
                                        {session.membership?.user.name ??
                                            t("sessions.noMember")}
                                    </Detail>
                                    <Detail label={t("sessions.detail.state")}>
                                        {t(
                                            `sessions.states.${session.state}`,
                                        )}
                                    </Detail>
                                    <Detail label={t("sessions.detail.date")}>
                                        {session.localDate}
                                    </Detail>
                                    <Detail label={t("sessions.detail.time")}>
                                        {formatScheduledSessionTimeRange(
                                            session,
                                            locale,
                                        )}
                                    </Detail>
                                    <Detail
                                        label={t("sessions.detail.timezone")}
                                    >
                                        {session.timezone ??
                                            t("sessions.detail.notProvided")}
                                    </Detail>
                                    {session.exceptionId ? (
                                        <Detail
                                            label={t(
                                                "sessions.detail.exception",
                                            )}
                                        >
                                            {session.exceptionId}
                                        </Detail>
                                    ) : null}
                                </dl>
                            </section>

                            <section className="grid gap-3">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {t("sessions.detail.room")}
                                </h3>
                                {session.room ? (
                                    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                        <Detail
                                            label={t(
                                                "sessions.detail.roomName",
                                            )}
                                        >
                                            {session.room.name ??
                                                t(
                                                    "sessions.detail.notProvided",
                                                )}
                                        </Detail>
                                        {session.room.privacy != null ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.privacy",
                                                )}
                                            >
                                                {session.room.privacy}
                                            </Detail>
                                        ) : null}
                                        <RoomPermission
                                            label={t(
                                                "sessions.detail.guestsAllowed",
                                            )}
                                            value={session.room.guestsAllowed}
                                            allowedLabel={t(
                                                "sessions.detail.allowed",
                                            )}
                                            notAllowedLabel={t(
                                                "sessions.detail.notAllowed",
                                            )}
                                            notProvidedLabel={t(
                                                "sessions.detail.notProvided",
                                            )}
                                        />
                                        <RoomPermission
                                            label={t(
                                                "sessions.detail.microphoneAllowed",
                                            )}
                                            value={
                                                session.room.microphoneAllowed
                                            }
                                            allowedLabel={t(
                                                "sessions.detail.allowed",
                                            )}
                                            notAllowedLabel={t(
                                                "sessions.detail.notAllowed",
                                            )}
                                            notProvidedLabel={t(
                                                "sessions.detail.notProvided",
                                            )}
                                        />
                                        <RoomPermission
                                            label={t(
                                                "sessions.detail.cameraAllowed",
                                            )}
                                            value={session.room.cameraAllowed}
                                            allowedLabel={t(
                                                "sessions.detail.allowed",
                                            )}
                                            notAllowedLabel={t(
                                                "sessions.detail.notAllowed",
                                            )}
                                            notProvidedLabel={t(
                                                "sessions.detail.notProvided",
                                            )}
                                        />
                                        <RoomPermission
                                            label={t(
                                                "sessions.detail.screenShareAllowed",
                                            )}
                                            value={
                                                session.room.screenShareAllowed
                                            }
                                            allowedLabel={t(
                                                "sessions.detail.allowed",
                                            )}
                                            notAllowedLabel={t(
                                                "sessions.detail.notAllowed",
                                            )}
                                            notProvidedLabel={t(
                                                "sessions.detail.notProvided",
                                            )}
                                        />
                                        <RoomPermission
                                            label={t(
                                                "sessions.detail.recordingAllowed",
                                            )}
                                            value={
                                                session.room.recordingAllowed
                                            }
                                            allowedLabel={t(
                                                "sessions.detail.allowed",
                                            )}
                                            notAllowedLabel={t(
                                                "sessions.detail.notAllowed",
                                            )}
                                            notProvidedLabel={t(
                                                "sessions.detail.notProvided",
                                            )}
                                        />
                                    </dl>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        {session.room === null
                                            ? t("sessions.noRoom")
                                            : t(
                                                  "sessions.detail.roomUnavailable",
                                              )}
                                    </p>
                                )}
                            </section>

                            {session.policy ? (
                                <section className="grid gap-3">
                                    <h3 className="text-sm font-semibold text-foreground">
                                        {t("sessions.detail.policy")}
                                    </h3>
                                    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                        {session.policy.name ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.policyName",
                                                )}
                                            >
                                                {session.policy.name}
                                            </Detail>
                                        ) : null}
                                        {session.policy.startTime ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.startTime",
                                                )}
                                            >
                                                {session.policy.startTime}
                                            </Detail>
                                        ) : null}
                                        {session.policy.endTime ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.endTime",
                                                )}
                                            >
                                                {session.policy.endTime}
                                            </Detail>
                                        ) : null}
                                        {session.policy.graceMinutes != null ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.graceMinutes",
                                                )}
                                            >
                                                {session.policy.graceMinutes}
                                            </Detail>
                                        ) : null}
                                        {session.policy.breakMinutes != null ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.breakMinutes",
                                                )}
                                            >
                                                {session.policy.breakMinutes}
                                            </Detail>
                                        ) : null}
                                        {session.policy.breakWindowMinutes !=
                                        null ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.breakWindowMinutes",
                                                )}
                                            >
                                                {
                                                    session.policy
                                                        .breakWindowMinutes
                                                }
                                            </Detail>
                                        ) : null}
                                        {session.policy.minAttendanceMinutes !=
                                        null ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.minAttendanceMinutes",
                                                )}
                                            >
                                                {
                                                    session.policy
                                                        .minAttendanceMinutes
                                                }
                                            </Detail>
                                        ) : null}
                                        {session.policy.breaks ? (
                                            <Detail
                                                label={t(
                                                    "sessions.detail.breaks",
                                                )}
                                            >
                                                {session.policy.breaks.length
                                                    ? session.policy.breaks
                                                          .map(
                                                              (item) =>
                                                                  `${item.start}–${item.end}`,
                                                          )
                                                          .join(", ")
                                                    : t(
                                                          "sessions.detail.noBreaks",
                                                      )}
                                            </Detail>
                                        ) : null}
                                    </dl>
                                </section>
                            ) : null}

                            <section className="grid gap-3">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {t("sessions.detail.recordings")}
                                </h3>
                                {session.recordings === undefined ||
                                session.recordings === null ? (
                                    <p className="text-sm text-muted-foreground">
                                        {t(
                                            "sessions.detail.recordingsUnavailable",
                                        )}
                                    </p>
                                ) : recordings.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        {t("sessions.detail.noRecordings")}
                                    </p>
                                ) : (
                                    <ul className="grid gap-3">
                                        {recordings.map(
                                            (recording, index) => (
                                                <li
                                                    key={
                                                        recording.id ??
                                                        `${session.id}-recording-${index}`
                                                    }
                                                    className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-2"
                                                >
                                                    {recording.id ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.recordingId",
                                                            )}
                                                        >
                                                            {recording.id}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.roomName ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.recordingRoom",
                                                            )}
                                                        >
                                                            {
                                                                recording.roomName
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.status ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.recordingStatus",
                                                            )}
                                                        >
                                                            {recording.status}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.startedAt ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.startedAt",
                                                            )}
                                                        >
                                                            {recording.startedAt}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.endedAt ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.endedAt",
                                                            )}
                                                        >
                                                            {recording.endedAt}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.durationSeconds !=
                                                    null ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.duration",
                                                            )}
                                                        >
                                                            {t(
                                                                "sessions.detail.seconds",
                                                                {
                                                                    seconds:
                                                                        recording.durationSeconds,
                                                                },
                                                            )}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.uploadStatus ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.uploadStatus",
                                                            )}
                                                        >
                                                            {
                                                                recording.uploadStatus
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.uploadAttempts !=
                                                    null ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.uploadAttempts",
                                                            )}
                                                        >
                                                            {
                                                                recording.uploadAttempts
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.uploadProgress !=
                                                    null ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.uploadProgress",
                                                            )}
                                                        >
                                                            {recording.uploadProgress}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.nextAttemptAt ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.nextAttemptAt",
                                                            )}
                                                        >
                                                            {
                                                                recording.nextAttemptAt
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.uploadedAt ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.uploadedAt",
                                                            )}
                                                        >
                                                            {recording.uploadedAt}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.transcriptStatus ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.transcriptStatus",
                                                            )}
                                                        >
                                                            {
                                                                recording.transcriptStatus
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.transcribedAt ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.transcribedAt",
                                                            )}
                                                        >
                                                            {
                                                                recording.transcribedAt
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                    {recording.sizeBytes !=
                                                    null ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.sizeBytes",
                                                            )}
                                                        >
                                                            {recording.sizeBytes}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.driveFileId ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.driveFileId",
                                                            )}
                                                        >
                                                            {recording.driveFileId}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.driveUrl ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.driveUrl",
                                                            )}
                                                        >
                                                            {recording.driveUrl}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.stopReason ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.stopReason",
                                                            )}
                                                        >
                                                            {recording.stopReason}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.lastError ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.lastError",
                                                            )}
                                                        >
                                                            {recording.lastError}
                                                        </Detail>
                                                    ) : null}
                                                    {recording.transcriptError ? (
                                                        <Detail
                                                            label={t(
                                                                "sessions.detail.transcriptError",
                                                            )}
                                                        >
                                                            {
                                                                recording.transcriptError
                                                            }
                                                        </Detail>
                                                    ) : null}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                            </section>
                        </>
                    ) : null}
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t("dialog.cancel")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function RoomPermission({
    label,
    value,
    allowedLabel,
    notAllowedLabel,
    notProvidedLabel,
}: {
    label: string;
    value: boolean | null | undefined;
    allowedLabel: string;
    notAllowedLabel: string;
    notProvidedLabel: string;
}) {
    if (value === undefined) return null;
    return (
        <Detail label={label}>
            {value === null
                ? notProvidedLabel
                : value
                  ? allowedLabel
                  : notAllowedLabel}
        </Detail>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0 border-b border-border/70 pb-3">
            <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
            <dd className="wrap-break-word text-sm font-medium text-foreground">
                {children}
            </dd>
        </div>
    );
}
