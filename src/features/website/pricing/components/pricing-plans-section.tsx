import { getTranslations } from "next-intl/server";
import { PricingSection } from "@/features/website/components/shared/pricing-section";
import type { BillingConfig, PricingPlan } from "@/features/website/components/shared/pricing-types";

export async function PricingPlansSection() {
    const t = await getTranslations("pricing");

    const billing: BillingConfig = {
        monthly: {
            label: t("billing.monthly"),
            period: t("periods.monthly"),
            plans: t.raw("plans.monthly") as PricingPlan[],
        },
        yearly: {
            label: t("billing.yearly"),
            period: t("periods.yearly"),
            plans: t.raw("plans.yearly") as PricingPlan[],
        },
    };

    return (
        <PricingSection
            variant="pricing"
            title={t("hero.title")}
            description={t("hero.description")}
            billing={billing}
            billingLabel={t("billing.groupLabel")}
        />
    );
}
