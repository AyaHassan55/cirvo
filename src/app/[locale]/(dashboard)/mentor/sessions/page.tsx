import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import SessionActions from "@/features/dashboard/mentor/components/session-actions";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.placeholder", { page: t("nav.sessions") }) };
}

export default async function MentorSessionsPage() {
    const t = await getTranslations("dashboardMentor");

    return (
        <>
            <DashboardPageHeader
                title={t("session.page.title")}
                description={t("session.page.subtitle")}
                actions={<SessionActions />}

            />
        </>
    );
}
