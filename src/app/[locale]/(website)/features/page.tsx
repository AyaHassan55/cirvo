import { FeaturesHeroSection } from "@/features/website/features/components/features-hero-section"
import { FeaturesOverviewSection } from "@/features/website/features/components/features-overview-section"
import { WhyCirvoSection } from "@/features/website/features/components/why-cirvo-section"

interface IProps {



}

const page = ({ }: IProps) => {
    return (
        <div>
            <FeaturesHeroSection />
            <FeaturesOverviewSection />
            <WhyCirvoSection />

        </div>
    )
}

export default page