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
            className={`py-14 sm:py-16 lg:py-[88px] ${
                background === "muted" ? "bg-[#F2F2F3]" : "bg-white"
            }`}
        >
            <div
                className={`website-container grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,608px)_minmax(0,600px)] lg:justify-between lg:gap-9 ${
                    reverse ? "lg:[&>*:first-child]:order-2" : ""
                }`}
            >
                {/* Content */}
                <div className="w-full max-w-[608px]">
                    <h2 className="max-w-[540px] text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                        {title}
                    </h2>

                    <p className="mt-4 max-w-[540px] text-[16px] font-medium leading-[26px] text-[#5E678A] sm:text-[18px] sm:leading-[28px]">
                        {description}
                    </p>

                    {bullets.length > 0 && (
                        <ul className="mt-4 max-w-[470px] space-y-[10px]">
                            {bullets.map((bullet) => (
                                <li
                                    key={bullet}
                                    className="flex items-start gap-3"
                                >
                                    <span className="mt-[2px] flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#4F3FE3_0%,#0E7490_100%)] text-white">
                                        <svg
                                            viewBox="0 0 12 10"
                                            fill="none"
                                            className="h-[7px] w-[9px]"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M1 5L4.2 8.2L11 1.5"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>

                                    <span className="text-[16px] font-medium leading-[22px] text-[#202226]">
                                        {bullet}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {action && <div className="mt-4">{action}</div>}
                </div>

                {/* Visual */}
                <div className="mx-auto w-full max-w-[600px]">{visual}</div>
            </div>
        </section>
    );
}
