import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

import type { OverviewScheduleItem } from "../types";

interface TodayScheduleCardProps {
    item: OverviewScheduleItem;
}

export async function TodayScheduleCard({ item }: TodayScheduleCardProps) {
    const t = await getTranslations("dashboardStudent.overview");

    return (
        <section className="flex min-w-0 flex-col rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white p-5">
            <header className="flex items-center justify-between gap-3">
                <h2 className="font-pjs text-16 font-bold leading-5 text-gray-950">
                    {t("schedule.title")}
                </h2>

                <Link
                    href="/student/schedules"
                    className="shrink-0 font-pjs text-13 font-medium leading-5 text-[#2F8BFF] hover:underline"
                >
                    {t("schedule.fullSchedule")}
                </Link>
            </header>

            <div className="mt-3 flex items-center gap-3 border-b border-[#DDE3F2] dark:border-dashboard-border pb-3">
                <span
                    aria-hidden
                    className="h-10 w-1 shrink-0 rounded-full bg-dashboard-avatar-violet"
                />

                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="truncate font-pjs text-14 font-bold leading-5 text-gray-950">
                        <bdi>{item.title}</bdi>
                    </p>
                    <p className="truncate font-pjs text-13 leading-4 text-gray-400">
                        <bdi>
                            {item.startTime} – {item.endTime}, {item.location}
                        </bdi>
                    </p>
                </div>

                <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-info-50 px-2.5 font-pjs text-12 font-medium leading-4 text-[#2F8BFF]">
                    <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-current"
                    />
                    {t("schedule.statusNext")}
                </span>
            </div>

            <p className="mt-3 rounded-lg bg-[#F2F2F3] dark:bg-muted p-3 font-pjs text-12 leading-5 text-gray-400">
                {t("schedule.note")}
            </p>
        </section>
    );
}
