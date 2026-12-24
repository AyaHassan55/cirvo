import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FeatureSection } from "../../components/shared/feature-section";
import { AccessLinksVisual } from "../../components/shared/feature-visuals/access-links-visual";



export async function AccessLinksSection() {
    const t = await getTranslations("home.features.accessLinks");
    const bullets = t.raw("bullets") as string[];

    return (
        <FeatureSection
            id="access-links"
            title={t("title")}
            description={t("description")}
            bullets={bullets}
            visual={<AccessLinksVisual />}
            action={
                <Link
                    href="#pricing"
                    className="inline-flex min-h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
                >
                    {t("cta")}
                </Link>
            }
        />
    );
}