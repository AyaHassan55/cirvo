interface PageHeroIntroProps {
    badge?: string;
    title: string;
    description: string;
    className?: string;
}

export function PageHeroIntro({
    badge,
    title,
    description,
    className = "",
}: PageHeroIntroProps) {
    return (
        <div
            className={`mx-auto flex max-w-275 flex-col items-center text-center ${className}`}
        >
            {badge && (
                <span className="inline-flex items-center justify-center rounded-full bg-[#d7d5ec] px-3.5 py-2 text-sm font-bold leading-5.5 text-[#4f3fe3] sm:px-3.5 sm:py-2.5 sm:text-base dark:bg-[#2A2456] dark:text-[#B8B5EB]">
                    {badge}
                </span>
            )}

            <h1 className="mt-5 max-w-275 text-balance text-[34px] font-bold leading-tight tracking-[-0.02em] text-gray-950 sm:text-5xl sm:leading-[1.2] lg:text-64 lg:leading-19">
                {title}
            </h1>

            <p className="mt-5 max-w-190 text-pretty text-base font-medium leading-7 text-text-muted sm:text-lg lg:text-xl lg:leading-6">
                {description}
            </p>
        </div>
    );
}
