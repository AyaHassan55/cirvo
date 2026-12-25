import { getTranslations } from "next-intl/server";

import { WebsiteHeroSection } from "@/features/website/components/shared/website-hero-section";

import { ContactForm } from "./contact-form";
import { ContactInfoCards } from "./contact-info-cards";

type SiteContent = Record<string, unknown> | null;

export async function ContactPageContent({
    siteContent: _siteContent,
}: {
    siteContent?: SiteContent;
}) {
    const t = await getTranslations("contact.hero");

    return (
        <WebsiteHeroSection
            badge={t("badge")}
            title={t("title")}
            description={t("description")}
            containerClassName="pb-16 pt-14 sm:pb-20 sm:pt-16"
        >
            <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <ContactForm />
                <ContactInfoCards />
            </div>
        </WebsiteHeroSection>
    );
}
