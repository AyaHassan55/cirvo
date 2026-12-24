import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { OverviewMentorMessage } from "../types";

interface MentorMessageCardProps {
    message: OverviewMentorMessage;
}

export async function MentorMessageCard({ message }: MentorMessageCardProps) {
    const t = await getTranslations("dashboardStudent.overview");

    return (
        <section className="flex min-w-0 flex-col rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white p-5">
            <h2 className="font-pjs text-16 font-bold leading-5 text-gray-950">
                {t("mentor.title")}
            </h2>

            <div className="mt-3 flex items-center gap-2">
                <span
                    aria-hidden
                    className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full font-pjs text-10 font-bold",
                        message.avatarClassName,
                    )}
                >
                    {message.initials}
                </span>

                <div className="flex min-w-0 flex-col">
                    <p className="truncate font-pjs text-14 font-medium leading-5 text-gray-950">
                        <bdi>{message.mentorName}</bdi>
                    </p>
                    <p className="font-pjs text-12 leading-4 text-gray-400">
                        {t("mentor.hoursAgo", { hours: message.hoursAgo })}
                    </p>
                </div>
            </div>

            <p className="mt-3 font-pjs text-14 leading-5 text-gray-950">
                <bdi>{message.message}</bdi>
            </p>
        </section>
    );
}
