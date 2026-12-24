import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { VirtualOfficePage } from "@/features/dashboard/shared/virtual-office/components/virtual-office-page";
import { firstSearchParam } from "@/features/dashboard/shared/virtual-office/utils/search-params";

interface MentorOfficePageProps {
    searchParams: Promise<{
        workspace?: string | string[];
        room?: string | string[];
    }>;
}

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardMentor");
    return { title: t("meta.placeholder", { page: t("nav.office") }) };
}

export default async function MentorOfficePage({
    searchParams,
}: MentorOfficePageProps) {
    const params = await searchParams;

    return (
        <VirtualOfficePage
            workspaceId={firstSearchParam(params.workspace)}
            roomId={firstSearchParam(params.room)}
        />
    );
}
