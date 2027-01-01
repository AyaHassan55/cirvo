import { cn } from "@/lib/utils";

import { getKnownInvoiceStatus } from "../utils/plan-billing";

type PillTone = "info" | "success" | "warning" | "danger" | "neutral";

const STATUS_TONES: Record<string, PillTone> = {
    trial: "info",
    pending: "info",
    open: "warning",
    overdue: "warning",
    draft: "neutral",
    paid: "success",
    refunded: "info",
    void: "neutral",
    canceled: "neutral",
    cancelled: "neutral",
    failed: "danger",
    unpaid: "danger",
    uncollectible: "danger",
};

const TONE_CLASS: Record<PillTone, string> = {
    info: "bg-dashboard-members-pending/15 text-dashboard-members-pending",
    success: "bg-dashboard-members-active/15 text-dashboard-members-active",
    warning: "bg-warning-500/15 text-warning-500",
    danger: "bg-error-500/15 text-error-500",
    neutral: "bg-muted text-muted-foreground",
};

const DOT_TONE_CLASS: Record<PillTone, string> = {
    info: "bg-dashboard-members-pending",
    success: "bg-dashboard-members-active",
    warning: "bg-warning-500",
    danger: "bg-error-500",
    neutral: "bg-muted-foreground",
};

interface InvoiceStatusPillProps {
    status: string;
    label: string;
}

/**
 * Invoice status pill (Figma 360:18681 / 360:18691): 24px tall, 10px side
 * padding, 6px dot, Readex Pro 12.5/1.55 label. The tint is the status colour
 * at 15% opacity. Unknown backend statuses fall back to a neutral pill.
 */
export function InvoiceStatusPill({ status, label }: InvoiceStatusPillProps) {
    const known = getKnownInvoiceStatus(status);
    const tone: PillTone = known ? (STATUS_TONES[known] ?? "neutral") : "neutral";

    return (
        <span
            className={cn(
                "inline-flex h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-readex text-12-5 leading-[1.55]",
                TONE_CLASS[tone],
            )}
        >
            <span
                aria-hidden
                className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    DOT_TONE_CLASS[tone],
                )}
            />
            {label}
        </span>
    );
}
