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
        <article className="flex min-h-[240px] flex-col rounded-[20px] bg-[#F0EFF5] px-6 pb-6 pt-7">
            <span className="text-step-gradient text-[48px] font-bold leading-[58px]">
                {number}
            </span>

            <h3 className="mt-3 text-[16px] font-bold leading-[22px] text-[#202226]">
                {title}
            </h3>

            <p className="mt-3 text-[14px] font-normal leading-[20px] text-[#5E678A]">
                {description}
            </p>
        </article>
    );
}
