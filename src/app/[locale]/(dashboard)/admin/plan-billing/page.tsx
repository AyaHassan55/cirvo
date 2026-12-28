import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import type { CheckoutReturnParams } from "@/features/dashboard/admin/plan-billing/components/plan-billing-content";
import { PlanBillingContent } from "@/features/dashboard/admin/plan-billing/components/plan-billing-content";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { firstSearchParam } from "@/features/dashboard/shared/virtual-office/utils/search-params";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

interface PlanBillingPageProps {
    searchParams: Promise<{
        checkout?: string | string[];
        invoice?: string | string[];
        invoice_id?: string | string[];
        ref?: string | string[];
    }>;
}

//  Admin · Plan & Billing (Figma 360:18623)
export default async function PlanBillingPage({
    searchParams,
}: PlanBillingPageProps) {
    const [t, locale, user, params] = await Promise.all([
        getTranslations("dashboardAdminPlanBilling"),
        getLocale(),
        returnToken(),
        searchParams,
    ]);

    const membership = user?.memberships?.[0] ?? null;
    const organizationId = membership?.organizationId ?? null;
    const isAdmin = membership?.role?.trim().toLowerCase() === "admin";
    const resolvedLocale = locale.startsWith("ar") ? "ar" : "en";

    const isCheckoutReturn = firstSearchParam(params.checkout) === "return";
    const checkoutReturn: CheckoutReturnParams | null = isCheckoutReturn
        ? {
              invoiceId:
                  firstSearchParam(params.invoice)?.trim() ||
                  firstSearchParam(params.invoice_id)?.trim() ||
                  null,
              checkoutRef: firstSearchParam(params.ref)?.trim() || null,
          }
        : null;

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
            />

            <SectionFadeIn delay={0.05}>
                {!isAdmin || !organizationId ? (
                    <AccessDenied
                        title={
                            !isAdmin
                                ? t("access.deniedTitle")
                                : t("access.noOrganizationTitle")
                        }
                        description={
                            !isAdmin
                                ? t("access.deniedDescription")
                                : t("access.noOrganizationDescription")
                        }
                    />
                ) : (
                    <PlanBillingContent
                        organizationId={organizationId}
                        locale={resolvedLocale}
                        checkoutReturn={checkoutReturn}
                    />
                )}
            </SectionFadeIn>
        </>
    );
}
