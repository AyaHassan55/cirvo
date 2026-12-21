import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { StudentSchedulesView } from "@/features/dashboard/student/schedules/components/student-schedules-view";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardStudent");
    return { title: t("schedules.meta.title") };
}

export default function StudentSchedulesPage() {
    return <StudentSchedulesView />;
}
