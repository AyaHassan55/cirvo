"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";

import officeImage from "@/assets/images/animate-img.svg";

import { OFFICE_PARTICIPANTS } from "../data/office-participants";
import { OfficeToolbar } from "./office-toolbar";
import { OnlineParticipants } from "./online-participants";

interface VirtualOfficeSceneProps {
    resetKey: number;
}

const LOCAL_GUEST_NAME = "Tamer Gad";

export function VirtualOfficeScene({ resetKey }: VirtualOfficeSceneProps) {
    const t = useTranslations("dashboardCommon.virtualOffice");

    const [leftOffice, setLeftOffice] = useState(false);

    return (
        <section
            id="virtual-office-scene"
            key={resetKey}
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

            <OnlineParticipants participants={OFFICE_PARTICIPANTS} />

            {/* Current room */}
            <div className="absolute inset-e-3 top-3 z-10 rounded-xl border border-white/10 bg-[#101633]/90 px-3 py-2 text-white shadow-lg backdrop-blur-md sm:inset-e-5 sm:top-5 sm:px-4">
                <p className="text-9 text-white/50 sm:text-10">
                    {t("youAreIn")}
                </p>

                <p className="mt-0.5 text-sm font-semibold sm:text-base">
                    {t("lobby")}
                </p>
            </div>

            {/* Local participant tiles */}
            <div className="absolute inset-x-0 bottom-24 z-10 mx-auto flex w-fit items-center gap-2 rounded-2xl border border-white/10 bg-[#101633]/90 p-2 shadow-xl backdrop-blur-md sm:bottom-28 sm:gap-2.5 sm:p-2.5">
                <div className="relative flex h-16 w-28 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 to-blue-700 text-white sm:h-20 sm:w-36">
                    <span className="text-lg font-bold sm:text-xl">MA</span>
                    <span className="absolute end-2 bottom-2 rounded-full bg-black/45 px-2 py-0.5 text-[9px] font-medium sm:text-[10px]">
                        {t("you")}
                    </span>
                </div>

                <div className="relative flex h-16 w-28 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-teal-800 text-white sm:h-20 sm:w-36">
                    <span className="text-lg font-bold sm:text-xl">TG</span>
                    <span className="absolute end-2 bottom-2 rounded-full bg-black/45 px-2 py-0.5 text-[9px] font-medium sm:text-[10px]">
                        {LOCAL_GUEST_NAME}
                    </span>
                </div>
            </div>

            <OfficeToolbar onLeave={() => setLeftOffice(true)} />

            {/* Movement hint */}
            <div className="absolute end-3 bottom-3 z-10 hidden max-w-[250px] rounded-xl border border-white/10 bg-[#101633]/90 px-3 py-2 text-[11px] leading-4 text-white/60 shadow-lg backdrop-blur-md sm:block">
                {t("instructions")}
            </div>

            {leftOffice && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#101633]/80 p-4 backdrop-blur-sm">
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
