export interface PricingPlan {
    name: string;
    description: string;
    price: string;
    features: string[];
    buttonLabel: string;
    href: string;
    featured?: boolean;
    badge?: string;
}

export interface BillingOption {
    label: string;
    period: string;
    plans: PricingPlan[];
}

export interface BillingConfig {
    monthly: BillingOption;
    yearly: BillingOption;
}
