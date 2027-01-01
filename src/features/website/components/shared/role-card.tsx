interface RoleCardProps {
    title: string;
    description: string;
}

export function RoleCard({ title, description }: RoleCardProps) {
    return (
        <article className="min-h-[200px] rounded-[16px] bg-[#1B1F4A] px-5 pb-5 pt-7 transition-colors duration-300 hover:bg-[#232858]">
            <h3 className="text-[16px] font-semibold leading-[22px] text-[#F2F2F3]">
                {title}
            </h3>

            <p className="mt-3 text-[14px] font-normal leading-[20px] text-[#F2F2F3]">
                {description}
            </p>
        </article>
    );
}
