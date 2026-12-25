import type { ReactNode } from "react";

interface FeatureSectionProps {
    id: string;
    title: string;
    description: string;
    bullets: string[];
    visual: ReactNode;
    reverse?: boolean;
    background?: "white" | "muted";
    action?: ReactNode;
}

export function FeatureSection({
    id,
    title,
    description,
    bullets,
    visual,
    reverse = false,
    background = "white",
    action,
}: FeatureSectionProps) {
    return (
        <section
            id={id}
            className={`py-16 sm:py-20 ${background === "muted" ? "bg-[#F3F3F5]" : "bg-background"
                }`}
        >
            <div
                className={`website-container grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16 ${reverse ? "lg:[&>*:first-child]:order-2" : ""
                    }`}
            >
                {/* Content */}
                <div className="max-w-[480px]">
                    <h2 className="text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-[28px]">
                        {title}
                    </h2>

                    <p className="mt-4 text-sm leading-6 text-text-muted">
                        {description}
                    </p>

                    <ul className="mt-5 space-y-3">
                        {bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5">
                                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                    <svg
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        className="size-3"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="m4 8 2.5 2.5L12 5"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </span>

                                <span className="text-xs leading-[1.7] text-text-muted sm:text-sm">
                                    {bullet}
                                </span>
                            </li>
                        ))}
                    </ul>

                    {action && <div className="mt-6">{action}</div>}
                </div>

                {/* Visual */}
                <div className="mx-auto w-full max-w-[560px]">
                    {visual}
                </div>
            </div>
        </section>
    );
}