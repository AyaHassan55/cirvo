import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "../_placeholder";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { MessagesContent } from "@/features/dashboard/message/components/messages-content";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.placeholder", { page: t("nav.messages") }) };
}

export default async function MentorMessagesPage() {
    // const t = await getTranslations("dashboardMentor");
    const t = await getTranslations("dashboard");

    return (
        <>
            <DashboardPageHeader
                title={t("messages.page.title")}
                description={t("messages.page.subtitle")}

            />
            <MessagesContent />
        </>
    );
}


