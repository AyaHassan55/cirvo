import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { RecordingsPage } from "@/features/dashboard/recordings/components/recordings-page";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}


//   Admin · Recordings 

export default function RecordingPage() {
    return <RecordingsPage />;
}
