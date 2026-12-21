import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import type { NextSession } from "../types";

interface HomeHeroProps {
    nextSession: NextSession;
}

/** Dark next-session banner with the two CTAs from the Figma frame. */
export async function HomeHero({ nextSession }: HomeHeroProps) {
    const t = await getTranslations("dashboardMentor.home");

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
                        students: nextSession.studentsExpected,
                        grace: nextSession.graceMinutes,
                    })}
                </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                    asChild
                    variant="gradient"
                    className="h-10 rounded-[10px] px-4 font-pjs text-14 font-bold"
                >
                    <Link href="/mentor/office">{t("hero.join")}</Link>
                </Button>

                <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-[10px] border-white/30 bg-transparent px-4 font-pjs text-14 font-bold text-white hover:bg-white/10 hover:text-white"
                >
                    <Link href="/mentor/student-attendance">
                        {t("hero.students")}
                    </Link>
                </Button>
            </div>
        </section>
    );
}
