import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { MembersDashboard } from "@/features/dashboard/members/components/members-dashboard";
import { MembersInviteButton } from "@/features/dashboard/members/components/members-invite-button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}


export default async function MembersPage() {
    const t = await getTranslations("dashboard");

    return (
        <>
            <DashboardPageHeader
                title={t("members.page.title")}
                description={t("members.page.subtitle")}
                actions={<MembersInviteButton />}
            />
            <MembersDashboard />
        </>
    );
}
