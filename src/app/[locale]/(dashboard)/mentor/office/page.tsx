import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "../_placeholder";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.placeholder", { page: t("nav.office") }) };
}

export default async function MentorOfficePage() {
    const t = await getTranslations("dashboardMentor");

    return <PlaceholderPage title={t("nav.office")} />;
}
