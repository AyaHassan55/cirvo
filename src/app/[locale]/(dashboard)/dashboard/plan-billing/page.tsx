import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlanBillingContent } from "@/features/dashboard/admin/plan-billing/components/plan-billing-content";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}
//  Admin · Plan & Billing (Figma 360:18623)

export default async function PlanBillingPage() {
    const t = await getTranslations("dashboardAdminPlanBilling");

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
            />

            <SectionFadeIn delay={0.05}>
                <PlanBillingContent />
            </SectionFadeIn>
        </>
    );
}
