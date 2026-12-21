"use client";

import { useState } from "react";
import {
    CameraOff,
    Hand,
    LogOut,
    Mic,
    MicOff,
    MonitorUp,
    Square,
    Video,
} from "lucide-react";
import { useTranslations } from "next-intl";

interface OfficeToolbarProps {
    onLeave?: () => void;
}

export function OfficeToolbar({ onLeave }: OfficeToolbarProps) {
    const t = useTranslations("dashboardCommon.virtualOffice.toolbar");

    const [micEnabled, setMicEnabled] = useState(false);
    const [cameraEnabled, setCameraEnabled] = useState(true);
    const [screenSharing, setScreenSharing] = useState(false);
    const [handRaised, setHandRaised] = useState(false);
    const [recording, setRecording] = useState(false);

    const buttonClass =
        "flex size-9 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white sm:size-10";

    return (
        <div className="absolute inset-x-0 bottom-4 z-20 mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-1.5 rounded-2xl border border-white/10 bg-[#101633]/95 p-2 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:gap-2 sm:p-2.5">
            <button
                type="button"
                onClick={onLeave}
                aria-label={t("leave")}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 sm:h-10 sm:px-3"
            >
                <LogOut size={15} />
                <span>{t("leave")}</span>
            </button>

            <span className="mx-1 h-6 w-px bg-white/15" />

            <button
                type="button"
                onClick={() => setCameraEnabled((value) => !value)}
                aria-label={cameraEnabled ? t("cameraOn") : t("cameraOff")}
                aria-pressed={cameraEnabled}
                className={buttonClass}
            >
                {cameraEnabled ? (
                    <Video size={18} />
                ) : (
                    <CameraOff size={18} />
                )}
            </button>

            <button
                type="button"
                onClick={() => setHandRaised((value) => !value)}
                aria-label={t("raiseHand")}
                aria-pressed={handRaised}
                className={`${buttonClass} ${handRaised ? "bg-primary-500" : ""}`}
            >
                <Hand size={18} />
            </button>

            <button
                type="button"
                onClick={() => setScreenSharing((value) => !value)}
                aria-label={t("screenShare")}
                aria-pressed={screenSharing}
                className={`${buttonClass} ${screenSharing ? "bg-primary-500" : ""}`}
            >
                <MonitorUp size={18} />
            </button>

            <button
                type="button"
                onClick={() => setRecording((value) => !value)}
                aria-label={recording ? t("stopRecording") : t("record")}
                aria-pressed={recording}
                className="flex size-9 items-center justify-center rounded-lg bg-red-600 text-white transition-colors hover:bg-red-700 sm:size-10"
            >
                {recording ? <Square size={15} /> : <Video size={18} />}
            </button>

            <button
                type="button"
                onClick={() => setMicEnabled((value) => !value)}
                aria-label={micEnabled ? t("mute") : t("unmute")}
                aria-pressed={micEnabled}
                className={buttonClass}
            >
                {micEnabled ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
        </div>
    );
}
