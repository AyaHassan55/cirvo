import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type UploadStatusTone = "success" | "info" | "warning" | "danger";

const TONE_CLASS: Record<UploadStatusTone, string> = {
    success: "text-dashboard-members-active bg-success-50",
    info: "text-dashboard-members-pending bg-[#E7F2F8]",
    warning: "text-dashboard-students-warning bg-warning-50",
    danger: "text-dashboard-students-danger bg-error-50",
};

interface UploadStatusPillProps {
    tone: UploadStatusTone;
    children: ReactNode;
    className?: string;
}

/**
 * Dot + label pill used for the Drive connection state and the upload
 * statuses inside the Recordings table (Figma "Status pill").
 */
export function UploadStatusPill({
    tone,
    children,
    className,
}: UploadStatusPillProps) {
    return (
        <span
            className={cn(
                "inline-flex font-inter h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1  text-sm leading-[155%]",
                TONE_CLASS[tone],
                className,
            )}
        >
            <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-current"
            />
            {children}
        </span>
    );
}
