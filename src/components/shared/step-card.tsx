interface StepCardProps {
    number: number;
    title: string;
    description: string;
}

export function StepCard({
    number,
    title,
    description,
}: StepCardProps) {
    return (
        <article className="flex min-h-[150px] flex-col rounded-2xl bg-[#F0EFF5] p-4 sm:p-5">
            <span className="text-3xl font-bold leading-none text-primary">
                {number}
            </span>

            <h3 className="mt-3 text-sm font-semibold text-foreground">
                {title}
            </h3>

            <p className="mt-2 text-xs leading-[1.6] text-text-muted">
                {description}
            </p>
        </article>
    );
}