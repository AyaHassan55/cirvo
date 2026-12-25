import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { AttendanceSession } from "../types";
import { formatSessionDate } from "../utils/calendar";
import { AttendanceStatusBadge } from "./attendance-status-badge";

interface RecentSessionsCardProps {
    sessions: AttendanceSession[];
}

export async function RecentSessionsCard({
    sessions,
}: RecentSessionsCardProps) {
    const [t, locale] = await Promise.all([
        getTranslations("dashboardMyAttendance"),
        getLocale(),
    ]);

    return (
        <section className="flex min-w-0 flex-col gap-2 rounded-16 border border-gray-200 bg-card p-4 sm:p-5">
            <h2 className="text-16 font-semibold leading-5.5 text-gray-950">
                {t("recentSessions.title")}
            </h2>

            {sessions.length === 0 ? (
                <p className="py-6 text-center text-14 leading-5 text-gray-400">
                    {t("recentSessions.empty")}
                </p>
            ) : (
                <ul className="flex flex-col">
                    {sessions.map((session, index) => {
                        const isLast = index === sessions.length - 1;
                        const label =
                            session.status === "late" &&
                            session.lateMinutes !== undefined
                                ? t("statuses.lateWithMinutes", {
                                      minutes: session.lateMinutes,
                                  })
                                : t(`statuses.${session.status}`);

                        return (
                            <li
                                key={session.id}
                                className={cn(
                                    "flex items-start justify-between gap-3 py-3",
                                    !isLast && "border-b border-gray-100",
                                )}
                            >
                                <div className="flex min-w-0 flex-col gap-0.5">
                                    <p className="truncate text-14 font-medium leading-5 text-gray-950">
                                        <bdi>{session.title}</bdi>
                                    </p>
                                    <p className="text-12 leading-4 text-gray-400">
                                        {formatSessionDate(session.date, locale)}
                                    </p>
                                </div>

                                <AttendanceStatusBadge
                                    status={session.status}
                                    label={label}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
