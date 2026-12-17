import { getTranslations } from "next-intl/server";
import { PricingSection as SharedPricingSection } from "@/features/website/components/shared/pricing-section";
import type { PricingPlan } from "@/features/website/components/shared/pricing-types";

export async function PricingSection() {
    const t = await getTranslations("home.pricing");
    const plans = t.raw("plans") as PricingPlan[];

    return (
        <SharedPricingSection
            variant="home"
            id="pricing"
            title={t("title")}
            description={t("description")}
            period={t("period")}
            plans={plans}
        />
    );
}
