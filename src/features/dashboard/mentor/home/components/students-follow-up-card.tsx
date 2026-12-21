import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import type { FollowUpStatus, FollowUpStudent } from "../types";
import { HomeStatusPill, type HomeStatusTone } from "./home-status-pill";

interface StudentsFollowUpCardProps {
    students: FollowUpStudent[];
}

const STATUS_TONE: Record<FollowUpStatus, HomeStatusTone> = {
    late: "warning",
    belowMinimum: "danger",
    underReview: "info",
};

export async function StudentsFollowUpCard({
    students,
}: StudentsFollowUpCardProps) {
    const t = await getTranslations("dashboardMentor.home");

    return (
        <section className="flex min-w-0 flex-col rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white p-5">
            <header className="flex items-center justify-between gap-3">
                <h3 className="font-pjs text-16 font-bold leading-5 text-gray-950">
                    {t("followUp.title")}
                </h3>
                <Link
                    href="/mentor/student-attendance"
                    className="shrink-0 font-pjs text-13 font-medium leading-5 text-[#2F8BFF] hover:underline"
                >
                    {t("followUp.viewAll")}
                </Link>
            </header>

            <div className="mt-3 flex flex-col divide-y divide-[#DDE3F2]">
                {students.map((student) => (
                    <div
                        key={student.id}
                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                "grid size-8 shrink-0 place-items-center rounded-full font-pjs text-11 font-bold",
                                student.avatarClassName,
                            )}
                        >
                            {student.initials}
                        </span>

                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <p className="truncate font-pjs text-14 font-medium leading-5 text-gray-950">
                                <bdi>{student.name}</bdi>
                            </p>
                            <p className="truncate font-pjs text-13 leading-4 text-gray-400">
                                <bdi>{student.detail}</bdi>
                            </p>
                        </div>

                        <HomeStatusPill
                            tone={STATUS_TONE[student.status]}
                            label={t(`followUp.status.${student.status}`)}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
