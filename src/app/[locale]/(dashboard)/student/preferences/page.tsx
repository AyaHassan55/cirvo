import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { PreferencesView } from "@/features/preferences/components/preferences-view";
import type { PreferencesSection } from "@/features/preferences/types";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}
//  Preferences (Figma 360:18723)

export default async function StudentPreferencesPage() {
    const t = await getTranslations("dashboardPreferences");

    const sections: PreferencesSection[] = [
        {
            id: "attendance",
            title: t("sections.attendance.title"),
            fields: [
                {
                    id: "time-zone",
                    label: t("sections.attendance.fields.timeZone"),
                    value: t("sections.attendance.values.timeZone"),
                },
                {
                    id: "grace-period",
                    label: t("sections.attendance.fields.gracePeriod"),
                    value: t("sections.attendance.values.gracePeriod"),
                },
                {
                    id: "heartbeat",
                    label: t("sections.attendance.fields.heartbeat"),
                    value: t("sections.attendance.values.heartbeat"),
                },
                {
                    id: "minimum-attendance",
                    label: t("sections.attendance.fields.minimumAttendance"),
                    value: t("sections.attendance.values.minimumAttendance"),
                },
            ],
            toggles: [
                {
                    id: "track-idle",
                    label: t("sections.attendance.toggles.trackIdle.label"),
                    description: t(
                        "sections.attendance.toggles.trackIdle.description",
                    ),
                    defaultChecked: true,
                },
                {
                    id: "allow-breaks",
                    label: t("sections.attendance.toggles.allowBreaks.label"),
                    description: t(
                        "sections.attendance.toggles.allowBreaks.description",
                    ),
                    defaultChecked: true,
                },
                {
                    id: "lateness-alerts",
                    label: t("sections.attendance.toggles.latenessAlerts.label"),
                    defaultChecked: false,
                },
            ],
        },
        {
            id: "appearance",
            title: t("sections.appearance.title"),
            toggles: [
                {
                    id: "dark-mode",
                    label: t("sections.appearance.toggles.darkMode.label"),
                    defaultChecked: true,
                },
                {
                    id: "arabic-interface",
                    label: t("sections.appearance.toggles.arabicInterface.label"),
                    defaultChecked: true,
                },
                {
                    id: "recording-consent",
                    label: t(
                        "sections.appearance.toggles.recordingConsent.label",
                    ),
                    description: t(
                        "sections.appearance.toggles.recordingConsent.description",
                    ),
                    defaultChecked: true,
                },
                {
                    id: "daily-summary",
                    label: t("sections.appearance.toggles.dailySummary.label"),
                    description: t(
                        "sections.appearance.toggles.dailySummary.description",
                    ),
                    defaultChecked: true,
                },
                {
                    id: "two-step",
                    label: t("sections.appearance.toggles.twoStep.label"),
                    description: t(
                        "sections.appearance.toggles.twoStep.description",
                    ),
                    defaultChecked: false,
                },
            ],
        },
    ];

    const dangerZone = {
        title: t("dangerZone.title"),
        message: t("dangerZone.message"),
        note: t("dangerZone.note"),
        actionLabel: t("dangerZone.action"),
    };

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    <Button
                        type="button"
                        variant="gradient"
                        className="h-10 min-w-35 rounded-lg px-4 font-manrope! text-white! text-14 font-medium cursor-pointer"
                    >
                        {t("page.save")}
                    </Button>
                }
            />

            <SectionFadeIn delay={0.05}>
                <PreferencesView sections={sections} dangerZone={dangerZone} />
            </SectionFadeIn>
        </>
    );
}



