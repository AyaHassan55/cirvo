
import type { LucideIcon } from "lucide-react";

interface OverviewCardHeaderProps {
    icon: LucideIcon;
    title: string;
    description?: string;
    color?: "blue" | "green" | "purple";
}

const iconColors = {
    blue: "bg-[#F1F3F7] text-[#31549B]",
    green: "bg-[#EAF7F1] text-[#319B75]",
    purple: "bg-[#F0EDFF] text-[#7563D9]",
};

export function OverviewCardHeader({
    icon: Icon,
    title,
    description,
    color = "blue",
}: OverviewCardHeaderProps) {
    return (
        <div>
            {/* Header */}
            <div className="flex items-center gap-6">
                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconColors[color]}`}
                >
                    <Icon size={23} strokeWidth={1.7} />
                </div>

                <h3 className="text-xl font-bold text-[#242936]">
                    {title}
                </h3>
            </div>

            {/* Description */}
            {description && (
                <p className="mt-3 text-base leading-6 text-[#68728A]">
                    {description}
                </p>
            )}
        </div>
    );
}
