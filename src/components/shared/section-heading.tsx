interface SectionHeadingProps {
    title: string;
    description?: string;
    className?: string;
}

export function SectionHeading({
    title,
    description,
    className = "",
}: SectionHeadingProps) {
    return (
        <div className={`mx-auto max-w-[560px] text-center ${className}`}>
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-[28px]">
                {title}
            </h2>

            {description && (
                <p className="mt-3 text-sm leading-6 text-text-muted sm:text-base">
                    {description}
                </p>
            )}
        </div>
    );
}