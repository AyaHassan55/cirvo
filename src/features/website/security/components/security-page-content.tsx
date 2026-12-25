import { getTranslations } from "next-intl/server";

import { WebsiteHeroSection } from "@/features/website/components/shared/website-hero-section";

import { SecurityFeaturesGrid } from "./security-features-grid";
import { SecurityProtectionSection } from "./security-protection-section";

type SiteContent = Record<string, unknown> | null;

export async function SecurityPageContent({
    siteContent: _siteContent,
}: {
    siteContent?: SiteContent;
}) {
    const t = await getTranslations("security.hero");

    return (
        <>
            <WebsiteHeroSection
                badge={t("badge")}
                title={t("title")}
                description={t("description")}
            >
                <SecurityFeaturesGrid />
            </WebsiteHeroSection>

            <SecurityProtectionSection />
        </>
    );
}
