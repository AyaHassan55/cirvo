import { getTranslations } from "next-intl/server";

import type { MentorHomeData } from "../types";
import { HomeHero } from "./home-hero";
import { HomeKpiCards } from "./home-kpi-cards";
import { StudentsFollowUpCard } from "./students-follow-up-card";
import { TodaySessionsCard } from "./today-sessions-card";

interface MentorHomeViewProps {
    data: MentorHomeData;
}

/**
 * Mentor Home body (Figma 360:29242): greeting, next-session banner, four
 * statistic cards and the sessions / follow-up panels. The dashboard shell
 * around it (sidebar + header) is provided by the mentor layout.
 */
export async function MentorHomeView({ data }: MentorHomeViewProps) {
    const t = await getTranslations("dashboardMentor.home");

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-readex text-24 font-semibold leading-8 text-gray-950">
                    {t("greeting.title", { name: data.mentorName })}
                </h1>
                <p className="font-pjs text-14 leading-5 text-gray-400">
                    {t("greeting.meta", {
                        sessions: data.sessionsToday,
                        students: data.studentsInCohort,
                        cohort: data.cohort,
                    })}
                </p>
            </div>

            <HomeHero nextSession={data.nextSession} />

            <HomeKpiCards kpis={data.kpis} />

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <TodaySessionsCard sessions={data.todaySessions} />
                <StudentsFollowUpCard
                    students={data.followUpStudents}
                />
            </div>
        </div>
    );
}
