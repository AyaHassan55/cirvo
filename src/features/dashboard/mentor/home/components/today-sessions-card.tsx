import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { TodaySession } from "../types";
import { HomeStatusPill } from "./home-status-pill";

interface TodaySessionsCardProps {
    sessions: TodaySession[];
}

const ACCENT_CLASS: Record<TodaySession["accent"], string> = {
    pink: "bg-dashboard-schedule-office",
    violet: "bg-dashboard-avatar-violet",
};

export async function TodaySessionsCard({ sessions }: TodaySessionsCardProps) {
    const t = await getTranslations("dashboardMentor.home");

    return (
        <section className="flex min-w-0 flex-col rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white p-5">
            <header className="flex items-center justify-between">
                <h3 className="font-pjs text-16 font-bold leading-5 text-gray-950">
                    {t("sessions.title")}
                </h3>
            </header>

            <div className="mt-3 flex flex-col divide-y divide-[#DDE3F2]">
                {sessions.map((session) => (
                    <div
                        key={session.id}
                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                "h-10 w-1 shrink-0 rounded-full",
                                ACCENT_CLASS[session.accent],
                            )}
                        />

                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <p className="truncate font-pjs text-14 font-bold leading-5 text-gray-950">
                                <bdi>{session.title}</bdi>
                            </p>
                            <p className="truncate font-pjs text-13 leading-4 text-gray-400">
                                <bdi>
                                    {session.startTime} – {session.endTime},{" "}
                                    {session.location}
                                </bdi>
                            </p>
                        </div>

                        <HomeStatusPill
                            tone={
                                session.status === "done" ? "success" : "info"
                            }
                            label={t(`sessions.status.${session.status}`)}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
