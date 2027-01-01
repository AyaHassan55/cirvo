"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
    AlertTriangle,
    Clock3,
    Loader2,
    LogIn,
    RefreshCw,
    WifiOff,
    X,
} from "lucide-react";
import { useTranslations } from "next-intl";

import officeImage from "@/assets/images/animate-img.svg";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

import type { OfficeActionError } from "../types/office-api.types";
import type { OfficeConnectionPhase } from "../types/office-connection.types";
import type { VirtualOfficeController } from "../hooks/use-virtual-office";
import { useRetryCountdown } from "../hooks/use-retry-countdown";
import {
    getOfficeErrorMessage,
    type OfficeTranslate,
} from "../utils/office-messages";
import { HostControlsDialog } from "./host-controls-dialog";
import { OfficeToolbar } from "./office-toolbar";
import { OnlineParticipants } from "./online-participants";
import { ParticipantVideo } from "./participant-video";
import { RoomIndicator } from "./room-indicator";

interface VirtualOfficeSceneProps {
    controller: VirtualOfficeController;
}

const BUSY_PHASE_LABEL: Partial<Record<OfficeConnectionPhase, string>> = {
    requesting_world_token: "connection.phases.requestingWorldToken",
    connecting_world: "connection.phases.connectingWorld",
    requesting_media_token: "connection.phases.requestingMediaToken",
    connecting_livekit: "connection.phases.connectingLivekit",
};

export function VirtualOfficeScene({ controller }: VirtualOfficeSceneProps) {
    const t = useTranslations("dashboardCommon.virtualOffice");
    const translate = useCallback<OfficeTranslate>(
        (key, values) => (t as unknown as OfficeTranslate)(key, values),
        [t],
    );

    const [hostDialogOpen, setHostDialogOpen] = useState(false);
    const [recordingDialogOpen, setRecordingDialogOpen] = useState(false);
    const [recordingConsentGiven, setRecordingConsentGiven] = useState(false);

    const phase = controller.phase;
    const isGuestWaiting = phase === "guest_waiting_admission";
    const isSessionExpired = phase === "session_expired";
    const isLeft = phase === "left";
    const isConnectionError = phase === "connection_error";
    const isBusy = phase in BUSY_PHASE_LABEL;

    const showOfficeUi =
        !isGuestWaiting && !isSessionExpired && !isLeft && !isConnectionError;

    const bootstrapError = controller.bootstrap.error;
    const primaryError: OfficeActionError | null =
        bootstrapError ??
        controller.world.error ??
        (controller.media.snapshot.phase === "error"
            ? controller.media.error
            : null);

    const primaryErrorMessage = primaryError
        ? getOfficeErrorMessage(translate, primaryError)
        : t("errors.server");

    const retryAvailableAt = bootstrapError
        ? null
        : (controller.world.retryAvailableAt ??
          controller.media.retryAvailableAt);
    const retrySeconds = useRetryCountdown(retryAvailableAt);
    const canRetryPrimary = isConnectionError && retrySeconds <= 0;

    const mediaRetrySeconds = useRetryCountdown(
        controller.media.retryAvailableAt,
    );
    const mediaErrorMessage = controller.media.error
        ? getOfficeErrorMessage(translate, controller.media.error)
        : null;
    const showMediaError =
        Boolean(mediaErrorMessage) &&
        !isConnectionError &&
        showOfficeUi &&
        !isBusy;

    const guestRetrySeconds = useRetryCountdown(
        controller.guest.retryAvailableAt,
    );
    const guestErrorMessage = controller.guest.error
        ? getOfficeErrorMessage(translate, controller.guest.error)
        : null;
    const showGuestError =
        Boolean(guestErrorMessage) &&
        controller.guest.error?.code !== "GUEST_NOT_ADMITTED";
    const canGuestCheck =
        !controller.guest.checking && guestRetrySeconds <= 0;

    const handleRetryPrimary = () => {
        if (!canRetryPrimary) return;
        if (bootstrapError) {
            controller.bootstrap.refetch();
            return;
        }
        controller.retryConnection();
    };

    const handleRetryMedia = () => {
        if (mediaRetrySeconds > 0) return;
        controller.retryConnection();
    };

    const localMediaExists = controller.mediaParticipants.some(
        (participant) => participant.isLocal,
    );

    const placeholderLocal = useMemo(() => {
        if (localMediaExists || !controller.localUser) return null;
        return {
            identity: controller.localUser.id,
            name: controller.localUser.name || t("you"),
            isLocal: true,
            isSpeaking: false,
            micEnabled: false,
            cameraEnabled: false,
            screenSharing: false,
            cameraTrack: null,
            screenTrack: null,
            audioTrack: null,
        };
    }, [localMediaExists, controller.localUser, t]);

    const mediaTiles = controller.mediaParticipants.length > 0
        ? controller.mediaParticipants
        : placeholderLocal
          ? [placeholderLocal]
          : [];

    const busyLabelKey = BUSY_PHASE_LABEL[phase];

    return (
        <section
            id="virtual-office-scene"
            className="relative isolate aspect-[4/3] min-h-[420px] w-full overflow-hidden rounded-16 bg-[#14226B] shadow-sm sm:aspect-[3/2] sm:min-h-0"
        >
            {/* Animated office illustration exported from Figma. */}
            <Image
                src={officeImage}
                alt=""
                fill
                priority
                unoptimized
                sizes="100vw"
                className="pointer-events-none select-none object-cover"
            />

            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#14226B]/10 via-transparent to-[#14226B]/20"
            />

            {showOfficeUi ? (
                <motion.div
                    key={controller.resetKey}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <OnlineParticipants
                        participants={controller.participants}
                    />

                    <RoomIndicator
                        roomName={controller.currentRoomName}
                        workspaceName={controller.workspaceName}
                        phase={phase}
                    />

                    {mediaTiles.length > 0 ? (
                        <div className="absolute inset-x-3 bottom-24 z-10 mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#101633]/90 p-2 shadow-xl backdrop-blur-md sm:bottom-28 sm:gap-2.5 sm:p-2.5">
                            <AnimatePresence initial={false} mode="popLayout">
                                {mediaTiles.map((participant) => (
                                    <ParticipantVideo
                                        key={participant.identity}
                                        identity={participant.identity}
                                        name={participant.name}
                                        label={
                                            participant.isLocal
                                                ? t("you")
                                                : undefined
                                        }
                                        isLocal={participant.isLocal}
                                        isSpeaking={participant.isSpeaking}
                                        micEnabled={participant.micEnabled}
                                        cameraEnabled={
                                            participant.cameraEnabled
                                        }
                                        screenSharing={
                                            participant.screenSharing
                                        }
                                        cameraTrack={participant.cameraTrack}
                                        screenTrack={participant.screenTrack}
                                        audioTrack={participant.audioTrack}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : null}

                    <OfficeToolbar
                        onLeave={controller.leave.request}
                        micEnabled={controller.media.snapshot.localMicEnabled}
                        cameraEnabled={
                            controller.media.snapshot.localCameraEnabled
                        }
                        screenSharing={
                            controller.media.snapshot.localScreenShareEnabled
                        }
                        handRaised={controller.hand.raised}
                        handPending={controller.hand.pending}
                        canUseMedia={controller.canUseMedia}
                        canRaiseHand={controller.canRaiseHand}
                        canScreenShare={
                            controller.media.snapshot.canScreenShare
                        }
                        mediaBusy={controller.controls.mediaBusy}
                        canManageMeeting={
                            controller.host.available &&
                            !controller.controls.mediaActionPending
                        }
                        onToggleMic={controller.controls.toggleMic}
                        onToggleCamera={controller.controls.toggleCamera}
                        onToggleScreenShare={
                            controller.controls.toggleScreenShare
                        }
                        onToggleHand={controller.hand.toggle}
                        onOpenHostControls={() => setHostDialogOpen(true)}
                        isRecording={controller.recording.isActive}
                        recordingCanStart={controller.recording.canStart}
                        recordingPending={controller.recording.isPending}
                        onStartRecording={
                            controller.recording.dialogOpen
                                ? undefined
                                : () => {
                                      setRecordingConsentGiven(false);
                                      setRecordingDialogOpen(true);
                                  }
                        }
                        onStopRecording={controller.recording.stop}
                    />

                    {/* Movement hint */}
                    <div className="absolute end-3 bottom-3 z-10 hidden max-w-[250px] rounded-xl border border-white/10 bg-[#101633]/90 px-3 py-2 text-[11px] leading-4 text-white/60 shadow-lg backdrop-blur-md lg:block">
                        {t("instructions")}
                    </div>
                </motion.div>
            ) : null}

            {/* Connection / token / LiveKit connection progress */}
            <AnimatePresence>
                {isBusy && busyLabelKey ? (
                    <motion.div
                        key="busy-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 z-20 flex items-center justify-center bg-[#101633]/45 p-4 backdrop-blur-[2px]"
                        role="status"
                        aria-live="polite"
                    >
                        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#101633]/95 px-4 py-3 text-white shadow-2xl">
                            <Loader2
                                aria-hidden
                                className="size-5 animate-spin text-sky-300"
                            />
                            <span className="text-xs font-medium sm:text-sm">
                                {t(busyLabelKey as never)}
                            </span>
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            {/* LiveKit reconnecting indicator */}
            <AnimatePresence>
                {phase === "reconnecting" && showOfficeUi ? (
                    <motion.div
                        key="reconnecting"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute inset-x-0 top-16 z-20 mx-auto flex w-fit items-center gap-2 rounded-full border border-white/10 bg-[#101633]/95 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl backdrop-blur-md sm:top-20"
                        role="status"
                        aria-live="polite"
                    >
                        <Loader2
                            aria-hidden
                            className="size-3.5 animate-spin text-amber-300"
                        />
                        {t("connection.phases.reconnecting")}
                    </motion.div>
                ) : null}
            </AnimatePresence>

            {/* Non-blocking media error banner (permission, rate limit, etc.) */}
            <AnimatePresence>
                {showMediaError && mediaErrorMessage ? (
                    <motion.div
                        key="media-error"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute inset-x-3 top-16 z-20 mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-2 rounded-xl border border-amber-300/25 bg-[#101633]/95 px-3 py-2 text-white shadow-xl backdrop-blur-md sm:top-20"
                        role="alert"
                    >
                        <AlertTriangle
                            aria-hidden
                            className="size-4 shrink-0 text-amber-300"
                        />
                        <span className="truncate text-[11px] font-medium sm:text-xs">
                            {mediaErrorMessage}
                        </span>
                        <Button
                            type="button"
                            size="xs"
                            variant="secondary"
                            disabled={mediaRetrySeconds > 0}
                            onClick={handleRetryMedia}
                            className="shrink-0"
                        >
                            <RefreshCw aria-hidden />
                            {mediaRetrySeconds > 0
                                ? t("retryIn", { seconds: mediaRetrySeconds })
                                : t("retry")}
                        </Button>
                        <button
                            type="button"
                            onClick={controller.media.clearError}
                            aria-label={t("dismiss")}
                            className="rounded-md p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <X aria-hidden className="size-3.5" />
                        </button>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            {/* Guest waiting for host admission */}
            <AnimatePresence>
                {isGuestWaiting ? (
                    <SceneOverlay key="guest-waiting">
                        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <Clock3 aria-hidden className="size-5" />
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-slate-900">
                            {t("guest.waitingTitle")}
                        </h3>
                        <p className="mt-2 text-sm leading-5 text-slate-500">
                            {t("guest.waitingDescription")}
                        </p>

                        {showGuestError ? (
                            <p
                                role="alert"
                                className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700"
                            >
                                {guestErrorMessage}
                            </p>
                        ) : null}

                        <div className="mt-4 flex flex-col items-center gap-2">
                            <Button
                                type="button"
                                onClick={controller.guest.checkAdmission}
                                disabled={!canGuestCheck}
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                            >
                                {controller.guest.checking ? (
                                    <Loader2
                                        aria-hidden
                                        className="animate-spin"
                                    />
                                ) : (
                                    <RefreshCw aria-hidden />
                                )}
                                {controller.guest.checking
                                    ? t("guest.checking")
                                    : t("guest.checkAdmission")}
                            </Button>
                            {guestRetrySeconds > 0 ? (
                                <p className="text-[11px] text-slate-500">
                                    {t("retryIn", {
                                        seconds: guestRetrySeconds,
                                    })}
                                </p>
                            ) : null}
                        </div>
                    </SceneOverlay>
                ) : null}
            </AnimatePresence>

            {/* World / bootstrap connection error */}
            <AnimatePresence>
                {isConnectionError ? (
                    <SceneOverlay key="connection-error">
                        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                            <WifiOff aria-hidden className="size-5" />
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-slate-900">
                            {t("connection.errorTitle")}
                        </h3>
                        <p
                            role="alert"
                            className="mt-2 text-sm leading-5 text-slate-500"
                        >
                            {primaryErrorMessage}
                        </p>
                        <div className="mt-4 flex flex-col items-center gap-2">
                            <Button
                                type="button"
                                onClick={handleRetryPrimary}
                                disabled={!canRetryPrimary}
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                            >
                                {bootstrapError &&
                                controller.bootstrap.isFetching ? (
                                    <Loader2
                                        aria-hidden
                                        className="animate-spin"
                                    />
                                ) : (
                                    <RefreshCw aria-hidden />
                                )}
                                {retrySeconds > 0
                                    ? t("retryIn", {
                                          seconds: retrySeconds,
                                      })
                                    : t("retry")}
                            </Button>
                        </div>
                    </SceneOverlay>
                ) : null}
            </AnimatePresence>

            {/* Session expired */}
            <AnimatePresence>
                {isSessionExpired ? (
                    <SceneOverlay key="session-expired">
                        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                            <LogIn aria-hidden className="size-5" />
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-slate-900">
                            {t("session.title")}
                        </h3>
                        <p className="mt-2 text-sm leading-5 text-slate-500">
                            {controller.kind === "guest"
                                ? t("session.guestDescription")
                                : t("errors.sessionExpired")}
                        </p>
                        <div className="mt-4 flex justify-center">
                            <Button
                                asChild
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                            >
                                <Link href="/login">
                                    {t("session.loginAction")}
                                </Link>
                            </Button>
                        </div>
                    </SceneOverlay>
                ) : null}
            </AnimatePresence>

            {/* Left office */}
            <AnimatePresence>
                {isLeft ? (
                    <SceneOverlay key="left-office">
                        <h3 className="text-base font-semibold text-slate-900">
                            {t("left.title")}
                        </h3>
                        <p className="mt-2 text-sm leading-5 text-slate-500">
                            {t("left.description")}
                        </p>
                        <div className="mt-4 flex justify-center">
                            <Button
                                type="button"
                                onClick={controller.leave.rejoin}
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                            >
                                <LogIn aria-hidden />
                                {t("left.rejoin")}
                            </Button>
                        </div>
                    </SceneOverlay>
                ) : null}
            </AnimatePresence>

            {/* Leave confirmation */}
            <AnimatePresence>
                {controller.leave.confirmOpen ? (
                    <SceneOverlay key="leave-confirm">
                        <h3 className="text-base font-semibold text-slate-900">
                            {t("leaveTitle")}
                        </h3>
                        <p className="mt-2 text-sm leading-5 text-slate-500">
                            {t("leaveDescription")}
                        </p>
                        <div className="mt-4 flex justify-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={controller.leave.cancel}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={controller.leave.confirm}
                            >
                                {t("confirmLeave")}
                            </Button>
                        </div>
                    </SceneOverlay>
                ) : null}
            </AnimatePresence>

            <HostControlsDialog
                open={hostDialogOpen}
                onClose={() => setHostDialogOpen(false)}
                pending={controller.host.pending}
                muteAll={controller.host.muteAll}
                screenShare={controller.host.screenShare}
                participants={controller.participants}
                onMuteParticipant={controller.host.muteParticipant}
                onToggleMuteAll={controller.host.toggleMuteAll}
            />

            {recordingDialogOpen && controller.recording.pendingRoom && (
                <Dialog open onOpenChange={setRecordingDialogOpen}>
                    <DialogContent size="sm" className="gap-4">
                        <DialogHeader>
                            <DialogTitle>{t("toolbar.record")}</DialogTitle>
                            <DialogDescription>
                                {t("recordingConsent", {
                                    room: controller.recording.pendingRoom
                                        .roomName,
                                })}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex items-start gap-3">
                            <input
                                id="office-recording-consent"
                                type="checkbox"
                                checked={recordingConsentGiven}
                                onChange={(e) =>
                                    setRecordingConsentGiven(e.target.checked)
                                }
                                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <label
                                htmlFor="office-recording-consent"
                                className="text-sm leading-5 text-gray-700"
                            >
                                {t("recordingConsentLabel")}
                            </label>
                        </div>
                        <p className="text-sm leading-5 text-text-muted">
                            {t("recordingConsentNote")}
                        </p>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setRecordingDialogOpen(false)}
                                disabled={controller.recording.isPending}
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={() => {
                                    void controller.recording.confirmStart();
                                    setRecordingDialogOpen(false);
                                }}
                                disabled={
                                    !recordingConsentGiven ||
                                    controller.recording.isPending
                                }
                                isLoading={controller.recording.isPending}
                            >
                                {t("toolbar.record")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </section>
    );
}

interface SceneOverlayProps {
    children: React.ReactNode;
}

function SceneOverlay({ children }: SceneOverlayProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#101633]/80 p-4 backdrop-blur-sm"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                    "w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-6",
                )}
            >
                {children}
            </motion.div>
        </motion.div>
    );
}
