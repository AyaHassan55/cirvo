import { cn } from "@/lib/utils";

const TONE_CLASS = {
    success: "bg-success-50 text-success-500",
    warning: "bg-warning-50 text-warning-500",
    danger: "bg-error-50 text-error-500",
    info: "bg-info-50 text-[#2F8BFF]",
} as const;

export type HomeStatusTone = keyof typeof TONE_CLASS;

interface HomeStatusPillProps {
    tone: HomeStatusTone;
    label: string;
    className?: string;
}

/** Small dot + label pill shared by the session and follow-up rows. */
export function HomeStatusPill({
    tone,
    label,
    className,
}: HomeStatusPillProps) {
    return (
        <span
            className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-pjs text-12 font-medium leading-4 whitespace-nowrap",
                TONE_CLASS[tone],
                className,
            )}
        >
            <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-current"
            />
            {label}
        </span>
    );
}
