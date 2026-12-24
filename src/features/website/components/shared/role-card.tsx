interface RoleCardProps {
    title: string;
    description: string;
}

export function RoleCard({ title, description }: RoleCardProps) {
    return (
        <article className="min-h-[130px] rounded-xl border border-white/5 bg-[#1C234D] p-4 transition duration-300 hover:-translate-y-1 hover:bg-[#242C5B]">
            <h3 className="text-sm font-semibold text-white">
                {title}
            </h3>

            <p className="mt-3 text-xs leading-[1.7] text-[#B8BEDA]">
                {description}
            </p>
        </article>
    );
}