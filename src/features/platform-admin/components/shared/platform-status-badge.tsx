"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<string, string> = {
    active: "bg-[#EAF5F1] text-[#47977B]",
    handled: "bg-[#EAF5F1] text-[#47977B]",
    pending: "bg-[#FFF5E8] text-[#C58A35]",
    open: "bg-[#EDF4FF] text-[#4389D8]",
    suspended: "bg-[#FFF1E6] text-[#C2410C]",
    rejected: "bg-[#FCEEEE] text-[#D96B6B]",
    inactive: "bg-gray-100 text-gray-500",
};

const STATUS_DOTS: Record<string, string> = {
    active: "bg-[#47977B]",
    handled: "bg-[#47977B]",
    pending: "bg-[#C58A35]",
    open: "bg-[#4389D8]",
    suspended: "bg-[#C2410C]",
    rejected: "bg-[#D96B6B]",
    inactive: "bg-gray-400",
};

interface PlatformStatusBadgeProps {
    status: string;
    className?: string;
}

/** Small pill used for organization / plan / inbox statuses. */
export function PlatformStatusBadge({
    status,
    className,
}: PlatformStatusBadgeProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const normalized = status.trim().toLowerCase();
    const labelKey = `common.${normalized}`;
    const label = t.has(labelKey)
        ? t(labelKey)
        : normalized.charAt(0).toUpperCase() + normalized.slice(1);

    return (
        <span
            className={cn(
                "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-12 leading-4 font-medium",
                STATUS_CLASSES[normalized] ?? "bg-gray-100 text-gray-500",
                className,
            )}
        >
            <span
                aria-hidden
                className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    STATUS_DOTS[normalized] ?? "bg-gray-400",
                )}
            />
            {label}
        </span>
    );
}
