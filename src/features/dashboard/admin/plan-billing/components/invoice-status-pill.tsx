import { cn } from "@/lib/utils";

import type { InvoiceStatus } from "../types";

const STATUS_CLASS: Record<InvoiceStatus, string> = {
    trial: "bg-dashboard-members-pending/15 text-dashboard-members-pending",
    paid: "bg-dashboard-members-active/15 text-dashboard-members-active",
};

const DOT_CLASS: Record<InvoiceStatus, string> = {
    trial: "bg-dashboard-members-pending",
    paid: "bg-dashboard-members-active",
};

interface InvoiceStatusPillProps {
    status: InvoiceStatus;
    label: string;
}

/**
 * Invoice status pill (Figma 360:18681 / 360:18691): 24px tall, 10px side
 * padding, 6px dot, Readex Pro 12.5/1.55 label. The tint is the status colour
 * at 15% opacity, exactly as the Figma fill is authored.
 */
export function InvoiceStatusPill({ status, label }: InvoiceStatusPillProps) {
    return (
        <span
            className={cn(
                "inline-flex h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-readex text-12-5 leading-[1.55]",
                STATUS_CLASS[status],
            )}
        >
            <span
                aria-hidden
                className={cn("size-1.5 shrink-0 rounded-full", DOT_CLASS[status])}
            />
            {label}
        </span>
    );
}
