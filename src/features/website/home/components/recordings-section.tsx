import { getTranslations } from "next-intl/server";
import { FeatureSection } from "../../components/shared/feature-section";
import { RecordingsVisual } from "../../components/shared/feature-visuals/recordings-visual";



export async function RecordingsSection() {
    const t = await getTranslations("home.features.recordings");
    const bullets = t.raw("bullets") as string[];

    return (
        <FeatureSection
            id="recordings"
            title={t("title")}
            description={t("description")}
            bullets={bullets}
            visual={<RecordingsVisual />}
            reverse
            background="muted"
        />
    );
}