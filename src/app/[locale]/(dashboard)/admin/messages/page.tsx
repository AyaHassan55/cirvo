import { MessagesContent } from "@/features/dashboard/message/components/messages-content";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header"
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";


export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard");
  return { title: t("meta.title") };
}

export default async function MessagePage() {
  const t = await getTranslations("dashboard");
  return (
    <>
      <DashboardPageHeader
        title={t("messages.page.title")}
        description={t("messages.page.subtitle")}

      />
      <MessagesContent />
    </>
  )
}

