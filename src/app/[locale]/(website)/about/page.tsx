import { AboutHeroSection } from "@/features/website/about/components/about-hero-section";
import { AboutPrinciplesSection } from "@/features/website/about/components/about-principles-section";
import { AboutStorySection } from "@/features/website/about/components/about-story-section";
import { AboutTeamSection } from "@/features/website/about/components/about-team-section";
import { getSitePage } from "@/features/website/api/site-api";

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  await getSitePage("about", locale);

  return (
    <>
      <AboutHeroSection />
      <AboutStorySection />
      <AboutPrinciplesSection />
      <AboutTeamSection />
    </>
  );
}