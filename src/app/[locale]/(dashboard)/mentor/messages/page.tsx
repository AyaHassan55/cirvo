import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "../_placeholder";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.placeholder", { page: t("nav.messages") }) };
}

export default async function MentorMessagesPage() {
    const t = await getTranslations("dashboardMentor");

    return <PlaceholderPage title={t("nav.messages")} />;
}
