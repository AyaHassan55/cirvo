
import { SessionsContent } from "@/features/dashboard/mentor/sessions/components/sessions-content";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";


export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");

    return {
        title: t("meta.placeholder", {
            page: t("nav.mySessions"),
        }),
    };
}

export default async function MentorSessionsPage() {
    const t = await getTranslations("dashboardMentor");

    return (
        <SessionsContent
            title={t("session.page.title")}
            description={t("session.page.subtitle")}
        />
    );
}
