
import type { ReactNode } from "react";

interface OverviewCardProps {
    children: ReactNode;
    className?: string;
}

export function OverviewCard({
    children,
    className = "",
}: OverviewCardProps) {
    return (
        <div
            className={`min-w-0 rounded-[11px] border border-[#E8EAF2]  bg-white p-3 ${className}`}
        >
            {children}
        </div>
    );
}
