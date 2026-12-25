import page from "@/app/[locale]/(website)/page";
import { AccessLinksNote } from "@/features/dashboard/admin/access-links/components/access-links-note";
import { AccessLinksStats } from "@/features/dashboard/admin/access-links/components/access-links-stats";
import { AccessLinksTable } from "@/features/dashboard/admin/access-links/components/access-links-table";
import { CreateLinkButton } from "@/features/dashboard/admin/access-links/components/create-links-button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";


export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}


//   Admin · Access-links 

export default function AccessLinkPage() {
    const t = useTranslations('dashboardAdminAccessLink')
    return <>
        <DashboardPageHeader
            title={t("page.title")}
            description={t("page.subtitle")}
            actions={<CreateLinkButton />}
        />
        <section className="flex flex-col gap-[18px]">
            <AccessLinksStats />

            <AccessLinksTable />

            <AccessLinksNote />
        </section>

    </>;
}
