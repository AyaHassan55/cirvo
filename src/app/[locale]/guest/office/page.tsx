import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { VirtualOfficePage } from "@/features/dashboard/shared/virtual-office/components/virtual-office-page";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardCommon.virtualOffice");
    return { title: t("title") };
}

export default function GuestOfficePage() {
    return (
        <main className="flex min-h-screen flex-col bg-background px-4 py-6 font-inter text-foreground sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-[1440px]">
                <VirtualOfficePage kind="guest" />
            </div>
        </main>
    );
}
