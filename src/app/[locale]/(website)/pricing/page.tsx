import { ComparisonSection } from "@/features/website/pricing/components/comparison-section";
import { PricingPlansSection } from "@/features/website/pricing/components/pricing-plans-section";
import { getSitePage } from "@/features/website/api/site-api";

interface PricingPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PricingPage({ params }: PricingPageProps) {
  const { locale } = await params;
  await getSitePage("pricing", locale);

  return (
    <>
      <PricingPlansSection />
      <ComparisonSection />
    </>
  );
}
