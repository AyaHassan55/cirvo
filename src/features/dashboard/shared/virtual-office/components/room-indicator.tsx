"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { ConnectionStatusBadge } from "./connection-status";
import type { OfficeConnectionPhase } from "../types/office-connection.types";

interface RoomIndicatorProps {
    roomName: string;
    workspaceName: string | null;
    phase: OfficeConnectionPhase;
}

export function RoomIndicator({
    roomName,
    workspaceName,
    phase,
}: RoomIndicatorProps) {
    const t = useTranslations("dashboardCommon.virtualOffice");

    return (
        <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-e-3 top-3 z-10 flex max-w-[46%] flex-col items-end gap-1.5 rounded-xl border border-white/10 bg-[#101633]/90 px-3 py-2 text-white shadow-lg backdrop-blur-md sm:inset-e-5 sm:top-5 sm:px-4"
        >
            <div className="text-end">
                <p className="text-9 text-white/50 sm:text-10">
                    {t("youAreIn")}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold sm:text-base">
                    {roomName}
                </p>
                {workspaceName ? (
                    <p className="truncate text-[9px] text-white/50 sm:text-10">
                        {workspaceName}
                    </p>
                ) : null}
            </div>
            <ConnectionStatusBadge phase={phase} />
        </motion.div>
    );
}
