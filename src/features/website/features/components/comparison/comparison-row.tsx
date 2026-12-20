
import { Check, X } from "lucide-react";
import type { ComparisonItem } from "./comparison-types";

interface ComparisonRowProps {
    item: ComparisonItem;
    variant: "traditional" | "cirvo";
}

export function ComparisonRow({
    item,
    variant,
}: ComparisonRowProps) {
    const isCirvo = variant === "cirvo";
    const Icon = item.icon;

    return (
        <div
            className={
                isCirvo
                    ? "flex items-start gap-3"
                    : "grid grid-cols-[minmax(0,1fr)_24px_minmax(0,1.5fr)] items-center gap-2 sm:gap-3"
            }
        >
            {!isCirvo && (
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F2F6] text-[#31549B]">
                        {Icon && <Icon size={16} strokeWidth={1.7} />}
                    </div>

                    <span className="text-xs font-semibold leading-5 text-[#252936] sm:text-sm">
                        {item.title}
                    </span>
                </div>
            )}

            <div
                className={
                    isCirvo
                        ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7665FF] to-[#16A7DB]"
                        : "flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F7F3F3] text-[#B64D4D]"
                }
            >
                {isCirvo ? (
                    <Check size={15} className="text-white" strokeWidth={2.2} />
                ) : (
                    <X size={15} strokeWidth={1.5} />
                )}
            </div>

            <p
                className={
                    isCirvo
                        ? "min-w-0 flex-1 text-xs leading-[1.6] text-white sm:text-sm"
                        : "min-w-0 text-[11px] leading-[1.5] text-[#62697A] sm:text-xs"
                }
            >
                {item.description}
            </p>
        </div>
    );
}
