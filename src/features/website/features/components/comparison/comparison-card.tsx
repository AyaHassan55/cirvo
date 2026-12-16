
import { ComparisonRow } from "./comparison-row";
import type { ComparisonCardProps } from "./comparison-types";

export function ComparisonCard({
    title,
    items,
    variant,
}: ComparisonCardProps) {
    const isCirvo = variant === "cirvo";

    return (
        <div
            className={
                isCirvo
                    ? "flex h-full flex-col rounded-[20px] bg-[#101832] px-5 py-6 sm:px-7 sm:py-7"
                    : "flex h-full flex-col rounded-[20px] border border-[#EEF0F4] bg-white px-5 py-6 sm:px-7 sm:py-7"
            }
        >
            <h3
                className={`mb-7 text-center text-sm font-bold sm:mb-8 ${isCirvo ? "text-white" : "text-[#252525]"
                    }`}
            >
                {title}
            </h3>

            <div className={isCirvo ? "space-y-6 sm:space-y-7" : "space-y-5 sm:space-y-6"}>
                {items.map((item, index) => (
                    <ComparisonRow
                        key={`${item.title ?? "cirvo"}-${index}`}
                        item={item}
                        variant={variant}
                    />
                ))}
            </div>
        </div>
    );
}
