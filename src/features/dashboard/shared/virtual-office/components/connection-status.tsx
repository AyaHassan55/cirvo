"use client";

import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import type { OfficeConnectionPhase } from "../types/office-connection.types";

interface PhaseMeta {
    key: string;
    busy: boolean;
    tone: "neutral" | "info" | "success" | "warning" | "danger";
}

const PHASE_META: Record<OfficeConnectionPhase, PhaseMeta> = {
    loading: { key: "loading", busy: true, tone: "neutral" },
    requesting_world_token: {
        key: "requestingWorldToken",
        busy: true,
        tone: "info",
    },
    connecting_world: { key: "connectingWorld", busy: true, tone: "info" },
    world_connected: { key: "worldConnected", busy: false, tone: "success" },
    requesting_media_token: {
        key: "requestingMediaToken",
        busy: true,
        tone: "info",
    },
    connecting_livekit: {
        key: "connectingLivekit",
        busy: true,
        tone: "info",
    },
    livekit_connected: {
        key: "livekitConnected",
        busy: false,
        tone: "success",
    },
    reconnecting: { key: "reconnecting", busy: true, tone: "warning" },
    guest_waiting_admission: {
        key: "guestWaiting",
        busy: false,
        tone: "warning",
    },
    guest_admitted: { key: "guestAdmitted", busy: false, tone: "success" },
    connection_error: {
        key: "connectionError",
        busy: false,
        tone: "danger",
    },
    session_expired: { key: "sessionExpired", busy: false, tone: "danger" },
    left: { key: "left", busy: false, tone: "neutral" },
};

const TONE_DOT: Record<PhaseMeta["tone"], string> = {
    neutral: "bg-white/50",
    info: "bg-sky-400",
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-rose-400",
};

interface ConnectionStatusBadgeProps {
    phase: OfficeConnectionPhase;
    className?: string;
}

export function ConnectionStatusBadge({
    phase,
    className,
}: ConnectionStatusBadgeProps) {
    const t = useTranslations("dashboardCommon.virtualOffice.connection");
    const meta = PHASE_META[phase];

    return (
        <motion.span
            key={phase}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-2.5 py-1 text-[10px] font-medium leading-none text-white/90 backdrop-blur-sm",
                className,
            )}
            role="status"
            aria-live="polite"
        >
            {meta.busy ? (
                <Loader2 aria-hidden className="size-3 animate-spin" />
            ) : (
                <span
                    aria-hidden
                    className={cn(
                        "size-1.5 rounded-full",
                        TONE_DOT[meta.tone],
                        meta.tone === "success" && "animate-pulse",
                    )}
                />
            )}
            <span>{t(`phases.${meta.key}`)}</span>
        </motion.span>
    );
}
