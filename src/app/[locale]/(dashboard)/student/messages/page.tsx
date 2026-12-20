import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "../_placeholder";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardStudent");
    return { title: t("meta.placeholder", { page: t("nav.messages") }) };
}

export default async function StudentMessagesPage() {
    const t = await getTranslations("dashboardStudent");

    return <PlaceholderPage title={t("nav.messages")} />;
}
