"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export interface SwitchProps
    extends Omit<React.ComponentProps<"button">, "onChange" | "value"> {
    /** Controlled checked state. */
    checked?: boolean;
    /** Initial state when uncontrolled. */
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}

/**
 * Pill switch (36×20 track, 16px knob) used by settings rows.
 * Uncontrolled by default; pass `checked` to control it from the outside.
 * The knob is positioned with logical properties so it flips in RTL.
 */
function Switch({
    checked,
    defaultChecked = false,
    onCheckedChange,
    className,
    disabled,
    ...props
}: SwitchProps) {
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isControlled = checked !== undefined;
    const isChecked = isControlled ? checked : internalChecked;

    const handleClick = () => {
        const next = !isChecked;
        if (!isControlled) setInternalChecked(next);
        onCheckedChange?.(next);
    };

    return (
        <button
            {...props}
            type="button"
            role="switch"
            aria-checked={isChecked}
            data-state={isChecked ? "checked" : "unchecked"}
            disabled={disabled}
            onClick={handleClick}
            className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                isChecked ? "bg-[#2563EB]" : "bg-[#D2D5DA]",
                className,
            )}
        >
            <span
                className={cn(
                    "pointer-events-none absolute top-0.5 size-4 rounded-full bg-white shadow-[0_2px_4px_0_rgba(39,39,39,0.1)] transition-[inset-inline-start] duration-200",
                    isChecked ? "start-[18px]" : "start-0.5",
                )}
            />
        </button>
    );
}

export { Switch };
