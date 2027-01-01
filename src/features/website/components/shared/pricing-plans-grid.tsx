"use client";

import { useState } from "react";
import { PricingCard } from "./pricing-card";
import type { BillingConfig, PricingPlan } from "./pricing-types";

type BillingPeriod = keyof BillingConfig;

interface PricingPlansGridProps {
    variant: "home" | "pricing";
    plans?: PricingPlan[];
    period?: string;
    billing?: BillingConfig;
    billingLabel?: string;
}

export function PricingPlansGrid({
    variant,
    plans,
    period,
    billing,
    billingLabel,
}: PricingPlansGridProps) {
    const [selectedPeriod, setSelectedPeriod] = useState<BillingPeriod>("monthly");

    const active = billing
        ? billing[selectedPeriod]
        : { label: "", period: period ?? "", plans: plans ?? [] };

    const gridClassName =
        variant === "pricing"
            ? "mt-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3"
            : "mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:mt-16 lg:grid-cols-3";

    return (
        <div className={variant === "pricing" ? "mt-10" : undefined}>
            {billing && (
                <div className="flex justify-center">
                    <div
                        role="group"
                        aria-label={billingLabel}
                        className="flex items-center gap-6 rounded-xl px-4 py-3 bg-white"
                    >
                        {(Object.keys(billing) as BillingPeriod[]).map((key) => {
                            const option = billing[key];
                            const isActive = key === selectedPeriod;

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setSelectedPeriod(key)}
                                    className={`rounded-lg px-4 py-2 text-xl font-medium leading-6 transition-colors  ${isActive
                                            ? "bg-[linear-gradient(90deg,#7E68FF_0%,#2F8BFF_50%,#1AA5D3_100%)] text-[#f2f2f3]"
                                            : "text-[#838996] hover:text-[#5e678a]"
                                        }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className={gridClassName}>
                {active.plans.map((plan) => (
                    <PricingCard
                        key={plan.name}
                        variant={variant}
                        animated={Boolean(billing)}
                        name={plan.name}
                        description={plan.description}
                        price={plan.price}
                        period={active.period}
                        features={plan.features}
                        buttonLabel={plan.buttonLabel}
                        href={plan.href}
                        featured={plan.featured}
                        badge={plan.badge}
                    />
                ))}
            </div>
        </div>
    );
}
