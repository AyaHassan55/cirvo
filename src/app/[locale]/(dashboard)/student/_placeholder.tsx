import { getTranslations } from "next-intl/server";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";

interface PlaceholderPageProps {
    /** Nav-label title of the placeholder route. */
    title: string;
}

/**
 * Shared "coming soon" body for the role routes that have no Figma frame yet
 * (office, messages, schedules, …). Approved copy: one shared line + the
 * nav-label title in the page header.
 */
export async function PlaceholderPage({ title }: PlaceholderPageProps) {
    const t = await getTranslations("dashboardCommon");

    return (
        <>
            <DashboardPageHeader title={title} />

            <SectionFadeIn delay={0.05} className="mt-[29px]">
                <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-[14px] border border-dashboard-border bg-card px-6 py-10 text-center">
                    <p className="font-pjs text-16 leading-5.5 text-gray-400">
                        {t("comingSoon")}
                    </p>
                </div>
            </SectionFadeIn>
        </>
    );
}
