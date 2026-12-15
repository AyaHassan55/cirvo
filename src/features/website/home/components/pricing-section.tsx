import { getTranslations } from "next-intl/server";
import { PricingCard } from "../../components/shared/pricing-card";


interface Plan {
    name: string;
    description: string;
    price: string;
    features: string[];
    buttonLabel: string;
    href: string;
    featured?: boolean;
    badge?: string;
}

export async function PricingSection() {
    const t = await getTranslations("home.pricing");
    const plans = t.raw("plans") as Plan[];

    return (
        <section
            id="pricing"
            className="bg-[#F3F3F5] py-16 sm:py-20 lg:py-24"
        >
            <div className="website-container">
                <div className="mx-auto max-w-[560px] text-center">
                    <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-[28px]">
                        {t("title")}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-text-muted">
                        {t("description")}
                    </p>
                </div>

                <div className="mt-9 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                    {plans.map((plan) => (
                        <PricingCard
                            key={plan.name}
                            name={plan.name}
                            description={plan.description}
                            price={plan.price}
                            period={t("period")}
                            features={plan.features}
                            buttonLabel={plan.buttonLabel}
                            href={plan.href}
                            featured={plan.featured}
                            badge={plan.badge}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}