import { getLocale } from "next-intl/server";

import { formatFullDate } from "@/features/dashboard/shared/config/dates";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getOverviewTop } from "../../data/overview-data";
import { TeamSection } from "./team-section";

/** Server wrapper: fetches the greeting/filter/stats data, formats the date. */
export async function OverviewTop() {
    const [data, locale] = await Promise.all([getOverviewTop(), getLocale()]);
    const dateLabel = formatFullDate(data.greetingDate, locale);

    return (
        <SectionFadeIn>
            <TeamSection data={data} dateLabel={dateLabel} />
        </SectionFadeIn>
    );
}
