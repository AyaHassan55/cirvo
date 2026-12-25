import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { MentorHomeView } from "@/features/dashboard/mentor/home/components/home-view";
import { getMentorHomeData } from "@/features/dashboard/mentor/home/data/home-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.title") };
}

export default async function MentorOverviewPage() {
    const data = await getMentorHomeData();

    return <MentorHomeView data={data} />;
}
