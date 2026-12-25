"use client";

import { Mic, MicOff, MonitorUp, Users } from "lucide-react";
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
import { cn } from "@/lib/utils";

import type { OfficeParticipant } from "../types/virtual-office.types";

interface HostControlsDialogProps {
    open: boolean;
    onClose: () => void;
    pending: boolean;
    muteAll: boolean;
    screenShare: boolean | null;
    participants: OfficeParticipant[];
    onMuteParticipant: (identity: string, muted: boolean) => void;
    onToggleMuteAll: () => void;
}

export function HostControlsDialog({
    open,
    onClose,
    pending,
    muteAll,
    screenShare,
    participants,
    onMuteParticipant,
    onToggleMuteAll,
}: HostControlsDialogProps) {
    const t = useTranslations("dashboardCommon.virtualOffice.hostControls");
    const remoteParticipants = participants.filter(
        (participant) => !participant.isLocal,
    );

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent size="md" className="gap-0">
                <DialogHeader>
                    <DialogTitle>{t("title")}</DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </DialogHeader>

                <DialogBody className="grid gap-4">
                    <section className="rounded-xl border border-border bg-muted/30 p-3">
                        <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                    <Users aria-hidden className="size-4" />
                                    {t("muteAllTitle")}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t("muteAllDescription")}
                                </p>
                            </div>

                            <Button
                                type="button"
                                variant={muteAll ? "outline" : "default"}
                                size="sm"
                                disabled={pending}
                                onClick={onToggleMuteAll}
                                className="shrink-0"
                            >
                                {muteAll ? (
                                    <Mic aria-hidden />
                                ) : (
                                    <MicOff aria-hidden />
                                )}
                                {muteAll
                                    ? t("unmuteAllAction")
                                    : t("muteAllAction")}
                            </Button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
                                    muteAll
                                        ? "border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-700 dark:bg-warning-950 dark:text-warning-300"
                                        : "border-border bg-background text-muted-foreground",
                                )}
                            >
                                {muteAll
                                    ? t("stateMutedAll")
                                    : t("stateNotMutedAll")}
                            </span>

                            {screenShare !== null ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 font-medium">
                                    <MonitorUp aria-hidden className="size-3" />
                                    {screenShare
                                        ? t("stateScreenShareAllowed")
                                        : t("stateScreenShareDisabled")}
                                </span>
                            ) : null}
                        </div>
                    </section>

                    <section className="grid gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                            {t("participantsTitle")}
                        </h3>

                        {remoteParticipants.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                                {t("participantsEmpty")}
                            </p>
                        ) : (
                            <div className="max-h-64 space-y-2 overflow-y-auto pe-1">
                                {remoteParticipants.map((participant) => {
                                    const muted = Boolean(participant.micMuted);
                                    return (
                                        <div
                                            key={participant.id}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-2.5"
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <div
                                                    className={cn(
                                                        "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
                                                        participant.avatarColor,
                                                    )}
                                                >
                                                    {participant.initials}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-foreground">
                                                        {participant.name}
                                                    </p>
                                                    <p className="truncate text-[11px] text-muted-foreground">
                                                        {participant.location}
                                                    </p>
                                                </div>
                                            </div>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={pending}
                                                onClick={() =>
                                                    onMuteParticipant(
                                                        participant.id,
                                                        !muted,
                                                    )
                                                }
                                                aria-label={
                                                    muted
                                                        ? t("unmuteParticipant", {
                                                              name: participant.name,
                                                          })
                                                        : t("muteParticipant", {
                                                              name: participant.name,
                                                          })
                                                }
                                            >
                                                {muted ? (
                                                    <Mic aria-hidden />
                                                ) : (
                                                    <MicOff aria-hidden />
                                                )}
                                                {muted
                                                    ? t("unmuteAction")
                                                    : t("muteAction")}
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </DialogBody>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t("close")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
