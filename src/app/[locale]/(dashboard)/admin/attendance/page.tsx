import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AttendanceDashboard } from "@/features/dashboard/attendance/components/attendance-dashboard";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Attendance & review queue.
 */
export default async function AttendancePage() {
    const user = await returnToken();
    const membership = user?.memberships?.[0] ?? null;
    const organizationId = membership?.organizationId ?? null;
    const isAdmin = membership?.role?.trim().toLowerCase() === "admin";

    return (
        <AttendanceDashboard
            organizationId={organizationId}
            isAdmin={isAdmin}
        />
    );
}
