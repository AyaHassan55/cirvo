import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { MyAttendancePage } from "@/features/dashboard/my-attendance/components/my-attendance-page";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMyAttendance");
    return { title: t("meta.title") };
}

export default function MentorMyAttendancePage() {
    return <MyAttendancePage role="mentor" />;
}
