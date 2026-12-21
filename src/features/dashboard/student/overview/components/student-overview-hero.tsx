import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import type { OverviewNextSession } from "../types";

interface StudentOverviewHeroProps {
    nextSession: OverviewNextSession;
}

/** Dark next-session banner with the "Enter the office" CTA. */
export async function StudentOverviewHero({
    nextSession,
}: StudentOverviewHeroProps) {
    const t = await getTranslations("dashboardStudent.overview");

    return (
        <section className="flex flex-col gap-4 overflow-hidden rounded-[14px] bg-[linear-gradient(90deg,#0E7490_0%,#1B1F4A_45%,#0E1530_100%)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 rtl:bg-[linear-gradient(270deg,#0E7490_0%,#1B1F4A_45%,#0E1530_100%)]">
            <div className="flex min-w-0 flex-col gap-1.5">
                <p className="font-pjs text-14 leading-5 text-[#D4D6E4]">
                    {t("hero.eyebrow", {
                        minutes: nextSession.startsInMinutes,
                    })}
                </p>

                <h2 className="font-readex text-24 font-semibold leading-8 text-white">
                    {t("hero.title", {
                        cohort: nextSession.title,
                        start: nextSession.startTime,
                        end: nextSession.endTime,
                    })}
                </h2>

                <p className="font-pjs text-14 leading-5 text-[#D4D6E4]">
                    {t("hero.meta", {
                        room: nextSession.room,
                        mentor: nextSession.mentorName,
                        grace: nextSession.graceMinutes,
                    })}
                </p>
            </div>

            <Button
                asChild
                variant="gradient"
                className="h-10 w-fit shrink-0 rounded-[10px] px-4 font-pjs text-14 font-bold"
            >
                <Link href="/student/office">{t("hero.action")}</Link>
            </Button>
        </section>
    );
}
