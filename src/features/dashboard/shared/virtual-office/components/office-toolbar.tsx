"use client";

import { motion } from "motion/react";
import {
    CameraOff,
    Hand,
    LogOut,
    Mic,
    MicOff,
    MonitorUp,
    ShieldCheck,
    StopCircle,
    Video,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const buttonClass =
    "flex size-9 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent sm:size-10";

const activeClass = "bg-primary-500 hover:bg-primary-500";

interface OfficeToolbarProps {
    onLeave?: () => void;
    micEnabled: boolean;
    cameraEnabled: boolean;
    screenSharing: boolean;
    handRaised: boolean;
    handPending?: boolean;
    canUseMedia: boolean;
    canRaiseHand: boolean;
    canScreenShare: boolean;
    mediaBusy: boolean;
    canManageMeeting: boolean;
    onToggleMic: () => void;
    onToggleCamera: () => void;
    onToggleScreenShare: () => void;
    onToggleHand: () => void;
    onOpenHostControls: () => void;
    isRecording?: boolean;
    recordingCanStart?: boolean;
    recordingPending?: boolean;
    onStartRecording?: () => void;
    onStopRecording?: () => void;
}

export function OfficeToolbar({
    onLeave,
    micEnabled,
    cameraEnabled,
    screenSharing,
    handRaised,
    handPending = false,
    canUseMedia,
    canRaiseHand,
    canScreenShare,
    mediaBusy,
    canManageMeeting,
    onToggleMic,
    onToggleCamera,
    onToggleScreenShare,
    onToggleHand,
    onOpenHostControls,
    isRecording = false,
    recordingCanStart = false,
    recordingPending = false,
    onStartRecording,
    onStopRecording,
}: OfficeToolbarProps) {
    const t = useTranslations("dashboardCommon.virtualOffice.toolbar");

    const mediaDisabled = !canUseMedia || mediaBusy;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-4 z-20 mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-1.5 rounded-2xl border border-white/10 bg-[#101633]/95 p-2 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:gap-2 sm:p-2.5"
        >
            <button
                type="button"
                onClick={onLeave}
                aria-label={t("leave")}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 sm:h-10 sm:px-3"
            >
                <LogOut size={15} aria-hidden />
                <span>{t("leave")}</span>
            </button>

            <span className="mx-1 h-6 w-px bg-white/15" aria-hidden />

            <button
                type="button"
                onClick={onToggleCamera}
                disabled={mediaDisabled}
                aria-label={cameraEnabled ? t("cameraOn") : t("cameraOff")}
                aria-pressed={cameraEnabled}
                className={cn(buttonClass, cameraEnabled && activeClass)}
            >
                {cameraEnabled ? (
                    <Video size={18} aria-hidden />
                ) : (
                    <CameraOff size={18} aria-hidden />
                )}
            </button>

            <button
                type="button"
                onClick={onToggleHand}
                disabled={!canRaiseHand || handPending}
                aria-label={
                    handRaised ? t("lowerHand") : t("raiseHand")
                }
                aria-pressed={handRaised}
                className={cn(buttonClass, handRaised && activeClass)}
            >
                <Hand size={18} aria-hidden />
            </button>

            <button
                type="button"
                onClick={onToggleScreenShare}
                disabled={mediaDisabled || !canScreenShare}
                aria-label={t("screenShare")}
                aria-pressed={screenSharing}
                title={
                    !canScreenShare ? t("screenShareUnavailable") : undefined
                }
                className={cn(buttonClass, screenSharing && activeClass)}
            >
                <MonitorUp size={18} aria-hidden />
            </button>

            <button
                type="button"
                onClick={
                    isRecording
                        ? onStopRecording
                        : onStartRecording
                }
                disabled={
                    !recordingCanStart ||
                    recordingPending ||
                    (isRecording && !onStopRecording)
                }
                aria-label={
                    isRecording
                        ? t("stopRecording")
                        : recordingCanStart
                          ? t("record")
                          : t("recordingUnavailable")
                }
                aria-pressed={isRecording}
                title={
                    !recordingCanStart
                        ? t("recordingUnavailable")
                        : undefined
                }
                className={cn(
                    buttonClass,
                    isRecording && "bg-red-500 hover:bg-red-600",
                )}
            >
                {isRecording ? (
                    <StopCircle size={18} aria-hidden />
                ) : (
                    <Video size={18} aria-hidden />
                )}
            </button>

            <button
                type="button"
                onClick={onToggleMic}
                disabled={mediaDisabled}
                aria-label={micEnabled ? t("mute") : t("unmute")}
                aria-pressed={micEnabled}
                className={cn(buttonClass, micEnabled && activeClass)}
            >
                {micEnabled ? (
                    <Mic size={18} aria-hidden />
                ) : (
                    <MicOff size={18} aria-hidden />
                )}
            </button>

            {canManageMeeting ? (
                <button
                    type="button"
                    onClick={onOpenHostControls}
                    aria-label={t("hostControls")}
                    title={t("hostControls")}
                    className={buttonClass}
                >
                    <ShieldCheck size={18} aria-hidden />
                </button>
            ) : null}
        </motion.div>
    );
}
