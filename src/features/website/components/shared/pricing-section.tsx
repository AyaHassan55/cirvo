import { FadeIn } from "./fade-in";
import { PageHeroIntro } from "./page-hero-intro";
import { PricingPlansGrid } from "./pricing-plans-grid";
import type { BillingConfig, PricingPlan } from "./pricing-types";

interface PricingSectionProps {
    variant: "home" | "pricing";
    title: string;
    description: string;
    plans?: PricingPlan[];
    period?: string;
    billing?: BillingConfig;
    billingLabel?: string;
    id?: string;
}

export function PricingSection({
    variant,
    title,
    description,
    plans,
    period,
    billing,
    billingLabel,
    id,
}: PricingSectionProps) {
    if (variant === "pricing") {
        return (
            <section className="relative isolate overflow-hidden bg-[#f2f2f3] bg-[linear-gradient(110deg,#ffffff_0%,#f2f0ff_48%,#d6e8ff_100%)]">
                <div className="website-container pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-22">
                    <FadeIn>
                        <PageHeroIntro
                            title={title}
                            description={description}
                        />
                    </FadeIn>

                    <PricingPlansGrid
                        variant="pricing"
                        billing={billing}
                        billingLabel={billingLabel}
                    />
                </div>
            </section>
        );
    }

    return (
        <section
            id={id}
            className="bg-[#F2F2F3] py-14 sm:py-16 lg:pb-[72px] lg:pt-[88px]"
        >
            <div className="website-container">
                <div className="mx-auto max-w-[800px] text-center">
                    <h2 className="text-balance text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                        {title}
                    </h2>

                    <p className="mx-auto mt-4 max-w-[800px] text-[16px] font-medium leading-[26px] text-[#5E678A] sm:text-[18px] sm:leading-[28px]">
                        {description}
                    </p>
                </div>

                <PricingPlansGrid
                    variant="home"
                    plans={plans}
                    period={period}
                />
            </div>
        </section>
    );
}
