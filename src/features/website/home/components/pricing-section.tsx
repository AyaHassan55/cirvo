import { getTranslations } from "next-intl/server";
import { PricingSection as SharedPricingSection } from "@/features/website/components/shared/pricing-section";
import type { PricingPlan } from "@/features/website/components/shared/pricing-types";

interface HomeContent = Record<string, unknown> | null;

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
  const plans = cms?.plans ?? t.raw("plans") as PricingPlan[];

  return (
    <section
      id="pricing"
      className="bg-[#F3F3F5] py-16 sm:py-20 lg:py-24"
    >
      <div className="website-container">
        <div className="mx-auto max-w-140 text-center">
          <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-[28px]">
            {title}
          </h2>

          <p className="mt-3 text-sm leading-6 text-text-muted">
            {description}
          </p>
        </div>

        <SharedPricingSection
          variant="home"
          id="pricing"
          title={title}
          description={description}
          period={period}
          plans={plans}
        />
      </div>
    </section>
  );
}