import { FeaturesHeroSection } from "@/features/website/features/components/features-hero-section"
import { FeaturesOverviewSection } from "@/features/website/features/components/features-overview-section"

interface IProps {



}

const page = ({ }: IProps) => {
    return (
        <div>
            <FeaturesHeroSection />
            <FeaturesOverviewSection />

        </div>
    )
}

export default page