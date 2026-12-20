import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getMentorOverviewModel } from "@/features/dashboard/mentor/data/overview";
import { OverviewView } from "@/features/dashboard/overview/components/overview-view";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.title") };
}

export default async function MentorOverviewPage() {
    const model = await getMentorOverviewModel();

    return <OverviewView model={model} />;
}
