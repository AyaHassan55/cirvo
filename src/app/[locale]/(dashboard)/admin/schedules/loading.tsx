import { getTranslations } from "next-intl/server";

import { SchedulesSkeleton } from "@/features/dashboard/schedules/components/schedules-skeleton";

export default async function SchedulesLoading() {
    const t = await getTranslations("dashboard");

    return (
        <SchedulesSkeleton
            label={t("schedules.loading")}
            includePageHeader
            includeControls
        />
    );
}
