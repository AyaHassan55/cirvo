
import { Lock } from "lucide-react";
import type { ReactNode } from "react";

interface OfficeRoomProps {
    title: string;
    subtitle: string;
    children: ReactNode;
    className?: string;
    hasIcon?: boolean;
}

export function OfficeRoom({
    title,
    subtitle,
    children, className = '', hasIcon = false
}: OfficeRoomProps) {
    return (
        <div className={`h-[164px] rounded-lg  bg-white p-2 ${className} `}>
            <div className="mb-2 flex items-center justify-between gap-1">
                <span className="text-sm font-semibold text-text-muted leading-5">
                    {title}
                </span>

                <span className="flex items-center gap-1 text-sm font-medium text-text-muted">
                    {hasIcon && <span><Lock className="w-[13px] h-[13px] text-gray-300 " /> </span>}{subtitle}
                </span>

            </div>

            {children}
        </div>
    );
}
