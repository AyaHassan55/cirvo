import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "../_placeholder";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { MessagesContent } from "@/features/dashboard/message/components/messages-content";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardStudent");
    return { title: t("meta.placeholder", { page: t("nav.office") }) };
}

export default async function StudentOfficePage() {
    const t = await getTranslations("dashboard");

    return  <>
          <DashboardPageHeader
            title={t("messages.page.title")}
            description={t("messages.page.subtitle")}
    
          />
          <MessagesContent />
        </>
}
