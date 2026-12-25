import { getTranslations } from "next-intl/server";

import type { StudentOverviewData } from "../types";
import { MentorMessageCard } from "./mentor-message-card";
import { NewRecordingsCard } from "./new-recordings-card";
import { StudentOverviewHero } from "./student-overview-hero";
import { StudentOverviewKpiCards } from "./student-overview-kpi-cards";
import { TodayScheduleCard } from "./today-schedule-card";

interface StudentOverviewViewProps {
    data: StudentOverviewData;
}

/**
 * Student Overview body (Figma 360:41116): greeting, next-session banner,
 * four statistic cards and the schedule / mentor / recordings panels.
 */
export async function StudentOverviewView({
    data,
}: StudentOverviewViewProps) {
    const t = await getTranslations("dashboardStudent.overview");

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-readex text-24 font-semibold leading-8 text-gray-950">
                    {t("greeting.title", { name: data.studentName })}
                </h1>
                <p className="font-pjs text-14 leading-5 text-gray-400">
                    {t("greeting.meta", {
                        cohort: data.cohort,
                        mentor: data.mentorName,
                    })}
                </p>
            </div>

            <StudentOverviewHero nextSession={data.nextSession} />

            <StudentOverviewKpiCards kpis={data.kpis} />

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                <TodayScheduleCard item={data.todaySchedule} />
                <MentorMessageCard message={data.mentorMessage} />
                <NewRecordingsCard recordings={data.recordings} />
            </div>
        </div>
    );
}
