
"use client";

import Image from "next/image";
import { useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import officeImage from "@/assets/images/animate-img.svg";
import { useTranslations } from "next-intl";

import { OnlineParticipants } from "./online-participants";
import { OfficeToolbar } from "./office-toolbar";
import type { OfficeParticipant } from "../types/virtual-office.types";

interface VirtualOfficeSceneProps {
    resetKey: number;
}

const participants: OfficeParticipant[] = [
    {
        id: "1",
        name: "Omar Haddad",
        initials: "OH",
        location: "Studio A",
        avatarColor: "bg-violet-500",
        isOnline: true,
    },
    {
        id: "2",
        name: "Laila Mansour",
        initials: "LM",
        location: "Studio A",
        avatarColor: "bg-amber-600",
        isOnline: true,
    },
    {
        id: "3",
        name: "Karim Saeed",
        initials: "KS",
        location: "Studio A",
        avatarColor: "bg-rose-600",
        isOnline: true,
    },
    {
        id: "4",
        name: "Nour Hassan",
        initials: "NH",
        location: "Studio A",
        avatarColor: "bg-blue-600",
        isOnline: true,
    },
    {
        id: "5",
        name: "Ahmed Samir",
        initials: "AS",
        location: "Lounge",
        avatarColor: "bg-orange-600",
        isOnline: true,
    },
    {
        id: "6",
        name: "Farida Aly",
        initials: "FA",
        location: "Lounge",
        avatarColor: "bg-purple-600",
        isOnline: true,
    },
];

export function VirtualOfficeScene({
    resetKey,
}: VirtualOfficeSceneProps) {
    const t = useTranslations("virtualOffice.participants");

    const [fullscreen, setFullscreen] = useState(false);
    const [leftOffice, setLeftOffice] = useState(false);

    const handleFullscreen = async () => {
        const scene = document.getElementById("virtual-office-scene");

        if (!scene) return;

        try {
            if (!document.fullscreenElement) {
                await scene.requestFullscreen();
                setFullscreen(true);
            } else {
                await document.exitFullscreen();
                setFullscreen(false);
            }
        } catch {
            setFullscreen(false);
        }
    };

    return (
        <section
            id="virtual-office-scene"
            key={resetKey}
            className="relative isolate aspect-4/3 min-h-107 w-full overflow-hidden rounded-xl bg-[#111a48] shadow-sm sm:aspect-16/10 sm:min-h-125 lg:aspect-video lg:min-h-140"
        >
            {/* Animated SVG Background */}
            <Image
                src={officeImage}
                alt=""
                fill
                priority
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 100vw"
                className="pointer-events-none select-none object-cover"
            />

            {/* Subtle overlay */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#111a48]/10 via-transparent to-[#111a48]/15"
            />

            {/* Online Participants */}
            <OnlineParticipants participants={participants} />

            {/* Current Room */}
            <div className="absolute inset-e-3 top-3 z-10 rounded-xl border border-white/10 bg-[#111633]/90 px-3 py-2 text-white shadow-lg backdrop-blur-md sm:inset-e-5 sm:top-5 sm:px-4">
                <p className="text-9 text-white/50 sm:text-10">
                    {t("youAreIn")}
                </p>

                <p className="mt-0.5 text-sm font-semibold sm:text-base">
                    {t("lobby")}
                </p>
            </div>

            {/* Fullscreen */}
            <button
                type="button"
                onClick={handleFullscreen}
                aria-label={t("fullscreen")}
                className="absolute inset-e-3 top-20 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#111633]/80 text-white backdrop-blur-md transition-colors hover:bg-[#111633] sm:inset-5 sm:top-24"
            >
                {fullscreen ? (
                    <Minimize2 size={17} />
                ) : (
                    <Maximize2 size={17} />
                )}
            </button>

            {/* Local Participant Tiles */}
            <div className="absolute bottom-20 inset-s-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-white/10 bg-[#111633]/90 p-1.5 shadow-xl backdrop-blur-md sm:bottom-24 sm:gap-2 sm:p-2">
                <div className="flex h-10 w-14 flex-col items-center justify-center rounded-lg bg-linear-to-br from-cyan-500 to-blue-700 text-white sm:h-12 sm:w-20">
                    <span className="text-xs font-bold">MA</span>
                    <span className="text-[8px] opacity-70">
                        {t("you")}
                    </span>
                </div>

                <div className="flex h-10 w-14 flex-col items-center justify-center rounded-lg bg-linear-to-br from-emerald-500 to-teal-800 text-white sm:h-12 sm:w-20">
                    <span className="text-xs font-bold">TG</span>
                    <span className="text-[8px] opacity-70">
                        {t("guest")}
                    </span>
                </div>
            </div>

            {/* Meeting Toolbar */}
            <OfficeToolbar
                onLeave={() => setLeftOffice(true)}
            />

            {leftOffice && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#111633]/80 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-xs rounded-xl bg-white p-5 text-center shadow-xl">
                        <p className="font-semibold text-slate-900">
                            {t("leaveTitle")}
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                            {t("leaveDescription")}
                        </p>

                        <div className="mt-4 flex justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => setLeftOffice(false)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm"
                            >
                                {t("cancel")}
                            </button>

                            <button
                                type="button"
                                onClick={() => setLeftOffice(false)}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
                            >
                                {t("confirmLeave")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}