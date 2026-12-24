"use client";

import { AnimatePresence, motion } from "motion/react";
import { MicOff } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import type { OfficeParticipant } from "../types/virtual-office.types";

interface OnlineParticipantsProps {
    participants: OfficeParticipant[];
}

export function OnlineParticipants({
    participants,
}: OnlineParticipantsProps) {
    const t = useTranslations("dashboardCommon.virtualOffice");

    return (
        <aside className="absolute start-3 top-3 z-10 w-44 max-w-[45%] overflow-hidden rounded-xl border border-white/10 bg-[#101633]/95 p-3 text-white shadow-xl backdrop-blur-md sm:start-5 sm:top-5 sm:w-56">
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold sm:text-sm">
                    {t("participants.online", {
                        count: participants.length,
                    })}
                </h2>
            </div>

            <div className="max-h-52 space-y-2.5 overflow-y-auto pe-1 sm:max-h-[330px]">
                <AnimatePresence initial={false} mode="popLayout">
                    {participants.length === 0 ? (
                        <motion.p
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-[10px] leading-4 text-white/55 sm:text-[11px]"
                        >
                            {t("participants.empty")}
                        </motion.p>
                    ) : (
                        participants.map((participant) => (
                            <motion.div
                                key={participant.id}
                                layout
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{
                                    duration: 0.22,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="flex min-w-0 items-center gap-2"
                            >
                                <div
                                    className={cn(
                                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white",
                                        participant.avatarColor,
                                    )}
                                >
                                    {participant.initials}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="flex items-center gap-1 truncate text-[11px] font-medium sm:text-xs">
                                        <span className="truncate">
                                            {participant.name}
                                        </span>
                                        {participant.isLocal ? (
                                            <span className="shrink-0 text-[8px] font-normal text-white/50 sm:text-[9px]">
                                                ({t("you")})
                                            </span>
                                        ) : null}
                                    </p>

                                    <p className="flex items-center gap-1 truncate text-[9px] text-white/55 sm:text-[10px]">
                                        <span className="truncate">
                                            {participant.location}
                                        </span>
                                        {participant.micMuted ? (
                                            <MicOff
                                                aria-hidden
                                                className="size-2.5 shrink-0 text-rose-300"
                                            />
                                        ) : null}
                                    </p>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </aside>
    );
}
