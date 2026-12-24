import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { RoomsDashboard } from "@/features/dashboard/admin/rooms/components/rooms-dashboard";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

export default async function RoomsPage() {
    const user = await returnToken();
    const membership = user?.memberships?.[0] ?? null;
    const organizationId = membership?.organizationId ?? null;
    const isAdmin =
        membership?.role?.trim().toLowerCase() === "admin";

    return (
        <RoomsDashboard
            organizationId={organizationId}
            isAdmin={isAdmin}
        />
    );
}
