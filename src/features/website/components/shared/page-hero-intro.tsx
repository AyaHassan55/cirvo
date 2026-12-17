interface PageHeroIntroProps {
    badge: string;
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
            className={`mx-auto flex max-w-[1100px] flex-col items-center text-center ${className}`}
        >
            <span className="inline-flex items-center justify-center rounded-full bg-[#d7d5ec] px-3.5 py-2 text-sm font-bold leading-[22px] text-[#4f3fe3] sm:px-3.5 sm:py-2.5 sm:text-base">
                {badge}
            </span>

            <h1 className="mt-5 max-w-[1100px] text-balance text-[34px] font-bold leading-[1.25] tracking-[-0.02em] text-[#202226] sm:text-5xl sm:leading-[1.2] lg:text-[64px] lg:leading-[76px]">
                {title}
            </h1>

            <p className="mt-5 max-w-[760px] text-pretty text-base font-medium leading-7 text-[#5e678a] sm:text-lg lg:text-xl lg:leading-6">
                {description}
            </p>
        </div>
    );
}
