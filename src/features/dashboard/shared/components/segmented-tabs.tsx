
"use client";

import {
    ToggleGroup,
    ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export interface SegmentedTabOption<T extends string = string> {
    label: string;
    value: T;
    disabled?: boolean;
}

interface SegmentedTabsProps<T extends string = string> {
    options: SegmentedTabOption<T>[];
    value: T;
    onValueChange: (value: T) => void;
    ariaLabel: string;
    variant?: "default" | "outlined";
    className?: string;
    itemClassName?: string;
}

export function SegmentedTabs<T extends string>({
    options,
    value,
    onValueChange,
    ariaLabel,
    variant = "default",
    className,
    itemClassName,
}: SegmentedTabsProps<T>) {
    return (
        <ToggleGroup
            type="single"
            value={value}
            onValueChange={(nextValue) => {
                if (nextValue) onValueChange(nextValue as T);
            }}
            aria-label={ariaLabel}
            className={cn(
                variant === "default" &&
                "h-10 w-fit gap-0.5 rounded-lg border border-border bg-card p-1",
                variant === "outlined" &&
                "h-12 w-full max-w-[417px] justify-center gap-4 rounded-8 bg-card px-4 py-2 sm:gap-6",
                className
            )}
        >
            {options.map((option) => (
                <ToggleGroupItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={cn(
                        "shrink-0 whitespace-nowrap transition-colors",

                        variant === "default" &&
                        "h-8 rounded-md px-3 text-sm font-normal text-muted-foreground data-[state=on]:bg-dashboard-members-segment data-[state=on]:font-medium data-[state=on]:text-foreground",

                        variant === "outlined" &&
                        "flex h-7.5 min-w-0 flex-1 items-center justify-center rounded-8 border border-transparent px-0 font-inter text-16 leading-5.5 text-gray-400 hover:text-gray-950 data-[state=on]:h-8 data-[state=on]:border-primary data-[state=on]:bg-dashboard-primary-selected data-[state=on]:text-gray-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:w-[111px] sm:flex-none",

                        itemClassName
                    )}
                >
                    {option.label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}
