import { AboutHeroSection } from "@/features/website/about/components/about-hero-section";
import { AboutPrinciplesSection } from "@/features/website/about/components/about-principles-section";
import { AboutStorySection } from "@/features/website/about/components/about-story-section";
import { AboutTeamSection } from "@/features/website/about/components/about-team-section";

export default function AboutPage() {
    return (
        <>
            <AboutHeroSection />
            <AboutStorySection />
            <AboutPrinciplesSection />
            <AboutTeamSection />
        </>
    );
}