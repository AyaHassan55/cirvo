import { motion } from "motion/react";
import { Link } from "@/i18n/navigation";

type CardVariant = "home" | "pricing";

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
    variant?: CardVariant;
    animated?: boolean;
}

interface CardStyleSet {
    card: string;
    badge: string;
    name: string;
    description: string;
    row: string;
    priceRow: string;
    price: string;
    period: string;
    list: string;
    check: string;
    feature: string;
    button: string;
}

function getCardStyles(
    variant: CardVariant,
    featured: boolean,
    hasBadge: boolean,
): CardStyleSet {
    if (variant === "pricing") {
        return {
            card: `motion-guard relative flex h-full flex-col rounded-3xl border border-gray-100 px-7 transition-all duration-300 hover:-translate-y-1 lg:min-h-[540px] ${hasBadge
                    ? "py-6"
                    : "pb-6 pt-16"
                } ${featured
                    ? "bg-[#0e1530] text-[#f2f2f3] "
                    : "bg-white text-[#202226] hover:shadow-[0_18px_40px_-24px_rgba(31,40,86,0.35)]"
                }`,
            badge: "mb-3 w-fit rounded-full bg-[#4f3fe3] px-3 py-1 text-sm leading-5 text-[#f2f2f3]",
            name: "text-base font-medium leading-[22px]",
            description: `mt-3 text-sm leading-5 ${featured
                    ? "text-[#f2f2f3]"
                    : "text-[#8c95bc]"
                }`,
            row: "flex items-start gap-2.5",
            priceRow: "motion-guard mt-3 flex items-baseline gap-2",
            price: "text-[40px] font-semibold leading-[48px] tracking-tight sm:text-[48px] sm:leading-[58px]",
            period: `text-sm leading-5 ${featured
                    ? "text-[#f2f2f3]"
                    : "text-[#8c95bc]"
                }`,
            list: "mt-3 flex-1 space-y-2.5 py-[18px]",
            check: "mt-0.5 text-[15px] font-medium leading-[1.3] text-[#2f8bff]",
            feature: `text-base leading-[1.6] ${featured
                    ? "text-[#f2f2f3]"
                    : "text-[#202226]"
                }`,
            button: `mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg px-4 text-lg font-medium transition ${featured
                    ? "border border-transparent bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_50%,#2F8BFF_100%)] text-[#f2f2f3] hover:opacity-90"
                    : "border border-[#9fa3ad] bg-transparent text-[#838996] hover:border-[#4f3fe3] hover:text-[#4f3fe3]"
                }`,
        };
    }

    return {
        card: `relative flex h-full flex-col rounded-[24px] px-[29px] pb-6 pt-6 transition-all duration-300 lg:min-h-[540px] ${featured
                ? "bg-[#0E1530] text-[#F2F2F3] shadow-[0_14px_32px_-12px_rgba(26,31,77,0.10)]"
                : "bg-white text-[#202226]"
            }`,
        badge: "mb-3 inline-flex h-7 w-fit items-center rounded-full bg-[#4F3FE3] px-3 text-[14px] font-normal leading-5 text-[#F2F2F3]",
        name: "text-[16px] font-medium leading-[22px]",
        description: `mt-3 min-h-[40px] text-[14px] font-normal leading-[20px] ${featured
                ? "text-[#F2F2F3]"
                : "text-[#5E678A]"
            }`,
        row: "flex items-start gap-[10px]",
        priceRow: "mt-3 flex items-baseline gap-2",
        price: "text-[40px] font-semibold leading-[48px] tracking-tight sm:text-[48px] sm:leading-[58px]",
        period: `text-[14px] font-normal leading-[20px] ${featured
                ? "text-[#F2F2F3]"
                : "text-[#5E678A]"
            }`,
        list: "mt-3 flex-1 space-y-[10px] py-[18px]",
        check: `shrink-0 font-readex text-[15px] font-medium leading-[22px] ${featured
                ? "text-[#F2F2F3]"
                : "text-[#4F3FE3]"
            }`,
        feature: `text-[16px] font-medium leading-[22px] ${featured
                ? "text-[#F2F2F3]"
                : "text-[#202226]"
            }`,
        button: `website-btn mt-auto w-full ${featured
                ? "website-btn-primary"
                : "website-btn-outline"
            }`,
    };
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
    variant = "home",
    animated = false,
}: PricingCardProps) {
    const styles = getCardStyles(variant, featured, Boolean(badge));

    return (
        <article className={styles.card}>
            {badge && (
                <span className={styles.badge}>
                    {badge}
                </span>
            )}

            {variant === "home" && !badge && (
                <span aria-hidden="true" className="mb-3 block h-7" />
            )}

            <h3 className={styles.name}>
                {name}
            </h3>

            <p className={styles.description}>
                {description}
            </p>

            <motion.div
                key={`${price}|${period}`}
                className={styles.priceRow}
                initial={animated ? { opacity: 0, y: 6 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
            >
                <span className={styles.price}>
                    ${price}
                </span>

                <span className={styles.period}>
                    / {period}
                </span>
            </motion.div>

            <ul className={styles.list}>
                {features.map((feature) => (
                    <li key={feature} className={styles.row}>
                        <span className={styles.check}>
                            ✓
                        </span>

                        <span className={styles.feature}>
                            {feature}
                        </span>
                    </li>
                ))}
            </ul>

            <Link
                href={href}
                className={styles.button}
            >
                {buttonLabel}
            </Link>
        </article>
    );
}
