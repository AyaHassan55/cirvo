import { FeaturesHeroSection } from "@/features/website/features/components/features-hero-section";
import { FeaturesOverviewSection } from "@/features/website/features/components/features-overview-section";
import { WhyCirvoSection } from "@/features/website/features/components/why-cirvo-section";
import { getSitePage } from "@/features/website/api/site-api";

interface FeaturesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function FeaturesPage({ params }: FeaturesPageProps) {
  const { locale } = await params;
  await getSitePage("features", locale);

  return (
    <div>
      <FeaturesHeroSection />
      <FeaturesOverviewSection />
      <WhyCirvoSection />
    </div>
  );
}
