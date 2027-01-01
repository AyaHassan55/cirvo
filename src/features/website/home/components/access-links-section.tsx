import { getTranslations } from "next-intl/server";
import { FeatureSection } from "../../components/shared/feature-section";
import { AccessLinksVisual } from "../../components/shared/feature-visuals/access-links-visual";
import { Link } from "@/i18n/navigation";

export async function AccessLinksSection() {
    const t = await getTranslations("home.features.accessLinks");

    return (
        <FeatureSection
            id="access-links"
            title={t("title")}
            description={t("description")}
            bullets={t.raw("bullets") as string[]}
            visual={<AccessLinksVisual />}
            action={
                <Link
                    href="/features"
                    className="website-btn website-btn-outline"
                >
                    {t("cta")}
                </Link>
            }
        />
    );
}
