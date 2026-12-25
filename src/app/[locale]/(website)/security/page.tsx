import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SecurityPageContent } from "@/features/website/security/components/security-page-content";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("security.meta");
    return { title: t("title"), description: t("description") };
}

export default function SecurityPage() {
    return <SecurityPageContent />;
}
