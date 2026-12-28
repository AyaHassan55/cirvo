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
          href="#pricing"
          className="inline-flex min-h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
        >
          {t("cta")}
        </Link>
      }
    />
  );
}