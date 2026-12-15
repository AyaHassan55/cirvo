import { Link } from "@/i18n/navigation";

interface PricingCardProps {
    name: string;
    description: string;
    price: string;
    period: string;
    features: string[];
    buttonLabel: string;
    href: string;
    featured?: boolean;
    badge?: string;
}

export function PricingCard({
    name,
    description,
    price,
    period,
    features,
    buttonLabel,
    href,
    featured = false,
    badge,
}: PricingCardProps) {
    return (
        <article
            className={`relative flex h-full flex-col rounded-xl border p-5 sm:p-6 ${featured
                    ? "border-[#252D57] bg-[#101632] text-white shadow-lg shadow-[#101632]/10"
                    : "border-[#E3E5EB] bg-white text-foreground"
                }`}
        >
            {badge && (
                <span className="mb-3 w-fit rounded-full bg-primary px-3 py-1 text-[10px] font-medium text-white">
                    {badge}
                </span>
            )}

            <h3 className="text-sm font-semibold">
                {name}
            </h3>

            <p
                className={`mt-2 min-h-10 text-xs leading-5 ${featured ? "text-[#B8BEDA]" : "text-text-muted"
                    }`}
            >
                {description}
            </p>

            <div className="mt-5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">
                    ${price}
                </span>

                <span
                    className={`text-[10px] ${featured ? "text-[#B8BEDA]" : "text-text-muted"
                        }`}
                >
                    / {period}
                </span>
            </div>

            <ul className="mt-5 flex-1 space-y-2.5">
                {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                        <span className="mt-0.5 text-xs font-bold text-primary">
                            ✓
                        </span>

                        <span
                            className={`text-xs leading-5 ${featured ? "text-[#E1E4F2]" : "text-foreground"
                                }`}
                        >
                            {feature}
                        </span>
                    </li>
                ))}
            </ul>

            <Link
                href={href}
                className={`mt-7 inline-flex min-h-10 w-full items-center justify-center rounded-md border px-4 text-xs font-medium transition ${featured
                        ? "border-transparent bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] text-white hover:opacity-90"
                        : "border-[#D9DCE5] bg-white text-text-muted hover:border-primary hover:text-primary"
                    }`}
            >
                {buttonLabel}
            </Link>
        </article>
    );
}