"use client";

import { useEffect, useRef } from "react";
import { MicOff, MonitorUp } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import { getAvatarColor, getInitials } from "../utils/office";

interface ParticipantVideoProps {
    identity: string;
    name: string;
    label?: string;
    isLocal: boolean;
    isSpeaking: boolean;
    micEnabled: boolean;
    cameraEnabled: boolean;
    screenSharing: boolean;
    cameraTrack: MediaStreamTrack | null;
    screenTrack: MediaStreamTrack | null;
    audioTrack: MediaStreamTrack | null;
    className?: string;
}

export function ParticipantVideo({
    identity,
    name,
    label,
    isLocal,
    isSpeaking,
    micEnabled,
    cameraEnabled,
    screenSharing,
    cameraTrack,
    screenTrack,
    audioTrack,
    className,
}: ParticipantVideoProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const displayTrack =
        screenSharing && screenTrack
            ? screenTrack
            : cameraEnabled
              ? cameraTrack
              : null;

    useEffect(() => {
        const video = videoRef.current;
        const audio = audioRef.current;

        if (video) {
            if (displayTrack) {
                video.srcObject = new MediaStream([displayTrack]);
            } else {
                video.srcObject = null;
            }
        }

        if (audio) {
            if (!isLocal && audioTrack) {
                audio.srcObject = new MediaStream([audioTrack]);
            } else {
                audio.srcObject = null;
            }
        }

        return () => {
            if (video) {
                video.srcObject = null;
            }
            if (audio) {
                audio.srcObject = null;
            }
        };
    }, [displayTrack, audioTrack, isLocal]);

    const displayName = label ?? (isLocal ? name : name);
    const initials = getInitials(name || displayName);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
                "relative flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl text-white shadow-md transition-shadow sm:h-20 sm:w-36",
                isSpeaking && "ring-2 ring-emerald-300/90",
                className,
            )}
        >
            {displayTrack ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isLocal}
                    className="absolute inset-0 size-full object-cover"
                />
            ) : (
                <div
                    aria-hidden
                    className={cn(
                        "absolute inset-0 bg-linear-to-br",
                        screenSharing
                            ? "from-violet-500 to-indigo-800"
                            : "from-cyan-400 to-blue-700",
                    )}
                />
            )}

            {!displayTrack ? (
                <span className="relative z-10 text-lg font-bold sm:text-xl">
                    {initials}
                </span>
            ) : null}

            {!isLocal && (
                <audio ref={audioRef} autoPlay className="hidden" />
            )}

            {isSpeaking && !displayTrack ? (
                <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-xl ring-2 ring-emerald-300/70"
                    animate={{ opacity: [0.25, 0.9, 0.25] }}
                    transition={{
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            ) : null}

            <span className="absolute inset-x-1 bottom-1 z-10 flex items-center justify-between gap-1 rounded-md bg-black/45 px-1.5 py-0.5 text-[9px] font-medium sm:bottom-1.5 sm:text-[10px]">
                <span className="truncate">{displayName}</span>
                <span className="flex shrink-0 items-center gap-0.5">
                    {screenSharing ? (
                        <MonitorUp aria-hidden className="size-2.5" />
                    ) : null}
                    {!micEnabled ? (
                        <MicOff aria-hidden className="size-2.5 text-rose-300" />
                    ) : null}
                </span>
            </span>

            <span
                aria-hidden
                className={cn(
                    "absolute start-2 top-2 z-10 size-2 rounded-full",
                    getAvatarColor(identity).replace("bg-", "bg-"),
                    isSpeaking ? "bg-emerald-300" : "bg-white/50",
                )}
            />
        </motion.div>
    );
}
