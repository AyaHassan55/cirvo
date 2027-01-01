import { getTranslations } from "next-intl/server";
import { PricingSection as SharedPricingSection } from "@/features/website/components/shared/pricing-section";
import type { PricingPlan } from "@/features/website/components/shared/pricing-types";

type HomeContent = Record<string, unknown> | null;

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function readPricingContent(content: HomeContent) {
  if (!content || typeof content !== "object") return null;
  const pricing = (content.pricing && typeof content.pricing === "object"
    ? (content.pricing as Record<string, unknown>)
    : content) as Record<string, unknown>;

  return {
    title: readString(pricing.title),
    description: readString(pricing.description),
    period: readString(pricing.period),
    plans: (pricing.plans && Array.isArray(pricing.plans))
      ? (pricing.plans as PricingPlan[])
      : [],
  };
}

export async function PricingSection({ content }: { content?: HomeContent }) {
  const t = await getTranslations("home.pricing");
  const cms = readPricingContent(content ?? null);

  const title = cms?.title ?? t("title");
  const description = cms?.description ?? t("description");
  const period = cms?.period ?? t("period");
  const plans = (cms?.plans && cms.plans.length > 0 ? cms.plans : t.raw("plans")) as PricingPlan[];

  return (
    <SharedPricingSection
      variant="home"
      id="pricing"
      title={title}
      description={description}
      period={period}
      plans={plans}
    />
  );
}
