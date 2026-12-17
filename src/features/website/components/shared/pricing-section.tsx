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

                <PricingPlansGrid
                    variant="home"
                    plans={plans}
                    period={period}
                />
            </div>
        </section>
    );
}
