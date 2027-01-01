interface TestimonialCardProps {
    quote: string;
    name: string;
    role: string;
    initials: string;
    avatarColor: string;
    featured?: boolean;
    roleColor?: string;
}

export function TestimonialCard({
    quote,
    name,
    role,
    initials,
    avatarColor,
    roleColor,
}: TestimonialCardProps) {
    return (
        <article className="flex min-h-[284px] flex-col rounded-[20px] bg-white px-6 py-7">
            <span
                aria-hidden="true"
                className="block h-[88px] select-none text-end text-[72px] font-bold leading-[88px] text-[#4F3FE3]"
            >
                “
            </span>

            <p className="flex-1 text-[16px] font-medium leading-[22px] text-[#202226]">
                {quote}
            </p>

            <div className="mt-6 flex items-center gap-2">
                <div
                    className="flex size-[38px] shrink-0 items-center justify-center rounded-full text-[14px] font-bold leading-5 text-[#F2F2F3]"
                    style={{ backgroundColor: avatarColor }}
                >
                    {initials}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-[18px] font-medium leading-[28px] text-[#202226]">
                        {name}
                    </p>
                    <p
                        className="mt-1 truncate text-[12px] font-normal leading-[16px] text-[#5E678A]"
                        style={roleColor ? { color: roleColor } : undefined}
                    >
                        {role}
                    </p>
                </div>
            </div>
        </article>
    );
}
