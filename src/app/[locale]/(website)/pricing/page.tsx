import { ComparisonSection } from "@/features/website/pricing/components/comparison-section";
import { PricingPlansSection } from "@/features/website/pricing/components/pricing-plans-section";

export default function PricingPage() {
    return (
        <>
            <PricingPlansSection />
            <ComparisonSection />
        </>
    );
}
