
interface TestimonialCardProps {
    quote: string;
    name: string;
    role: string;
    initials: string;
    avatarColor: string;
    featured?: boolean;
}

export function TestimonialCard({
    quote,
    name,
    role,
    initials,
    avatarColor,
}: TestimonialCardProps) {
    return (
        <article className="flex min-h-35.5 flex-col rounded-[11px] bg-white px-3 py-4  shadow-[0_2px_8px_rgba(25,30,60,0.03)] sm:px-3.5">
            <span
                aria-hidden="true"
                className="mb-2 text-[27px] font-extrabold leading-22 text-primary"
            >
                ”
            </span>

            <p className="min-h-8.5 text-[8px] leading-5.5 text-forground sm:text-base font-medium">
                {quote}
            </p>

            <div className="mt-auto flex items-center gap-1.5 pt-4">
                <div
                    className="flex size-9.5 shrink-0 items-center justify-center bg-info-900 rounded-full leading-5 text-sm font-bold text-white"
                // style={{ backgroundColor: avatarColor }}
                >
                    {initials}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-lg font-medium leading-7 text-forground">
                        {name}
                    </p>
                    <p className="mt-0.5 truncate text-xs leading-tight text-text-muted">
                        {role}
                    </p>
                </div>
            </div>
        </article>
    );
}
