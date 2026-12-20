import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { NewRoomButton } from "@/features/dashboard/admin/rooms/components/new-room-button";
import { RoomsGrid } from "@/features/dashboard/admin/rooms/components/rooms-grid";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}
//  Admin · Rooms 

export default async function RoomsPage() {
    const t = await getTranslations("dashboardAdminRooms");

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={<NewRoomButton />}
            />

            <SectionFadeIn delay={0.05} className="mt-[29px]">
                <RoomsGrid />
            </SectionFadeIn>
        </>
    );
}
