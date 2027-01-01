import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SupportAccessDashboard } from "@/features/platform-admin/components/support-access/support-access-dashboard";
import { authenticate } from "@/lib/auth/auth-guards";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default async function PlatformAdminSupportAccessPage() {
    const user = await authenticate();
    const grants = (user?.supportAccess ?? []).map((grant) => ({
        id: grant.id,
        type: grant.type,
        grantedAt: grant.grantedAt,
    }));

    return <SupportAccessDashboard grants={grants} />;
}
