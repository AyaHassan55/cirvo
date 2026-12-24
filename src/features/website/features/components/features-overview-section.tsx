
import { getTranslations } from "next-intl/server";

import { OverviewDashboard } from "./overview/overview-dashboard";
import type { RecordingItem } from "./overview/recordings-card";

interface OverviewEvent {
    label: string;
    time: string;
    status: "success" | "warning";
}

interface OverviewReport {
    day: string;
    value: number;
}

export async function FeaturesOverviewSection() {
    const t = await getTranslations("features.overview");

    const office = {
        title: t("office.title"),
        description: t("office.description"),
        lobby: t("office.lobby"),
        mentorRoom: t("office.mentorRoom"),
        lounge: t("office.lounge"),
        focusRoom: t("office.focusRoom"),
        public: t("office.public"),
        private: t("office.private"),
        proximityAudio: t("office.proximityAudio"),
        quiet: t("office.quiet"),
        online: t("office.online"),
        onlineSummary: t("office.onlineSummary"),
        demoLink: t("office.demoLink"),
        mentor: t("office.mentor"),
        student: t("office.student"),
    };

    const attendance = {
        title: t("attendance.title"),
        description: t("attendance.description"),
        events: t.raw("attendance.events") as OverviewEvent[],
        onTime: t("attendance.onTime"),
    };

    const reports = {
        title: t("reports.title"),
        description: t("reports.description"),
        percentage: t("reports.percentage"),
        growth: t("reports.growth"),
        metric: t("reports.metric"),
        chartData: t.raw("reports.chartData") as OverviewReport[],
    };

    const schedules = {
        title: t("schedules.title"),
        description: t("schedules.description"),
        days: t.raw("schedules.days") as string[],
    };

    const recordings = {
        title: t("recordings.title"),
        description: t("recordings.description"),
        items: t.raw("recordings.items") as RecordingItem[],
    };

    const accessLinks = {
        title: t("accessLinks.title"),
        description: t("accessLinks.description"),
        items: t.raw("accessLinks.items") as {
            name: string;
            detail: string;
        }[],
    };

    return (
        <section className="bg-white px-4 py-10 sm:py-14">
            <div className="website-container">
                <div className="mb-7 text-center">
                    <h2 className="text-lg font-bold text-[#252936] sm:text-3xl">
                        {t("title")}
                    </h2>

                    <p className="mx-auto mt-2 max-w-[520px] text-[10px] leading-6 text-[#65708F] sm:text-lg">
                        {t("description")}
                    </p>
                </div>

                <OverviewDashboard
                    office={office}
                    attendance={attendance}
                    reports={reports}
                    schedules={schedules}
                    recordings={recordings}
                    accessLinks={accessLinks}
                />
            </div>
        </section>
    );
}
