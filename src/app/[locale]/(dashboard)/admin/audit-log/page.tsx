import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AuditLogsDashboard } from "@/features/dashboard/admin/audit-log/components/audit-logs-dashboard";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Audit log
 */
export default async function AuditLogPage() {
    const user = await returnToken();
    const membership = user?.memberships?.[0] ?? null;
    const organizationId = membership?.organizationId ?? null;
    const isAdmin = membership?.role?.trim().toLowerCase() === "admin";

    return (
        <AuditLogsDashboard
            organizationId={organizationId}
            isAdmin={isAdmin}
        />
    );
}
