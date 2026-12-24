import { getTranslations } from "next-intl/server";
import { FeatureSection } from "../../components/shared/feature-section";
import { AttendanceVisual } from "../../components/shared/feature-visuals/attendance-visual";



export async function AttendanceSection() {
    const t = await getTranslations("home.features.attendance");
    const bullets = t.raw("bullets") as string[];

    return (
        <FeatureSection
            id="attendance"
            title={t("title")}
            description={t("description")}
            bullets={bullets}
            visual={<AttendanceVisual />}
        />
    );
}