import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type UploadStatusTone = "success" | "info" | "warning" | "danger";

const TONE_CLASS: Record<UploadStatusTone, string> = {
    success: "text-dashboard-members-active",
    info: "text-dashboard-members-pending",
    warning: "text-dashboard-students-warning",
    danger: "text-dashboard-students-danger",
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
                "inline-flex h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-readex text-12-5 leading-[1.55]",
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
