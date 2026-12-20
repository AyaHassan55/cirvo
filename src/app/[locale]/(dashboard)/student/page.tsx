import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getStudentOverviewModel } from "@/features/dashboard/student/data/overview";
import { OverviewView } from "@/features/dashboard/overview/components/overview-view";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardStudent");
    return { title: t("meta.title") };
}

export default async function StudentOverviewPage() {
    const model = await getStudentOverviewModel();

    return <OverviewView model={model} />;
}
