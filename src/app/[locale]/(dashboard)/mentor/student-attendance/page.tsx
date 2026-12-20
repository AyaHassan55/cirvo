
import { AttendanceContent } from "@/features/dashboard/mentor/students-attendance/components/students-attendance-content";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";


export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor.studentsAttendance");

    return {
        title: t("meta.title"),
    };
}

export default function AttendancePage() {
    return <AttendanceContent />;
}
