
"use client";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface AppSelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

interface AppSelectProps {
    id?: string;
    options: AppSelectOption[];
    value: string;
    onValueChange: (value: string) => void;
    ariaLabel: string;
    ariaDescribedBy?: string;
    placeholder?: string;
    className?: string;
    triggerClassName?: string;
    contentClassName?: string;
    disabled?: boolean;
    invalid?: boolean;
}

export function AppSelect({
    id,
    options,
    value,
    onValueChange,
    ariaLabel,
    ariaDescribedBy,
    placeholder = "Select an option",
    className,
    triggerClassName,
    contentClassName,
    disabled = false,
    invalid = false,
}: AppSelectProps) {
    return (
        <div className={className}>
            <Select
                value={value}
                onValueChange={onValueChange}
                disabled={disabled}
            >
                <SelectTrigger
                    id={id}
                    aria-label={ariaLabel}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={invalid || undefined}
                    className={cn(
                        "h-10.5 w-fit rounded-[10px] border border-[#dde3f2] bg-card px-3 font-readex text-14 leading-5.5 text-info-1000 hover:border-[#c3c6ca] focus-visible:ring-0 focus-visible:ring-offset-0",
                        invalid && "border-destructive ring-2 ring-destructive/20",
                        triggerClassName,
                    )}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>

                <SelectContent
                    className={cn(
                        "min-w-[var(--radix-select-trigger-width)]",
                        contentClassName,
                    )}
                >
                    {options.map((option) => (
                        <SelectItem
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
