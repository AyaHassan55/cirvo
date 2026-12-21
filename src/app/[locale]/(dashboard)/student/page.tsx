import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { StudentOverviewView } from "@/features/dashboard/student/overview/components/student-overview-view";
import { getStudentOverviewData } from "@/features/dashboard/student/overview/data/overview-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardStudent");
    return { title: t("meta.title") };
}

export default async function StudentOverviewPage() {
    const data = await getStudentOverviewData();

    return <StudentOverviewView data={data} />;
}
