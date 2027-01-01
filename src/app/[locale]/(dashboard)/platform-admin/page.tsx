import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { OverviewDashboard } from "@/features/platform-admin/components/overview/overview-dashboard";
import type { OverviewGreeting } from "@/features/platform-admin/components/overview/overview-hero";
import { getUserDisplayName } from "@/features/dashboard/shared/utils/user-display";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

function resolveGreeting(hour: number): OverviewGreeting {
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
}

export default async function PlatformAdminOverviewPage() {
    await connection();
    const user = await returnToken();
    const displayName = getUserDisplayName(user, "").trim();
    const firstName = displayName.split(/\s+/).filter(Boolean)[0] ?? "";

    return (
        <OverviewDashboard
            userName={firstName}
            greeting={resolveGreeting(new Date().getHours())}
        />
    );
}
